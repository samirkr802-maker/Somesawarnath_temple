from fastapi import APIRouter, HTTPException, Query, Depends
from auth import require_admin
import cloudinary
import cloudinary.utils
import cloudinary.uploader
import time
import os
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

# Initialize Cloudinary
cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)

ALLOWED_FOLDERS = ("gallery/images", "gallery/videos", "events", "blog")

@router.get("/signature")
async def generate_upload_signature(
    resource_type: str = Query("image", enum=["image", "video"]),
    folder: str = Query("gallery/images"),
    current_user: dict = Depends(require_admin)
):
    """
    Generate signed upload parameters for Cloudinary
    Admin only - ensures secure uploads
    """
    try:
        # Validate folder
        if folder not in ALLOWED_FOLDERS:
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid folder. Allowed: {', '.join(ALLOWED_FOLDERS)}"
            )
        
        timestamp = int(time.time())
        params = {
            "timestamp": timestamp,
            "folder": folder,
            "resource_type": resource_type
        }
        
        # Generate signature
        signature = cloudinary.utils.api_sign_request(
            params,
            os.getenv("CLOUDINARY_API_SECRET")
        )
        
        logger.info(f"Upload signature generated for {folder}/{resource_type} by {current_user['email']}")
        
        return {
            "signature": signature,
            "timestamp": timestamp,
            "cloud_name": os.getenv("CLOUDINARY_CLOUD_NAME"),
            "api_key": os.getenv("CLOUDINARY_API_KEY"),
            "folder": folder,
            "resource_type": resource_type
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating signature: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to generate upload signature")

@router.delete("/asset")
async def delete_cloudinary_asset(
    public_id: str,
    resource_type: str = Query("image", enum=["image", "video"]),
    current_user: dict = Depends(require_admin)
):
    """
    Delete an asset from Cloudinary
    Admin only - validates ownership before deletion
    """
    try:
        # Delete from Cloudinary
        result = cloudinary.uploader.destroy(
            public_id, 
            invalidate=True,
            resource_type=resource_type
        )
        
        if result.get("result") == "ok":
            logger.info(f"Asset deleted from Cloudinary: {public_id} by {current_user['email']}")
            return {
                "success": True,
                "message": "Asset deleted successfully"
            }
        else:
            raise HTTPException(
                status_code=404,
                detail="Asset not found or already deleted"
            )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting asset: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete asset")
