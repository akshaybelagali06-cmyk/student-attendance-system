from fastapi import APIRouter
from app.config import settings

router = APIRouter(prefix="/ai")

@router.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_type": settings.model_type,
        "tolerance": settings.tolerance
    }
