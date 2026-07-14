from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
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
    message: Optional[str] = Field(default="", max_length=2000)
    source: Optional[str] = Field(default="contact-form", max_length=64)


class Lead(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    company: str = ""
    budget: str = ""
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


# ---------- Auth helpers ----------
def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def create_token(email: str) -> str:
    payload = {
        "sub": email,
        "iat": datetime.now(timezone.utc),
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXP_HOURS),
    }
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
            resp = await http.post(
                f"{EMAIL_BASE_URL}/api/v1/email/send",
                headers={"X-Email-Key": EMAIL_KEY},
                json=payload,
            )
        resp.raise_for_status()
        return resp.json().get("id")
    except httpx.HTTPStatusError as e:
        logger.error(f"Email send failed: {e.response.status_code} {e.response.text}")
        return None
    except Exception as e:
        logger.error(f"Email send error: {e}")
        return None


def render_lead_notify(lead: Lead) -> str:
    return f"""
    <table style="width:100%;max-width:600px;font-family:Arial,sans-serif;color:#1a1a2e;background:#f8f9fc;padding:24px;border-radius:8px">
      <tr><td>
        <h2 style="color:#0A1628;margin:0 0 8px 0">New Mission Brief</h2>
        <p style="color:#6B7280;margin:0 0 16px 0">A new lead just deployed via leadtroopers.com</p>
        <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden">
          <tr><td style="padding:12px;border-bottom:1px solid #eee"><b>Name</b></td><td style="padding:12px;border-bottom:1px solid #eee">{lead.name}</td></tr>
          <tr><td style="padding:12px;border-bottom:1px solid #eee"><b>Email</b></td><td style="padding:12px;border-bottom:1px solid #eee">{lead.email}</td></tr>
          <tr><td style="padding:12px;border-bottom:1px solid #eee"><b>Phone</b></td><td style="padding:12px;border-bottom:1px solid #eee">{lead.phone}</td></tr>
          <tr><td style="padding:12px;border-bottom:1px solid #eee"><b>Company</b></td><td style="padding:12px;border-bottom:1px solid #eee">{lead.company or '—'}</td></tr>
          <tr><td style="padding:12px;border-bottom:1px solid #eee"><b>Budget</b></td><td style="padding:12px;border-bottom:1px solid #eee">{lead.budget or '—'}</td></tr>
          <tr><td style="padding:12px;border-bottom:1px solid #eee"><b>Source</b></td><td style="padding:12px;border-bottom:1px solid #eee">{lead.source}</td></tr>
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
async def create_lead(payload: LeadCreate):
    lead = Lead(**payload.model_dump())
    await db.leads.insert_one(lead.model_dump())
    # fire-and-forget emails (awaited but errors swallowed inside)
    await send_email(LEAD_NOTIFY_TO, f"New Lead: {lead.name} — {lead.company or 'Unknown'}", render_lead_notify(lead), reply_to=lead.email)
    await send_email(lead.email, "Mission Received — Lead Troopers", render_lead_confirmation(lead))
    return lead


# ---------- Admin routes ----------
@api_router.post("/admin/login", response_model=TokenResponse)
async def admin_login(payload: AdminLogin):
    user = await db.admins.find_one({"email": payload.email.lower()}, {"_id": 0})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token(payload.email.lower())
    return TokenResponse(access_token=token, email=payload.email.lower())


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
    return {"total_leads": total, "today_leads": today}


@api_router.delete("/admin/leads/{lead_id}")
async def admin_delete_lead(lead_id: str, email: str = Depends(require_admin)):
    res = await db.leads.delete_one({"id": lead_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"deleted": True}


# ---------- Startup: seed admin ----------
@app.on_event("startup")
async def seed_admin():
    existing = await db.admins.find_one({"email": ADMIN_EMAIL.lower()})
    if existing:
        # ensure password matches configured one (idempotent update)
        if not verify_password(ADMIN_PASSWORD, existing.get("password_hash", "")):
            await db.admins.update_one(
                {"email": ADMIN_EMAIL.lower()},
                {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}}
            )
            logger.info("Admin password refreshed from env")
        return
    await db.admins.insert_one({
        "email": ADMIN_EMAIL.lower(),
        "password_hash": hash_password(ADMIN_PASSWORD),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    logger.info(f"Seeded admin: {ADMIN_EMAIL}")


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
