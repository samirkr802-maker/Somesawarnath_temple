from pydantic import BaseModel, EmailStr, Field, HttpUrl
from typing import Optional, List
from datetime import datetime
import uuid
from enum import Enum

# ============= USER & AUTH MODELS =============

class UserRole(str, Enum):
    ADMIN = "admin"
    VOLUNTEER = "volunteer"
    USER = "user"

class AdminUser(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    hashed_password: str
    full_name: str
    role: UserRole = UserRole.ADMIN
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: Optional[datetime] = None

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class AdminRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

# ============= DONATION MODELS =============

class DonationCategory(str, Enum):
    GENERAL = "general"
    ANNADANAM = "annadanam"
    CONSTRUCTION = "construction"
    FESTIVAL = "festival"
    PRASAD = "prasad"
    OTHER = "other"

class DonationStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"

class PaymentGateway(str, Enum):
    RAZORPAY = "razorpay"
    STRIPE = "stripe"

class DonationCreate(BaseModel):
    donor_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(None, max_length=20)
    amount: float = Field(..., gt=0)
    category: DonationCategory
    message: Optional[str] = Field(None, max_length=500)
    is_anonymous: bool = False
    gateway: PaymentGateway

class Donation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    donor_name: str
    email: str
    phone: Optional[str]
    amount: float
    category: DonationCategory
    message: Optional[str]
    is_anonymous: bool
    gateway: PaymentGateway
    payment_id: Optional[str] = None
    order_id: Optional[str] = None
    status: DonationStatus = DonationStatus.PENDING
    receipt_number: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None

# ============= EVENT MODELS =============

class EventStatus(str, Enum):
    UPCOMING = "upcoming"
    ONGOING = "ongoing"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class EventCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    title_hi: str = Field(..., min_length=3, max_length=200)
    description: str = Field(..., min_length=10)
    description_hi: str = Field(..., min_length=10)
    date: datetime
    end_date: Optional[datetime] = None
    location: Optional[str] = None
    image_url: Optional[str] = None
    registration_required: bool = False
    max_participants: Optional[int] = None

class Event(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    title_hi: str
    description: str
    description_hi: str
    date: datetime
    end_date: Optional[datetime]
    location: Optional[str]
    image_url: Optional[str]
    registration_required: bool
    max_participants: Optional[int]
    registered_count: int = 0
    status: EventStatus = EventStatus.UPCOMING
    created_at: datetime = Field(default_factory=datetime.utcnow)
    created_by: Optional[str] = None

class EventRegistration(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    event_id: str
    name: str
    email: EmailStr
    phone: str
    number_of_people: int = 1
    registered_at: datetime = Field(default_factory=datetime.utcnow)

# ============= BLOG MODELS =============

class BlogStatus(str, Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"

class BlogCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    title_hi: str = Field(..., min_length=3, max_length=200)
    content: str = Field(..., min_length=50)
    content_hi: str = Field(..., min_length=50)
    excerpt: Optional[str] = Field(None, max_length=300)
    excerpt_hi: Optional[str] = Field(None, max_length=300)
    featured_image: Optional[str] = None
    category: Optional[str] = None
    tags: List[str] = []
    meta_description: Optional[str] = None
    status: BlogStatus = BlogStatus.DRAFT

class Blog(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    title: str
    title_hi: str
    content: str
    content_hi: str
    excerpt: Optional[str]
    excerpt_hi: Optional[str]
    featured_image: Optional[str]
    category: Optional[str]
    tags: List[str]
    meta_description: Optional[str]
    status: BlogStatus
    views: int = 0
    author_id: Optional[str] = None
    author_name: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    published_at: Optional[datetime] = None

# ============= GALLERY MODELS =============

class MediaType(str, Enum):
    IMAGE = "image"
    VIDEO = "video"

class GalleryItemCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    title_hi: str = Field(..., min_length=2, max_length=200)
    description: Optional[str] = None
    description_hi: Optional[str] = None
    media_url: str
    public_id: str  # Cloudinary public_id for deletion
    resource_type: str = "image"  # "image" or "video"
    media_type: MediaType
    category: Optional[str] = None
    album: Optional[str] = None

class GalleryItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    title_hi: str
    description: Optional[str]
    description_hi: Optional[str]
    media_url: str
    public_id: str
    resource_type: str = "image"
    thumbnail_url: Optional[str]
    media_type: MediaType
    category: Optional[str]
    album: Optional[str]
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)
    uploaded_by: Optional[str] = None

# ============= VOLUNTEER MODELS =============

class VolunteerStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"

class VolunteerCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(..., min_length=10, max_length=20)
    address: Optional[str] = None
    skills: List[str] = []
    availability: Optional[str] = None
    message: Optional[str] = None

class Volunteer(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    address: Optional[str]
    skills: List[str]
    availability: Optional[str]
    message: Optional[str]
    status: VolunteerStatus = VolunteerStatus.PENDING
    applied_at: datetime = Field(default_factory=datetime.utcnow)
    reviewed_at: Optional[datetime] = None
    reviewed_by: Optional[str] = None

# ============= AARTI TIMING MODELS =============

class AartiTiming(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    name_hi: str
    time: str  # Format: "HH:MM AM/PM"
    description: Optional[str] = None
    description_hi: Optional[str] = None
    is_active: bool = True
    order: int = 0
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# ============= ANNOUNCEMENT MODELS =============

class AnnouncementPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"

class AnnouncementCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    title_hi: str = Field(..., min_length=3, max_length=200)
    content: str = Field(..., min_length=10)
    content_hi: str = Field(..., min_length=10)
    priority: AnnouncementPriority = AnnouncementPriority.MEDIUM
    show_on_homepage: bool = True
    expires_at: Optional[datetime] = None

class Announcement(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    title_hi: str
    content: str
    content_hi: str
    priority: AnnouncementPriority
    show_on_homepage: bool
    expires_at: Optional[datetime]
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    created_by: Optional[str] = None

# ============= PRASAD BOOKING MODELS =============

class PrasadBookingCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str
    prasad_type: str
    quantity: int = Field(..., gt=0)
    delivery_date: datetime
    delivery_address: Optional[str] = None
    special_instructions: Optional[str] = None

class PrasadBooking(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    booking_number: str
    name: str
    email: str
    phone: str
    prasad_type: str
    quantity: int
    delivery_date: datetime
    delivery_address: Optional[str]
    special_instructions: Optional[str]
    status: str = "pending"  # pending, confirmed, delivered, cancelled
    created_at: datetime = Field(default_factory=datetime.utcnow)

# ============= LIVE DARSHAN MODELS =============

class LiveDarshanConfig(BaseModel):
    id: str = "live_darshan_config"
    youtube_channel_id: Optional[str] = None
    youtube_video_id: Optional[str] = None
    is_live: bool = False
    schedule_message: Optional[str] = None
    schedule_message_hi: Optional[str] = None
    updated_at: datetime = Field(default_factory=datetime.utcnow)
