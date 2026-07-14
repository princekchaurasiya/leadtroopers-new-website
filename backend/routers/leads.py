"""Leads — public POST + admin CRUD."""
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, Request, BackgroundTasks

from db import db, logger
from models import LeadCreate, Lead
from rate_limit import check_rate_limit
from security import require_admin
from email_service import send_email, render_lead_notify, render_lead_confirmation
from config import LEAD_NOTIFY_TO

router = APIRouter()


@router.post("/leads", response_model=Lead)
async def create_lead(payload: LeadCreate, request: Request, background_tasks: BackgroundTasks):
    # honeypot — silently drop bots but return a normal-looking response
    if payload.website:
        logger.info("Honeypot triggered")
        return Lead(
            name=payload.name, email=payload.email, phone=payload.phone,
            company=payload.company or "", budget=payload.budget or "",
            service=payload.service or "", message=payload.message or "",
            source="honeypot-dropped",
        )

    client_ip = request.headers.get("x-forwarded-for", request.client.host if request.client else "unknown").split(",")[0].strip()
    check_rate_limit(f"lead:{client_ip}")

    lead = Lead(**{k: v for k, v in payload.model_dump().items() if k != "website"})
    await db.leads.insert_one(lead.model_dump())
    # fire-and-forget emails so form submission stays snappy
    background_tasks.add_task(
        send_email, LEAD_NOTIFY_TO,
        f"New Lead: {lead.name} — {lead.company or 'Unknown'}",
        render_lead_notify(lead), lead.email,
    )
    background_tasks.add_task(
        send_email, lead.email,
        "Mission Received — Lead Troopers",
        render_lead_confirmation(lead), None,
    )
    return lead


# ---------- Admin ----------
@router.get("/admin/leads", response_model=List[Lead])
async def admin_list_leads(email: str = Depends(require_admin), q: Optional[str] = None):
    query: dict = {}
    if q:
        query = {"$or": [
            {"name": {"$regex": q, "$options": "i"}},
            {"email": {"$regex": q, "$options": "i"}},
            {"company": {"$regex": q, "$options": "i"}},
            {"phone": {"$regex": q, "$options": "i"}},
        ]}
    docs = await db.leads.find(query, {"_id": 0}).sort("created_at", -1).to_list(2000)
    return [Lead(**d) for d in docs]


@router.get("/admin/leads/stats")
async def admin_stats(email: str = Depends(require_admin)):
    total = await db.leads.count_documents({})
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
    today = await db.leads.count_documents({"created_at": {"$gte": today_start}})
    by_service_cursor = db.leads.aggregate([
        {"$group": {"_id": {"$ifNull": ["$service", "unspecified"]}, "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ])
    by_service = [{"service": d["_id"] or "unspecified", "count": d["count"]} async for d in by_service_cursor]
    return {"total_leads": total, "today_leads": today, "by_service": by_service}


@router.delete("/admin/leads/{lead_id}")
async def admin_delete_lead(lead_id: str, email: str = Depends(require_admin)):
    res = await db.leads.delete_one({"id": lead_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"deleted": True}
