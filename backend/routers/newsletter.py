"""Newsletter — public subscribe + admin list."""
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, HTTPException, Depends, Request, BackgroundTasks

from db import db, logger
from models import NewsletterSubscribe
from rate_limit import check_rate_limit
from security import require_admin
from email_service import send_email, render_newsletter_welcome

router = APIRouter()


@router.post("/newsletter/subscribe")
async def subscribe(payload: NewsletterSubscribe, request: Request, background_tasks: BackgroundTasks):
    # honeypot — silently drop bots
    if payload.website:
        logger.info("Newsletter honeypot triggered")
        return {"status": "ok", "subscribed": False}

    client_ip = request.headers.get("x-forwarded-for", request.client.host if request.client else "unknown").split(",")[0].strip()
    # allow up to 5 tries per IP per 10 min (mostly to catch typos, not to punish real users)
    check_rate_limit(f"news:{client_ip}")

    email = payload.email.lower()
    existing = await db.subscribers.find_one({"email": email})
    if existing:
        return {"status": "ok", "subscribed": True, "already_subscribed": True}

    doc = {
        "email": email,
        "source": payload.source or "footer",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "status": "active",
    }
    await db.subscribers.insert_one(doc)
    background_tasks.add_task(
        send_email, email,
        "You're enlisted — Lead Troopers Field Notes",
        render_newsletter_welcome(email), None,
    )
    return {"status": "ok", "subscribed": True, "already_subscribed": False}


# ---------- Admin ----------
@router.get("/admin/newsletter/subscribers")
async def admin_list_subscribers(email: str = Depends(require_admin)):
    docs = await db.subscribers.find({}, {"_id": 0}).sort("created_at", -1).to_list(5000)
    return docs


@router.delete("/admin/newsletter/subscribers/{sub_email}")
async def admin_delete_subscriber(sub_email: str, email: str = Depends(require_admin)):
    res = await db.subscribers.delete_one({"email": sub_email.lower()})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Subscriber not found")
    return {"deleted": True}
