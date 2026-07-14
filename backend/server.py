from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, BackgroundTasks
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import re
import logging
import uuid
import time
import httpx
import bcrypt
import jwt as pyjwt
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone, timedelta


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Email / Auth constants
EMAIL_BASE_URL = "https://integrations.emergentagent.com"
EMAIL_KEY = os.environ.get("EMERGENT_EMAIL_KEY", "")
EMAIL_FROM_NAME = os.environ.get("EMAIL_FROM_NAME", "Lead Troopers")
LEAD_NOTIFY_TO = os.environ.get("LEAD_NOTIFY_TO", "hello@leadtroopers.com")
JWT_SECRET = os.environ.get("JWT_SECRET", "change-me")
JWT_ALGO = "HS256"
JWT_EXP_HOURS = 24
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@leadtroopers.com")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "LeadTroopers@2026")

# Rate limit (in-memory sliding window)
RATE_LIMIT_MAX = 5
RATE_LIMIT_WINDOW_S = 60 * 10  # 10 minutes
_rate_buckets: dict[str, list[float]] = {}

app = FastAPI(title="Lead Troopers API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ---------- Models ----------
class LeadCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    phone: str = Field(min_length=6, max_length=32)
    company: Optional[str] = Field(default="", max_length=120)
    budget: Optional[str] = Field(default="", max_length=64)
    service: Optional[str] = Field(default="", max_length=64)
    message: Optional[str] = Field(default="", max_length=2000)
    source: Optional[str] = Field(default="contact-form", max_length=64)
    website: Optional[str] = Field(default="", max_length=200)  # honeypot


class Lead(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    company: str = ""
    budget: str = ""
    service: str = ""
    message: str = ""
    source: str = "contact-form"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    status: str = "new"


class AdminLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    email: str


class BlogPostCreate(BaseModel):
    title: str
    excerpt: str = ""
    body_md: str
    category: str = "General"
    tags: List[str] = []
    author: str = "Lead Troopers"
    cover_image: str = ""
    published: bool = True


class BlogPost(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    title: str
    excerpt: str = ""
    body_md: str
    category: str = "General"
    tags: List[str] = []
    author: str = "Lead Troopers"
    cover_image: str = ""
    published: bool = True
    reading_time_min: int = 5
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class CaseStudyPayload(BaseModel):
    """Nested-structure friendly — everything except slug/client/industry is a flexible dict/list."""
    model_config = ConfigDict(extra="allow")
    slug: str = Field(min_length=1, max_length=120)
    client: str = Field(min_length=1, max_length=200)
    industry: str = Field(min_length=1, max_length=80)
    hero_image: str = ""
    headline: str = ""
    kpis: List[dict] = []
    challenge: str = ""
    strategy: List[list] = []
    results: str = ""
    testimonial: Optional[dict] = None
    contact: Optional[dict] = None
    tests: Optional[List[dict]] = None
    extra_reviews: Optional[List[dict]] = None


# ---------- Helpers ----------
def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9\s-]", "", text).strip().lower()
    s = re.sub(r"[\s_-]+", "-", s)
    return s[:80] or uuid.uuid4().hex[:12]


def estimate_reading_time(md: str) -> int:
    words = len(re.findall(r"\w+", md or ""))
    return max(1, round(words / 220))


def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def create_token(email: str) -> str:
    payload = {"sub": email, "iat": datetime.now(timezone.utc), "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXP_HOURS)}
    return pyjwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


async def require_admin(creds: HTTPAuthorizationCredentials = Depends(security)) -> str:
    if creds is None:
        raise HTTPException(status_code=401, detail="Missing credentials")
    try:
        payload = pyjwt.decode(creds.credentials, JWT_SECRET, algorithms=[JWT_ALGO])
        email = payload.get("sub")
        if not email:
            raise HTTPException(status_code=401, detail="Invalid token")
        return email
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except pyjwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


def check_rate_limit(key: str) -> None:
    now = time.time()
    bucket = _rate_buckets.setdefault(key, [])
    bucket[:] = [t for t in bucket if now - t < RATE_LIMIT_WINDOW_S]
    if len(bucket) >= RATE_LIMIT_MAX:
        raise HTTPException(status_code=429, detail="Too many submissions. Please try again later.")
    bucket.append(now)


# ---------- Email ----------
async def send_email(to: str, subject: str, html: str, reply_to: Optional[str] = None) -> Optional[str]:
    if not EMAIL_KEY:
        logger.warning("EMERGENT_EMAIL_KEY not set; skipping email send")
        return None
    payload = {"to": [to], "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if reply_to:
        payload["contact_email"] = reply_to
    try:
        async with httpx.AsyncClient(timeout=30) as http:
            resp = await http.post(f"{EMAIL_BASE_URL}/api/v1/email/send", headers={"X-Email-Key": EMAIL_KEY}, json=payload)
        resp.raise_for_status()
        return resp.json().get("id")
    except httpx.HTTPStatusError as e:
        logger.error(f"Email send failed: {e.response.status_code} {e.response.text}")
        return None
    except Exception as e:
        logger.error(f"Email send error: {e}")
        return None


def render_lead_notify(lead: Lead) -> str:
    rows = [("Name", lead.name), ("Email", lead.email), ("Phone", lead.phone), ("Company", lead.company or "—"), ("Service", lead.service or "—"), ("Budget", lead.budget or "—"), ("Source", lead.source)]
    row_html = "".join(f'<tr><td style="padding:12px;border-bottom:1px solid #eee"><b>{k}</b></td><td style="padding:12px;border-bottom:1px solid #eee">{v}</td></tr>' for k, v in rows)
    return f"""
    <table style="width:100%;max-width:600px;font-family:Arial,sans-serif;color:#1a1a2e;background:#f8f9fc;padding:24px;border-radius:8px">
      <tr><td>
        <h2 style="color:#0A1628;margin:0 0 8px 0">New Mission Brief</h2>
        <p style="color:#6B7280;margin:0 0 16px 0">A new lead just deployed via leadtroopers.com</p>
        <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden">{row_html}
          <tr><td style="padding:12px" colspan="2"><b>Message</b><br/><span style="color:#374151">{lead.message or '—'}</span></td></tr>
        </table>
        <p style="color:#6B7280;font-size:12px;margin-top:16px">Lead ID: {lead.id}</p>
      </td></tr>
    </table>
    """


def render_lead_confirmation(lead: Lead) -> str:
    return f"""
    <table style="width:100%;max-width:600px;font-family:Arial,sans-serif;color:#1a1a2e;background:#0A1628;padding:32px;border-radius:8px">
      <tr><td>
        <h1 style="color:#F5A623;margin:0 0 12px 0;font-size:24px">Mission Received.</h1>
        <p style="color:#F8F9FC;margin:0 0 12px 0">Hi {lead.name},</p>
        <p style="color:#9CA3AF;margin:0 0 16px 0;line-height:1.6">
          Thanks for reaching out to Lead Troopers. Your brief is on our command deck. A senior strategist will contact you within 24 hours to discuss your campaign.
        </p>
        <p style="color:#9CA3AF;margin:0 0 8px 0">In the meantime, you can reach us directly:</p>
        <p style="color:#F8F9FC;margin:0">📞 +91 9594260575</p>
        <p style="color:#F8F9FC;margin:0">✉️ hello@leadtroopers.com</p>
        <p style="color:#6B7280;margin-top:24px;font-size:12px">— The Lead Troopers Command Team</p>
      </td></tr>
    </table>
    """


# ---------- Public routes ----------
@api_router.get("/")
async def root():
    return {"service": "Lead Troopers API", "status": "operational"}


@api_router.get("/health")
async def health():
    return {"status": "ok", "time": datetime.now(timezone.utc).isoformat()}


@api_router.post("/leads", response_model=Lead)
async def create_lead(payload: LeadCreate, request: Request, background_tasks: BackgroundTasks):
    # honeypot — silently drop bots but return a normal-looking response
    if payload.website:
        logger.info("Honeypot triggered")
        return Lead(name=payload.name, email=payload.email, phone=payload.phone, company=payload.company or "", budget=payload.budget or "", service=payload.service or "", message=payload.message or "", source="honeypot-dropped")

    client_ip = request.headers.get("x-forwarded-for", request.client.host if request.client else "unknown").split(",")[0].strip()
    check_rate_limit(f"lead:{client_ip}")

    lead = Lead(**{k: v for k, v in payload.model_dump().items() if k != "website"})
    await db.leads.insert_one(lead.model_dump())
    # fire-and-forget emails so form submission stays snappy
    background_tasks.add_task(send_email, LEAD_NOTIFY_TO, f"New Lead: {lead.name} — {lead.company or 'Unknown'}", render_lead_notify(lead), lead.email)
    background_tasks.add_task(send_email, lead.email, "Mission Received — Lead Troopers", render_lead_confirmation(lead), None)
    return lead


# ---------- Public blog ----------
@api_router.get("/blog/posts")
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


@api_router.get("/blog/categories")
async def blog_categories():
    cats = await db.blog_posts.distinct("category", {"published": True})
    return sorted(cats)


@api_router.get("/blog/posts/{slug}")
async def get_blog_post(slug: str):
    doc = await db.blog_posts.find_one({"slug": slug, "published": True}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Post not found")
    related = await db.blog_posts.find(
        {"published": True, "category": doc.get("category"), "slug": {"$ne": slug}},
        {"_id": 0, "body_md": 0}
    ).limit(3).to_list(3)
    return {"post": doc, "related": related}


# ---------- Admin routes ----------
@api_router.post("/admin/login", response_model=TokenResponse)
async def admin_login(payload: AdminLogin):
    user = await db.admins.find_one({"email": payload.email.lower()}, {"_id": 0})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return TokenResponse(access_token=create_token(payload.email.lower()), email=payload.email.lower())


@api_router.get("/admin/me")
async def admin_me(email: str = Depends(require_admin)):
    return {"email": email}


@api_router.get("/admin/leads", response_model=List[Lead])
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


@api_router.get("/admin/leads/stats")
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


@api_router.delete("/admin/leads/{lead_id}")
async def admin_delete_lead(lead_id: str, email: str = Depends(require_admin)):
    res = await db.leads.delete_one({"id": lead_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"deleted": True}


# Admin blog CRUD
@api_router.get("/admin/blog/posts")
async def admin_list_posts(email: str = Depends(require_admin)):
    docs = await db.blog_posts.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@api_router.post("/admin/blog/posts", response_model=BlogPost)
async def admin_create_post(payload: BlogPostCreate, email: str = Depends(require_admin)):
    slug = slugify(payload.title)
    # ensure unique
    if await db.blog_posts.find_one({"slug": slug}):
        slug = f"{slug}-{uuid.uuid4().hex[:6]}"
    post = BlogPost(**payload.model_dump(), slug=slug, reading_time_min=estimate_reading_time(payload.body_md))
    await db.blog_posts.insert_one(post.model_dump())
    return post


@api_router.put("/admin/blog/posts/{post_id}", response_model=BlogPost)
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


@api_router.delete("/admin/blog/posts/{post_id}")
async def admin_delete_post(post_id: str, email: str = Depends(require_admin)):
    res = await db.blog_posts.delete_one({"id": post_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"deleted": True}


# ---------- Public case studies ----------
@api_router.get("/case-studies")
async def list_case_studies(industry: Optional[str] = None):
    query: dict = {}
    if industry and industry != "All":
        query["industry"] = industry
    docs = await db.case_studies.find(query, {"_id": 0}).sort("order", 1).to_list(500)
    return docs


@api_router.get("/case-studies/{slug}")
async def get_case_study(slug: str):
    doc = await db.case_studies.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Case study not found")
    return doc


# ---------- Admin case studies ----------
@api_router.get("/admin/case-studies")
async def admin_list_case_studies(email: str = Depends(require_admin)):
    docs = await db.case_studies.find({}, {"_id": 0}).sort("order", 1).to_list(500)
    return docs


@api_router.post("/admin/case-studies")
async def admin_create_case_study(payload: CaseStudyPayload, email: str = Depends(require_admin)):
    if await db.case_studies.find_one({"slug": payload.slug}):
        raise HTTPException(status_code=409, detail="A case study with this slug already exists")
    doc = payload.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["order"] = int(datetime.now(timezone.utc).timestamp())
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    doc["updated_at"] = doc["created_at"]
    await db.case_studies.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api_router.put("/admin/case-studies/{slug}")
async def admin_update_case_study(slug: str, payload: CaseStudyPayload, email: str = Depends(require_admin)):
    existing = await db.case_studies.find_one({"slug": slug})
    if not existing:
        raise HTTPException(status_code=404, detail="Case study not found")
    doc = payload.model_dump()
    doc["updated_at"] = datetime.now(timezone.utc).isoformat()
    # keep existing id + created_at + order
    doc["id"] = existing.get("id") or str(uuid.uuid4())
    doc["order"] = existing.get("order", 0)
    doc["created_at"] = existing.get("created_at", doc["updated_at"])
    await db.case_studies.replace_one({"slug": slug}, doc)
    doc.pop("_id", None)
    return doc


@api_router.delete("/admin/case-studies/{slug}")
async def admin_delete_case_study(slug: str, email: str = Depends(require_admin)):
    res = await db.case_studies.delete_one({"slug": slug})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Case study not found")
    return {"deleted": True}


# ---------- Startup: seed admin & blog ----------
@app.on_event("startup")
async def seed():
    # admin
    existing = await db.admins.find_one({"email": ADMIN_EMAIL.lower()})
    if not existing:
        await db.admins.insert_one({"email": ADMIN_EMAIL.lower(), "password_hash": hash_password(ADMIN_PASSWORD), "created_at": datetime.now(timezone.utc).isoformat()})
        logger.info(f"Seeded admin: {ADMIN_EMAIL}")
    elif not verify_password(ADMIN_PASSWORD, existing.get("password_hash", "")):
        await db.admins.update_one({"email": ADMIN_EMAIL.lower()}, {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}})
        logger.info("Admin password refreshed from env")

    # blog
    try:
        from blog_seed import SEED_POSTS  # type: ignore
    except Exception as e:
        logger.error(f"Blog seed import failed: {e}")
        SEED_POSTS = []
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

    # case studies (seed from JSON file — only for missing slugs)
    try:
        seed_path = ROOT_DIR / "case_studies_seed.json"
        if seed_path.exists():
            import json as _json
            with open(seed_path, "r") as f:
                seed_cases = _json.load(f)
            for i, cs in enumerate(seed_cases):
                if not cs.get("slug"):
                    continue
                if await db.case_studies.find_one({"slug": cs["slug"]}):
                    continue
                doc = dict(cs)
                doc["id"] = str(uuid.uuid4())
                doc["order"] = i
                doc["created_at"] = datetime.now(timezone.utc).isoformat()
                doc["updated_at"] = doc["created_at"]
                await db.case_studies.insert_one(doc)
        logger.info(f"Case study seed complete. Total: {await db.case_studies.count_documents({})}")
    except Exception as e:
        logger.error(f"Case study seed failed: {e}")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)
