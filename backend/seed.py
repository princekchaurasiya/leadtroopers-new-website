"""Startup seeding — admin user, blog posts, case studies. Idempotent."""
import json
import uuid
from datetime import datetime, timezone

from config import ROOT_DIR, ADMIN_EMAIL, ADMIN_PASSWORD
from db import db, logger
from models import BlogPost
from security import hash_password, verify_password
from utils import slugify, estimate_reading_time


async def seed_admin():
    existing = await db.admins.find_one({"email": ADMIN_EMAIL.lower()})
    if not existing:
        await db.admins.insert_one({
            "email": ADMIN_EMAIL.lower(),
            "password_hash": hash_password(ADMIN_PASSWORD),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info(f"Seeded admin: {ADMIN_EMAIL}")
    elif not verify_password(ADMIN_PASSWORD, existing.get("password_hash", "")):
        await db.admins.update_one(
            {"email": ADMIN_EMAIL.lower()},
            {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}},
        )
        logger.info("Admin password refreshed from env")


async def seed_blog():
    try:
        from blog_seed import SEED_POSTS  # type: ignore
    except Exception as e:
        logger.error(f"Blog seed import failed: {e}")
        return
    for p in SEED_POSTS:
        slug = slugify(p["title"])
        if await db.blog_posts.find_one({"slug": slug}):
            continue
        post = BlogPost(
            slug=slug,
            title=p["title"],
            excerpt=p.get("excerpt", ""),
            body_md=p["body_md"],
            category=p.get("category", "General"),
            tags=p.get("tags", []),
            author=p.get("author", "Lead Troopers"),
            cover_image=p.get("cover_image", ""),
            reading_time_min=estimate_reading_time(p["body_md"]),
        )
        await db.blog_posts.insert_one(post.model_dump())
    logger.info(f"Blog seed complete. Total posts: {await db.blog_posts.count_documents({})}")


async def seed_case_studies():
    try:
        seed_path = ROOT_DIR / "case_studies_seed.json"
        if not seed_path.exists():
            return
        with open(seed_path, "r") as f:
            seed_cases = json.load(f)
        for i, cs in enumerate(seed_cases):
            if not cs.get("slug"):
                continue
            if await db.case_studies.find_one({"slug": cs["slug"]}):
                continue
            doc = dict(cs)
            now = datetime.now(timezone.utc).isoformat()
            doc["id"] = str(uuid.uuid4())
            doc["order"] = i
            doc["created_at"] = now
            doc["updated_at"] = now
            await db.case_studies.insert_one(doc)
        logger.info(f"Case study seed complete. Total: {await db.case_studies.count_documents({})}")
    except Exception as e:
        logger.error(f"Case study seed failed: {e}")


async def run_all():
    await seed_admin()
    await seed_blog()
    await seed_case_studies()
