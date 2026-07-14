"""Admin auth — login + me."""
from fastapi import APIRouter, HTTPException, Depends

from db import db
from models import AdminLogin, TokenResponse
from security import verify_password, create_token, require_admin

router = APIRouter()


@router.post("/admin/login", response_model=TokenResponse)
async def admin_login(payload: AdminLogin):
    user = await db.admins.find_one({"email": payload.email.lower()}, {"_id": 0})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return TokenResponse(access_token=create_token(payload.email.lower()), email=payload.email.lower())


@router.get("/admin/me")
async def admin_me(email: str = Depends(require_admin)):
    return {"email": email}
