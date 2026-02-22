from fastapi import APIRouter, HTTPException, status, Depends
from models import (
    ContactFormCreate,
    ContactForm,
    NewsletterSubscribe,
    Newsletter,
    ContactFormResponse,
    NewsletterResponse
)
from motor.motor_asyncio import AsyncIOMotorClient
from email_service import send_contact_form_notification
import os
from datetime import datetime
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

# Get database instance
def get_db():
    from server import db
    return db

@router.post("/contact", response_model=ContactFormResponse, status_code=status.HTTP_201_CREATED)
async def submit_contact_form(form_data: ContactFormCreate):
    """
    Submit contact form
    - **name**: Full name of the person
    - **email**: Valid email address
    - **phone**: Optional phone number
    - **message**: Message content (min 10 characters)
    """
    try:
        db = get_db()
        
        # Create contact form object
        contact_form = ContactForm(
            name=form_data.name,
            email=form_data.email,
            phone=form_data.phone,
            message=form_data.message
        )
        
        # Save to database
        result = await db.contact_forms.insert_one(contact_form.dict())
        
        if result.inserted_id:
            logger.info(f"Contact form submitted by {form_data.email}")
            
            # Send email notification to admin
            try:
                admin_email = os.environ.get("TEMPLE_EMAIL", "admin@someshwarnath.org")
                send_contact_form_notification(
                    admin_email=admin_email,
                    form_data={
                        "name": form_data.name,
                        "email": form_data.email,
                        "phone": form_data.phone or "Not provided",
                        "message": form_data.message
                    }
                )
                logger.info(f"Contact form notification sent to admin")
            except Exception as email_error:
                logger.error(f"Failed to send contact form notification: {str(email_error)}")
                # Don't fail the form submission if email fails
            
            return ContactFormResponse(
                success=True,
                message="Thank you! Your message has been received. We will contact you soon.",
                data=contact_form
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to save contact form"
            )
            
    except Exception as e:
        logger.error(f"Error submitting contact form: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while processing your request"
        )

@router.post("/newsletter", response_model=NewsletterResponse, status_code=status.HTTP_201_CREATED)
async def subscribe_newsletter(subscription: NewsletterSubscribe):
    """
    Subscribe to temple newsletter
    - **email**: Valid email address
    - **language**: Preferred language (en or hi)
    """
    try:
        db = get_db()
        
        # Check if email already subscribed
        existing_subscription = await db.newsletter_subscribers.find_one({
            "email": subscription.email
        })
        
        if existing_subscription:
            # If unsubscribed, reactivate
            if not existing_subscription.get("is_active", False):
                await db.newsletter_subscribers.update_one(
                    {"email": subscription.email},
                    {"$set": {"is_active": True, "language": subscription.language}}
                )
                return NewsletterResponse(
                    success=True,
                    message="Welcome back! Your newsletter subscription has been reactivated.",
                    data=None
                )
            else:
                return NewsletterResponse(
                    success=True,
                    message="You are already subscribed to our newsletter.",
                    data=None
                )
        
        # Create new subscription
        newsletter_sub = Newsletter(
            email=subscription.email,
            language=subscription.language
        )
        
        # Save to database
        result = await db.newsletter_subscribers.insert_one(newsletter_sub.dict())
        
        if result.inserted_id:
            logger.info(f"Newsletter subscription: {subscription.email}")
            return NewsletterResponse(
                success=True,
                message="Thank you for subscribing! You will receive temple updates and festival notifications.",
                data=newsletter_sub
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to subscribe to newsletter"
            )
            
    except Exception as e:
        logger.error(f"Error subscribing to newsletter: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while processing your subscription"
        )

@router.get("/contact-forms")
async def get_contact_forms(skip: int = 0, limit: int = 50, status_filter: str = None):
    """
    Get all contact form submissions (Admin endpoint)
    - **skip**: Number of records to skip
    - **limit**: Maximum number of records to return
    - **status_filter**: Filter by status (new, read, replied)
    """
    try:
        db = get_db()
        query = {}
        if status_filter:
            query["status"] = status_filter
        
        # Get total count
        total = await db.contact_forms.count_documents(query)
        
        # Get forms
        forms = await db.contact_forms.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(length=limit)
        
        return {
            "success": True,
            "total": total,
            "data": forms
        }
    except Exception as e:
        logger.error(f"Error fetching contact forms: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while fetching contact forms"
        )

@router.get("/newsletter-subscribers")
async def get_newsletter_subscribers(skip: int = 0, limit: int = 100):
    """
    Get all newsletter subscribers (Admin endpoint)
    - **skip**: Number of records to skip
    - **limit**: Maximum number of records to return
    """
    try:
        db = get_db()
        
        # Get total count
        total = await db.newsletter_subscribers.count_documents({"is_active": True})
        
        # Get subscribers
        subscribers = await db.newsletter_subscribers.find({"is_active": True}, {"_id": 0}).sort("subscribed_at", -1).skip(skip).limit(limit).to_list(length=limit)
        
        return {
            "success": True,
            "total": total,
            "data": subscribers
        }
    except Exception as e:
        logger.error(f"Error fetching newsletter subscribers: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while fetching subscribers"
        )

@router.patch("/contact-forms/{form_id}/status")
async def update_contact_form_status(form_id: str, new_status: str):
    """
    Update contact form status (Admin endpoint)
    - **form_id**: ID of the contact form
    - **new_status**: New status (new, read, replied)
    """
    try:
        db = get_db()
        
        if new_status not in ["new", "read", "replied"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid status. Must be 'new', 'read', or 'replied'"
            )
        
        result = await db.contact_forms.update_one(
            {"id": form_id},
            {"$set": {"status": new_status}}
        )
        
        if result.modified_count > 0:
            return {
                "success": True,
                "message": "Status updated successfully"
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contact form not found"
            )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating contact form status: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while updating status"
        )
