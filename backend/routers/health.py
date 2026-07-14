"""Public health/root endpoints."""
from datetime import datetime, timezone
from fastapi import APIRouter

router = APIRouter()


@router.get("/")
async def root():
    return {"service": "Lead Troopers API", "status": "operational"}


@router.get("/health")
async def health():
    return {"status": "ok", "time": datetime.now(timezone.utc).isoformat()}
