from fastapi import APIRouter, HTTPException, status, Depends, Query
from models_extended import (
    Event, EventCreate, EventStatus,
    Blog, BlogCreate, BlogStatus,
    AartiTiming,
    Announcement, AnnouncementCreate,
    GalleryItem, GalleryItemCreate,
    Volunteer, VolunteerStatus,
    Donation
)
from auth import require_admin
import logging
from typing import Optional, List
from datetime import datetime
import re

router = APIRouter()
logger = logging.getLogger(__name__)

def get_db():
    from server import db
    return db

def create_slug(title: str) -> str:
    """Create URL-friendly slug from title"""
    slug = title.lower()
    slug = re.sub(r'[^\w\s-]', '', slug)
    slug = re.sub(r'[-\s]+', '-', slug)
    return slug

# ============= EVENTS MANAGEMENT =============

@router.get("/events")
async def get_all_events(
    skip: int = 0,
    limit: int = 20,
    status_filter: Optional[EventStatus] = None,
    current_user: dict = Depends(require_admin)
):
    """Get all events with optional filtering"""
    try:
        db = get_db()
        query = {}
        if status_filter:
            query["status"] = status_filter
        
        total = await db.events.count_documents(query)
        events = await db.events.find(query, {"_id": 0}).sort("date", -1).skip(skip).limit(limit).to_list(length=limit)
        
        return {"success": True, "total": total, "data": events}
    except Exception as e:
        logger.error(f"Error fetching events: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching events")

@router.post("/events", status_code=status.HTTP_201_CREATED)
async def create_event(event_data: EventCreate, current_user: dict = Depends(require_admin)):
    """Create new event"""
    try:
        db = get_db()
        event = Event(**event_data.dict(), created_by=current_user["id"])
        await db.events.insert_one(event.dict())
        logger.info(f"Event created: {event.title} by {current_user['email']}")
        return {"success": True, "message": "Event created successfully", "data": event}
    except Exception as e:
        logger.error(f"Error creating event: {str(e)}")
        raise HTTPException(status_code=500, detail="Error creating event")

