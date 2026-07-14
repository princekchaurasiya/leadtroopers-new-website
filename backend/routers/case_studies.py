"""Case Studies — public read + admin CRUD."""
import uuid
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, HTTPException, Depends

from db import db
from models import CaseStudyPayload
from security import require_admin

router = APIRouter()


# ---------- Public ----------
@router.get("/case-studies")
async def list_case_studies(industry: Optional[str] = None):
    query: dict = {}
    if industry and industry != "All":
        query["industry"] = industry
    docs = await db.case_studies.find(query, {"_id": 0}).sort("order", 1).to_list(500)
    return docs


@router.get("/case-studies/{slug}")
async def get_case_study(slug: str):
    doc = await db.case_studies.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Case study not found")
    return doc


# ---------- Admin ----------
@router.get("/admin/case-studies")
async def admin_list_case_studies(email: str = Depends(require_admin)):
    docs = await db.case_studies.find({}, {"_id": 0}).sort("order", 1).to_list(500)
    return docs


@router.post("/admin/case-studies")
async def admin_create_case_study(payload: CaseStudyPayload, email: str = Depends(require_admin)):
    if await db.case_studies.find_one({"slug": payload.slug}):
        raise HTTPException(status_code=409, detail="A case study with this slug already exists")
    doc = payload.model_dump()
    now = datetime.now(timezone.utc).isoformat()
    doc["id"] = str(uuid.uuid4())
    doc["order"] = int(datetime.now(timezone.utc).timestamp())
    doc["created_at"] = now
    doc["updated_at"] = now
    await db.case_studies.insert_one(doc)
    doc.pop("_id", None)
    return doc


@router.put("/admin/case-studies/{slug}")
async def admin_update_case_study(slug: str, payload: CaseStudyPayload, email: str = Depends(require_admin)):
    existing = await db.case_studies.find_one({"slug": slug})
    if not existing:
        raise HTTPException(status_code=404, detail="Case study not found")
    doc = payload.model_dump()
    doc["updated_at"] = datetime.now(timezone.utc).isoformat()
    doc["id"] = existing.get("id") or str(uuid.uuid4())
    doc["order"] = existing.get("order", 0)
    doc["created_at"] = existing.get("created_at", doc["updated_at"])
    await db.case_studies.replace_one({"slug": slug}, doc)
    doc.pop("_id", None)
    return doc


@router.delete("/admin/case-studies/{slug}")
async def admin_delete_case_study(slug: str, email: str = Depends(require_admin)):
    res = await db.case_studies.delete_one({"slug": slug})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Case study not found")
    return {"deleted": True}
