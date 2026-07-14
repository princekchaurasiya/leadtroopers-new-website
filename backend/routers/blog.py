"""Blog — public read + admin CRUD."""
import uuid
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, HTTPException, Depends

from db import db
from models import BlogPost, BlogPostCreate
from security import require_admin
from utils import slugify, estimate_reading_time

router = APIRouter()


# ---------- Public ----------
@router.get("/blog/posts")
async def list_blog_posts(q: Optional[str] = None, category: Optional[str] = None, tag: Optional[str] = None, limit: int = 50):
    query: dict = {"published": True}
    if q:
        query["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"excerpt": {"$regex": q, "$options": "i"}},
            {"body_md": {"$regex": q, "$options": "i"}},
        ]
    if category:
        query["category"] = category
    if tag:
        query["tags"] = tag
    docs = await db.blog_posts.find(query, {"_id": 0, "body_md": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    return docs


@router.get("/blog/categories")
async def blog_categories():
    cats = await db.blog_posts.distinct("category", {"published": True})
    return sorted(cats)


@router.get("/blog/posts/{slug}")
async def get_blog_post(slug: str):
    doc = await db.blog_posts.find_one({"slug": slug, "published": True}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Post not found")
    related = await db.blog_posts.find(
        {"published": True, "category": doc.get("category"), "slug": {"$ne": slug}},
        {"_id": 0, "body_md": 0}
    ).limit(3).to_list(3)
    return {"post": doc, "related": related}


# ---------- Admin ----------
@router.get("/admin/blog/posts")
async def admin_list_posts(email: str = Depends(require_admin)):
    docs = await db.blog_posts.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@router.post("/admin/blog/posts", response_model=BlogPost)
async def admin_create_post(payload: BlogPostCreate, email: str = Depends(require_admin)):
    slug = slugify(payload.title)
    if await db.blog_posts.find_one({"slug": slug}):
        slug = f"{slug}-{uuid.uuid4().hex[:6]}"
    post = BlogPost(**payload.model_dump(), slug=slug, reading_time_min=estimate_reading_time(payload.body_md))
    await db.blog_posts.insert_one(post.model_dump())
    return post


@router.put("/admin/blog/posts/{post_id}", response_model=BlogPost)
async def admin_update_post(post_id: str, payload: BlogPostCreate, email: str = Depends(require_admin)):
    existing = await db.blog_posts.find_one({"id": post_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Post not found")
    updates = payload.model_dump()
    updates["reading_time_min"] = estimate_reading_time(payload.body_md)
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.blog_posts.update_one({"id": post_id}, {"$set": updates})
    doc = await db.blog_posts.find_one({"id": post_id}, {"_id": 0})
    return BlogPost(**doc)


@router.delete("/admin/blog/posts/{post_id}")
async def admin_delete_post(post_id: str, email: str = Depends(require_admin)):
    res = await db.blog_posts.delete_one({"id": post_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"deleted": True}
