from fastapi import APIRouter, HTTPException, status, Depends, Request
from models_extended import (
    Donation, DonationCreate, DonationStatus, PaymentGateway
)
from auth import require_admin
from email_service import send_donation_receipt
import logging
import os
import hmac
import hashlib
import stripe
import razorpay
from datetime import datetime, timezone
import uuid

router = APIRouter()
logger = logging.getLogger(__name__)

# Initialize payment gateways
RAZORPAY_KEY_ID = os.environ.get("RAZORPAY_KEY_ID", "")
RAZORPAY_KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET", "")
STRIPE_SECRET_KEY = os.environ.get("STRIPE_SECRET_KEY", "")
STRIPE_PUBLISHABLE_KEY = os.environ.get("STRIPE_PUBLISHABLE_KEY", "")

razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)) if RAZORPAY_KEY_ID else None
stripe.api_key = STRIPE_SECRET_KEY if STRIPE_SECRET_KEY else None

def get_db():
    from server import db
    return db

def generate_receipt_number():
    """Generate unique receipt number"""
    timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S")
    random_suffix = str(uuid.uuid4())[:6].upper()
    return f"SNM-{timestamp}-{random_suffix}"

# ============= PUBLIC DONATION ENDPOINTS =============

@router.post("/create-order", status_code=status.HTTP_201_CREATED)
async def create_donation_order(donation_data: DonationCreate):
    """
    Create a new donation order and initialize payment
    """
    try:
        db = get_db()
        
        # Create donation record
        donation = Donation(
            donor_name=donation_data.donor_name,
            email=donation_data.email,
            phone=donation_data.phone,
            amount=donation_data.amount,
            category=donation_data.category,
            message=donation_data.message,
            is_anonymous=donation_data.is_anonymous,
            gateway=donation_data.gateway,
            receipt_number=generate_receipt_number(),
            status=DonationStatus.PENDING
        )
        
        # Initialize payment based on gateway
        if donation_data.gateway == PaymentGateway.RAZORPAY:
            if not razorpay_client:
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Razorpay is not configured"
                )
            
            # Create Razorpay order
            order_data = {
                "amount": int(donation.amount * 100),  # Convert to paise
                "currency": "INR",
                "receipt": donation.receipt_number,
                "notes": {
                    "donor_name": donation.donor_name,
                    "email": donation.email,
                    "category": donation.category
                }
            }
            
            razorpay_order = razorpay_client.order.create(data=order_data)
            donation.order_id = razorpay_order["id"]
            
        elif donation_data.gateway == PaymentGateway.STRIPE:
            if not stripe.api_key:
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Stripe is not configured"
                )
            
            # Create Stripe Payment Intent
            intent = stripe.PaymentIntent.create(
                amount=int(donation.amount * 100),  # Convert to cents
                currency="inr",
                description=f"Donation to Someshwar Nath Mandir - {donation.category}",
                metadata={
                    "donor_name": donation.donor_name,
                    "email": donation.email,
                    "receipt_number": donation.receipt_number,
                    "category": donation.category
                }
            )
            
            donation.order_id = intent.id
            donation.payment_id = intent.client_secret
        
        # Save to database
        await db.donations.insert_one(donation.dict())
        
        logger.info(f"Donation order created: {donation.receipt_number} via {donation.gateway}")
        
        return {
            "success": True,
            "message": "Donation order created successfully",
            "data": {
                "donation_id": donation.id,
                "order_id": donation.order_id,
                "amount": donation.amount,
                "currency": "INR",
                "receipt_number": donation.receipt_number,
                "razorpay_key": RAZORPAY_KEY_ID if donation.gateway == PaymentGateway.RAZORPAY else None,
                "stripe_publishable_key": STRIPE_PUBLISHABLE_KEY if donation.gateway == PaymentGateway.STRIPE else None,
                "client_secret": donation.payment_id if donation.gateway == PaymentGateway.STRIPE else None
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating donation order: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create donation order"
        )

@router.post("/verify-payment")
async def verify_payment(
    donation_id: str,
    payment_id: str,
    order_id: str,
    signature: str = None
):
    """
    Verify payment and update donation status
    """
    try:
        db = get_db()
        
        # Get donation
        donation = await db.donations.find_one({"id": donation_id})
        if not donation:
            raise HTTPException(status_code=404, detail="Donation not found")
        
        # Verify based on gateway
        if donation["gateway"] == PaymentGateway.RAZORPAY:
            if not razorpay_client:
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Razorpay is not configured"
                )
            
            # Verify Razorpay signature
            params_dict = {
                'razorpay_order_id': order_id,
                'razorpay_payment_id': payment_id,
                'razorpay_signature': signature
            }
            
            try:
                razorpay_client.utility.verify_payment_signature(params_dict)
                is_valid = True
            except:
                is_valid = False
            
            if not is_valid:
                await db.donations.update_one(
                    {"id": donation_id},
                    {"$set": {"status": DonationStatus.FAILED}}
                )
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Payment verification failed"
                )
        
        elif donation["gateway"] == PaymentGateway.STRIPE:
            if not stripe.api_key:
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Stripe is not configured"
                )
            
            # Verify Stripe payment intent
            try:
                intent = stripe.PaymentIntent.retrieve(payment_id)
                is_valid = intent.status == "succeeded"
            except:
                is_valid = False
            
            if not is_valid:
                await db.donations.update_one(
                    {"id": donation_id},
                    {"$set": {"status": DonationStatus.FAILED}}
                )
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Payment verification failed"
                )
        
        # Update donation status
        completed_time = datetime.now(timezone.utc)
        await db.donations.update_one(
            {"id": donation_id},
            {
                "$set": {
                    "payment_id": payment_id,
                    "status": DonationStatus.COMPLETED,
                    "completed_at": completed_time
                }
            }
        )
        
        logger.info(f"Payment verified successfully: {donation['receipt_number']}")
        
        # Send email receipt
        try:
            send_donation_receipt(
                donor_email=donation["email"],
                donor_name=donation["donor_name"],
                amount=donation["amount"],
                receipt_number=donation["receipt_number"],
                category=donation.get("category", "general"),
                date=completed_time
            )
            logger.info(f"Donation receipt emailed to {donation['email']}")
        except Exception as email_error:
            logger.error(f"Failed to send donation receipt email: {str(email_error)}")
            # Don't fail the payment verification if email fails
        
        return {
            "success": True,
            "message": "Payment verified successfully",
            "data": {
                "receipt_number": donation["receipt_number"],
                "amount": donation["amount"],
                "status": "completed"
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error verifying payment: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to verify payment"
        )

@router.get("/receipt/{receipt_number}")
async def get_donation_receipt(receipt_number: str):
    """
    Get donation receipt by receipt number
    """
    try:
        db = get_db()
        donation = await db.donations.find_one(
            {"receipt_number": receipt_number},
            {"_id": 0}
        )
        
        if not donation:
            raise HTTPException(status_code=404, detail="Receipt not found")
        
        return {"success": True, "data": donation}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching receipt: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch receipt"
        )

