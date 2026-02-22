from fastapi import APIRouter, HTTPException, status, Depends
from models_extended import (
    AdminLogin, AdminRegister, AdminUser, TokenResponse, UserRole
)
from auth import (
    verify_password, get_password_hash, create_access_token,
    get_current_user, require_admin
)
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from datetime import datetime

router = APIRouter()
logger = logging.getLogger(__name__)

# Get database instance
def get_db():
    from server import db
    return db

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register_admin(admin_data: AdminRegister):
    """
    Register first admin user (restrict this in production)
    """
    try:
        db = get_db()
        
        # Check if admin already exists
        existing_admin = await db.admin_users.find_one({"email": admin_data.email})
        if existing_admin:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Create admin user
        admin_user = AdminUser(
            email=admin_data.email,
            hashed_password=get_password_hash(admin_data.password),
            full_name=admin_data.full_name,
            role=UserRole.ADMIN
        )
        
        # Save to database
        await db.admin_users.insert_one(admin_user.dict())
        
        # Create access token
        access_token = create_access_token(
            data={
                "sub": admin_user.id,
                "email": admin_user.email,
                "role": admin_user.role
            }
        )
        
        logger.info(f"Admin registered: {admin_data.email}")
        
        return TokenResponse(
            access_token=access_token,
            user={
                "id": admin_user.id,
                "email": admin_user.email,
                "full_name": admin_user.full_name,
                "role": admin_user.role
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error registering admin: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during registration"
        )

@router.post("/login", response_model=TokenResponse)
async def login_admin(login_data: AdminLogin):
    """
    Admin login endpoint
    """
    try:
        db = get_db()
        
        # Find admin user
        admin_user = await db.admin_users.find_one({"email": login_data.email})
        
        if not admin_user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        # Verify password
        if not verify_password(login_data.password, admin_user["hashed_password"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        # Check if account is active
        if not admin_user.get("is_active", True):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is disabled"
            )
        
        # Update last login
        await db.admin_users.update_one(
            {"email": login_data.email},
            {"$set": {"last_login": datetime.utcnow()}}
        )
        
        # Create access token
        access_token = create_access_token(
            data={
                "sub": admin_user["id"],
                "email": admin_user["email"],
                "role": admin_user["role"]
            }
        )
        
        logger.info(f"Admin logged in: {login_data.email}")
        
        return TokenResponse(
            access_token=access_token,
            user={
                "id": admin_user["id"],
                "email": admin_user["email"],
                "full_name": admin_user["full_name"],
                "role": admin_user["role"]
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error during login: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during login"
        )

@router.get("/me")
async def get_current_admin(current_user: dict = Depends(get_current_user)):
    """
    Get current authenticated admin user info
    """
    try:
        db = get_db()
        admin_user = await db.admin_users.find_one(
            {"id": current_user["id"]},
            {"_id": 0, "hashed_password": 0}
        )
        
        if not admin_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return {"success": True, "user": admin_user}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching user info: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while fetching user information"
        )

@router.post("/change-password")
async def change_password(
    current_password: str,
    new_password: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Change admin password
    """
    try:
        db = get_db()
        
        # Get admin user
        admin_user = await db.admin_users.find_one({"id": current_user["id"]})
        
        if not admin_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Verify current password
        if not verify_password(current_password, admin_user["hashed_password"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Current password is incorrect"
            )
        
        # Update password
        new_hashed_password = get_password_hash(new_password)
        await db.admin_users.update_one(
            {"id": current_user["id"]},
            {"$set": {"hashed_password": new_hashed_password}}
        )
        
        logger.info(f"Password changed for admin: {current_user['email']}")
        
        return {"success": True, "message": "Password changed successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error changing password: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while changing password"
        )
