from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from routes.temple import router as temple_router
from routes.admin_auth import router as admin_auth_router
from routes.admin_crud import router as admin_crud_router
from routes.donations import router as donations_router
from routes.cloudinary_upload import router as cloudinary_router

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(
    title="Someshwar Nath Mandir API",
    version="2.0.0",
    description="Premium Temple Management System API"
)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Health check route
@api_router.get("/")
async def root():
    return {
        "message": "Someshwar Nath Mandir API is running",
        "status": "healthy",
        "version": "2.0.0"
    }

# Include public temple routes
api_router.include_router(temple_router, tags=["Public"])

# Include public donation routes
api_router.include_router(donations_router, prefix="/donations", tags=["Donations"])

# Include admin authentication routes
api_router.include_router(admin_auth_router, prefix="/admin/auth", tags=["Admin Auth"])

# Include admin CRUD routes
api_router.include_router(admin_crud_router, prefix="/admin", tags=["Admin"])

# Include Cloudinary upload routes
api_router.include_router(cloudinary_router, prefix="/cloudinary", tags=["Cloudinary"])

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()