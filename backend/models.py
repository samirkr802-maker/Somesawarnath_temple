from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
import uuid

# Contact Form Models
class ContactFormCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(None, max_length=20)
    message: str = Field(..., min_length=10, max_length=1000)

class ContactForm(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: Optional[str]
    message: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    status: str = "new"  # new, read, replied
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174000",
                "name": "राम कुमार",
                "email": "ram@example.com",
                "phone": "+91 9876543210",
                "message": "मंदिर के बारे में जानकारी चाहिए",
                "created_at": "2024-12-01T10:30:00",
                "status": "new"
            }
        }

# Newsletter Models
class NewsletterSubscribe(BaseModel):
    email: EmailStr
    language: str = Field(..., pattern="^(en|hi)$")

class Newsletter(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    language: str
    subscribed_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174001",
                "email": "devotee@example.com",
                "language": "hi",
                "subscribed_at": "2024-12-01T10:30:00",
                "is_active": True
            }
        }

# Response Models
class ContactFormResponse(BaseModel):
    success: bool
    message: str
    data: Optional[ContactForm] = None

class NewsletterResponse(BaseModel):
    success: bool
    message: str
    data: Optional[Newsletter] = None