@router.put("/events/{event_id}")
async def update_event(
    event_id: str,
    event_data: EventCreate,
    current_user: dict = Depends(require_admin)
):
    """Update event"""
    try:
        db = get_db()
        result = await db.events.update_one(
            {"id": event_id},
            {"$set": event_data.dict()}
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Event not found")
        
        logger.info(f"Event updated: {event_id} by {current_user['email']}")
        return {"success": True, "message": "Event updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating event: {str(e)}")
        raise HTTPException(status_code=500, detail="Error updating event")

@router.delete("/events/{event_id}")
async def delete_event(event_id: str, current_user: dict = Depends(require_admin)):
    """Delete event"""
    try:
        db = get_db()
        result = await db.events.delete_one({"id": event_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Event not found")
        
        logger.info(f"Event deleted: {event_id} by {current_user['email']}")
        return {"success": True, "message": "Event deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting event: {str(e)}")
        raise HTTPException(status_code=500, detail="Error deleting event")

# ============= BLOG MANAGEMENT =============

@router.get("/blogs")
async def get_all_blogs(
    skip: int = 0,
    limit: int = 20,
    status_filter: Optional[BlogStatus] = None,
    current_user: dict = Depends(require_admin)
):
    """Get all blog posts"""
    try:
        db = get_db()
        query = {}
        if status_filter:
            query["status"] = status_filter
        
        total = await db.blogs.count_documents(query)
        blogs = await db.blogs.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(length=limit)
        
        return {"success": True, "total": total, "data": blogs}
    except Exception as e:
        logger.error(f"Error fetching blogs: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching blogs")

@router.post("/blogs", status_code=status.HTTP_201_CREATED)
async def create_blog(blog_data: BlogCreate, current_user: dict = Depends(require_admin)):
    """Create new blog post"""
    try:
        db = get_db()
        
        # Generate slug
        slug = create_slug(blog_data.title)
        
        # Check if slug exists
        existing = await db.blogs.find_one({"slug": slug})
        if existing:
            slug = f"{slug}-{datetime.utcnow().timestamp()}"
        
        blog = Blog(
            **blog_data.dict(),
            slug=slug,
            author_id=current_user["id"],
            author_name=current_user.get("email")
        )
        
        if blog.status == BlogStatus.PUBLISHED:
            blog.published_at = datetime.utcnow()
        
        await db.blogs.insert_one(blog.dict())
        logger.info(f"Blog created: {blog.title} by {current_user['email']}")
        return {"success": True, "message": "Blog post created successfully", "data": blog}
    except Exception as e:
        logger.error(f"Error creating blog: {str(e)}")
        raise HTTPException(status_code=500, detail="Error creating blog post")

@router.put("/blogs/{blog_id}")
async def update_blog(
    blog_id: str,
    blog_data: BlogCreate,
    current_user: dict = Depends(require_admin)
):
    """Update blog post"""
    try:
        db = get_db()
        
        update_data = blog_data.dict()
        update_data["updated_at"] = datetime.utcnow()
        
        # If publishing, set published_at
        if blog_data.status == BlogStatus.PUBLISHED:
            existing_blog = await db.blogs.find_one({"id": blog_id})
            if existing_blog and existing_blog.get("status") != BlogStatus.PUBLISHED:
                update_data["published_at"] = datetime.utcnow()
        
        result = await db.blogs.update_one(
            {"id": blog_id},
            {"$set": update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Blog post not found")
        
        logger.info(f"Blog updated: {blog_id} by {current_user['email']}")
        return {"success": True, "message": "Blog post updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating blog: {str(e)}")
        raise HTTPException(status_code=500, detail="Error updating blog post")

@router.delete("/blogs/{blog_id}")
async def delete_blog(blog_id: str, current_user: dict = Depends(require_admin)):
    """Delete blog post"""
    try:
        db = get_db()
        result = await db.blogs.delete_one({"id": blog_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Blog post not found")
        
        logger.info(f"Blog deleted: {blog_id} by {current_user['email']}")
        return {"success": True, "message": "Blog post deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting blog: {str(e)}")
        raise HTTPException(status_code=500, detail="Error deleting blog post")

# ============= AARTI TIMINGS MANAGEMENT =============

@router.get("/aarti-timings")
async def get_aarti_timings(current_user: dict = Depends(require_admin)):
    """Get all aarti timings"""
    try:
        db = get_db()
        timings = await db.aarti_timings.find({"_id": 0}).sort("order", 1).to_list(length=100)
        return {"success": True, "data": timings}
    except Exception as e:
        logger.error(f"Error fetching aarti timings: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching aarti timings")

@router.post("/aarti-timings", status_code=status.HTTP_201_CREATED)
async def create_aarti_timing(timing_data: AartiTiming, current_user: dict = Depends(require_admin)):
    """Create new aarti timing"""
    try:
        db = get_db()
        await db.aarti_timings.insert_one(timing_data.dict())
        logger.info(f"Aarti timing created by {current_user['email']}")
        return {"success": True, "message": "Aarti timing created successfully", "data": timing_data}
    except Exception as e:
        logger.error(f"Error creating aarti timing: {str(e)}")
        raise HTTPException(status_code=500, detail="Error creating aarti timing")

@router.put("/aarti-timings/{timing_id}")
async def update_aarti_timing(
    timing_id: str,
    timing_data: AartiTiming,
    current_user: dict = Depends(require_admin)
):
    """Update aarti timing"""
    try:
        db = get_db()
        result = await db.aarti_timings.update_one(
            {"id": timing_id},
            {"$set": {**timing_data.dict(), "updated_at": datetime.utcnow()}}
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Aarti timing not found")
        
        logger.info(f"Aarti timing updated: {timing_id} by {current_user['email']}")
        return {"success": True, "message": "Aarti timing updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating aarti timing: {str(e)}")
        raise HTTPException(status_code=500, detail="Error updating aarti timing")

@router.delete("/aarti-timings/{timing_id}")
async def delete_aarti_timing(timing_id: str, current_user: dict = Depends(require_admin)):
    """Delete aarti timing"""
    try:
        db = get_db()
        result = await db.aarti_timings.delete_one({"id": timing_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Aarti timing not found")
        
        logger.info(f"Aarti timing deleted: {timing_id} by {current_user['email']}")
        return {"success": True, "message": "Aarti timing deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting aarti timing: {str(e)}")
        raise HTTPException(status_code=500, detail="Error deleting aarti timing")

# ============= ANNOUNCEMENTS MANAGEMENT =============

@router.get("/announcements")
async def get_announcements(
    skip: int = 0,
    limit: int = 20,
    active_only: bool = False,
    current_user: dict = Depends(require_admin)
):
    """Get all announcements"""
    try:
        db = get_db()
        query = {"is_active": True} if active_only else {}
        
        total = await db.announcements.count_documents(query)
        announcements = await db.announcements.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(length=limit)
        
        return {"success": True, "total": total, "data": announcements}
    except Exception as e:
        logger.error(f"Error fetching announcements: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching announcements")

@router.post("/announcements", status_code=status.HTTP_201_CREATED)
async def create_announcement(
    announcement_data: AnnouncementCreate,
    current_user: dict = Depends(require_admin)
):
    """Create new announcement"""
    try:
        db = get_db()
        announcement = Announcement(**announcement_data.dict(), created_by=current_user["id"])
        await db.announcements.insert_one(announcement.dict())
        logger.info(f"Announcement created by {current_user['email']}")
        return {"success": True, "message": "Announcement created successfully", "data": announcement}
    except Exception as e:
        logger.error(f"Error creating announcement: {str(e)}")
        raise HTTPException(status_code=500, detail="Error creating announcement")

@router.put("/announcements/{announcement_id}")
async def update_announcement(
    announcement_id: str,
    announcement_data: AnnouncementCreate,
    current_user: dict = Depends(require_admin)
):
    """Update announcement"""
    try:
        db = get_db()
        result = await db.announcements.update_one(
            {"id": announcement_id},
            {"$set": announcement_data.dict()}
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Announcement not found")
        
        logger.info(f"Announcement updated: {announcement_id} by {current_user['email']}")
        return {"success": True, "message": "Announcement updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating announcement: {str(e)}")
        raise HTTPException(status_code=500, detail="Error updating announcement")

@router.delete("/announcements/{announcement_id}")
async def delete_announcement(announcement_id: str, current_user: dict = Depends(require_admin)):
    """Delete announcement"""
    try:
        db = get_db()
        result = await db.announcements.delete_one({"id": announcement_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Announcement not found")
        
        logger.info(f"Announcement deleted: {announcement_id} by {current_user['email']}")
        return {"success": True, "message": "Announcement deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting announcement: {str(e)}")
        raise HTTPException(status_code=500, detail="Error deleting announcement")

# ============= VOLUNTEERS MANAGEMENT =============

@router.get("/volunteers")
async def get_volunteers(
    skip: int = 0,
    limit: int = 50,
    status_filter: Optional[VolunteerStatus] = None,
    current_user: dict = Depends(require_admin)
):
    """Get all volunteers"""
    try:
        db = get_db()
        query = {}
        if status_filter:
            query["status"] = status_filter
        
        total = await db.volunteers.count_documents(query)
        volunteers = await db.volunteers.find(query, {"_id": 0}).sort("applied_at", -1).skip(skip).limit(limit).to_list(length=limit)
        
        return {"success": True, "total": total, "data": volunteers}
    except Exception as e:
        logger.error(f"Error fetching volunteers: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching volunteers")

@router.patch("/volunteers/{volunteer_id}/status")
async def update_volunteer_status(
    volunteer_id: str,
    new_status: VolunteerStatus,
    current_user: dict = Depends(require_admin)
):
    """Update volunteer status"""
    try:
        db = get_db()
        result = await db.volunteers.update_one(
            {"id": volunteer_id},
            {
                "$set": {
                    "status": new_status,
                    "reviewed_at": datetime.utcnow(),
                    "reviewed_by": current_user["id"]
                }
            }
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Volunteer not found")
        
        logger.info(f"Volunteer status updated: {volunteer_id} to {new_status} by {current_user['email']}")
        return {"success": True, "message": "Volunteer status updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating volunteer status: {str(e)}")
        raise HTTPException(status_code=500, detail="Error updating volunteer status")

# ============= DASHBOARD STATISTICS =============

@router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(require_admin)):
    """Get dashboard statistics"""
    try:
        db = get_db()
        
        # Get counts
        total_donations = await db.donations.count_documents({"status": "completed"})
        total_events = await db.events.count_documents({})
        pending_volunteers = await db.volunteers.count_documents({"status": VolunteerStatus.PENDING})
        total_blogs = await db.blogs.count_documents({"status": BlogStatus.PUBLISHED})
        contact_forms = await db.contact_forms.count_documents({"status": "new"})
        
        # Get recent donations total
        from datetime import datetime, timedelta
        last_month = datetime.utcnow() - timedelta(days=30)
        recent_donations = await db.donations.find(
            {"status": "completed", "completed_at": {"$gte": last_month}}
        ).to_list(length=1000)
        
        total_donation_amount = sum([d.get("amount", 0) for d in recent_donations])
        
        return {
            "success": True,
            "data": {
                "total_donations": total_donations,
                "total_donation_amount": total_donation_amount,
                "total_events": total_events,
                "pending_volunteers": pending_volunteers,
                "published_blogs": total_blogs,
                "new_contact_forms": contact_forms,
                "recent_donations_count": len(recent_donations)
            }
        }
    except Exception as e:
        logger.error(f"Error fetching dashboard stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching dashboard statistics")

# ============= GALLERY MANAGEMENT =============

@router.get("/gallery")
async def get_gallery_items(
    skip: int = 0,
    limit: int = 50,
    category: Optional[str] = None,
    current_user: dict = Depends(require_admin)
):
    """Get all gallery items"""
    try:
        db = get_db()
        query = {}
        if category:
            query["category"] = category
        
        total = await db.gallery.count_documents(query)
        items = await db.gallery.find(query, {"_id": 0}).sort("uploaded_at", -1).skip(skip).limit(limit).to_list(length=limit)
        
        return {"success": True, "total": total, "data": items}
    except Exception as e:
        logger.error(f"Error fetching gallery items: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching gallery items")

@router.post("/gallery", status_code=status.HTTP_201_CREATED)
async def create_gallery_item(
    item_data: GalleryItemCreate,
    current_user: dict = Depends(require_admin)
):
    """Create new gallery item"""
    try:
        db = get_db()
        gallery_item = GalleryItem(**item_data.dict(), uploaded_by=current_user["id"])
        await db.gallery.insert_one(gallery_item.dict())
        logger.info(f"Gallery item created by {current_user['email']}: {gallery_item.public_id}")
        return {"success": True, "message": "Gallery item added successfully", "data": gallery_item}
    except Exception as e:
        logger.error(f"Error creating gallery item: {str(e)}")
        raise HTTPException(status_code=500, detail="Error creating gallery item")

@router.put("/gallery/{item_id}")
async def update_gallery_item(
    item_id: str,
    item_data: GalleryItemCreate,
    current_user: dict = Depends(require_admin)
):
    """Update gallery item"""
    try:
        db = get_db()
        result = await db.gallery.update_one(
            {"id": item_id},
            {"$set": item_data.dict()}
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Gallery item not found")
        
        logger.info(f"Gallery item updated: {item_id} by {current_user['email']}")
        return {"success": True, "message": "Gallery item updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating gallery item: {str(e)}")
        raise HTTPException(status_code=500, detail="Error updating gallery item")

@router.delete("/gallery/{item_id}")
async def delete_gallery_item(item_id: str, current_user: dict = Depends(require_admin)):
    """Delete gallery item"""
    try:
        db = get_db()
        
        # Get the item to retrieve public_id for Cloudinary deletion
        item = await db.gallery.find_one({"id": item_id}, {"_id": 0})
        if not item:
            raise HTTPException(status_code=404, detail="Gallery item not found")
        
        # Delete from database
        result = await db.gallery.delete_one({"id": item_id})
        
        logger.info(f"Gallery item deleted: {item_id} by {current_user['email']}")
        return {
            "success": True, 
            "message": "Gallery item deleted successfully",
            "public_id": item.get("public_id"),
            "resource_type": item.get("resource_type", "image")
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting gallery item: {str(e)}")
        raise HTTPException(status_code=500, detail="Error deleting gallery item")
    except Exception as e:
        logger.error(f"Error fetching dashboard stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching dashboard statistics")