# ============= ADMIN DONATION ENDPOINTS =============

@router.get("/admin/donations")
async def get_all_donations(
    skip: int = 0,
    limit: int = 50,
    status_filter: DonationStatus = None,
    current_user: dict = Depends(require_admin)
):
    """
    Get all donations (Admin only)
    """
    try:
        db = get_db()
        query = {}
        if status_filter:
            query["status"] = status_filter
        
        total = await db.donations.count_documents(query)
        donations = await db.donations.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(length=limit)
        
        return {"success": True, "total": total, "data": donations}
    except Exception as e:
        logger.error(f"Error fetching donations: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching donations")

@router.get("/admin/donations/stats")
async def get_donation_stats(current_user: dict = Depends(require_admin)):
    """
    Get donation statistics (Admin only)
    """
    try:
        db = get_db()
        
        # Get all completed donations
        completed_donations = await db.donations.find(
            {"status": DonationStatus.COMPLETED}
        ).to_list(length=10000)
        
        total_amount = sum([d.get("amount", 0) for d in completed_donations])
        
        # Category-wise breakdown
        category_stats = {}
        for donation in completed_donations:
            category = donation.get("category", "general")
            if category not in category_stats:
                category_stats[category] = {"count": 0, "amount": 0}
            category_stats[category]["count"] += 1
            category_stats[category]["amount"] += donation.get("amount", 0)
        
        # Monthly stats (last 12 months)
        from datetime import datetime, timedelta
        monthly_stats = {}
        twelve_months_ago = datetime.utcnow() - timedelta(days=365)
        
        for donation in completed_donations:
            completed_at = donation.get("completed_at")
            if completed_at and completed_at > twelve_months_ago:
                month_key = completed_at.strftime("%Y-%m")
                if month_key not in monthly_stats:
                    monthly_stats[month_key] = {"count": 0, "amount": 0}
                monthly_stats[month_key]["count"] += 1
                monthly_stats[month_key]["amount"] += donation.get("amount", 0)
        
        return {
            "success": True,
            "data": {
                "total_donations": len(completed_donations),
                "total_amount": total_amount,
                "category_wise": category_stats,
                "monthly_stats": monthly_stats
            }
        }
    except Exception as e:
        logger.error(f"Error fetching donation stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching donation statistics")

@router.patch("/admin/donations/{donation_id}/refund")
async def refund_donation(
    donation_id: str,
    current_user: dict = Depends(require_admin)
):
    """
    Refund a donation (Admin only)
    """
    try:
        db = get_db()
        
        donation = await db.donations.find_one({"id": donation_id})
        if not donation:
            raise HTTPException(status_code=404, detail="Donation not found")
        
        if donation["status"] != DonationStatus.COMPLETED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only completed donations can be refunded"
            )
        
        # Process refund based on gateway
        if donation["gateway"] == PaymentGateway.RAZORPAY and razorpay_client:
            try:
                razorpay_client.payment.refund(donation["payment_id"], {
                    "amount": int(donation["amount"] * 100)
                })
            except Exception as e:
                logger.error(f"Razorpay refund error: {str(e)}")
                raise HTTPException(status_code=500, detail="Refund processing failed")
        
        elif donation["gateway"] == PaymentGateway.STRIPE and stripe.api_key:
            try:
                stripe.Refund.create(payment_intent=donation["payment_id"])
            except Exception as e:
                logger.error(f"Stripe refund error: {str(e)}")
                raise HTTPException(status_code=500, detail="Refund processing failed")
        
        # Update donation status
        await db.donations.update_one(
            {"id": donation_id},
            {"$set": {"status": DonationStatus.REFUNDED}}
        )
        
        logger.info(f"Donation refunded: {donation['receipt_number']} by {current_user['email']}")
        
        return {"success": True, "message": "Donation refunded successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error refunding donation: {str(e)}")
        raise HTTPException(status_code=500, detail="Error processing refund")
