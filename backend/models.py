"""Shared Pydantic models."""
import uuid
from datetime import datetime, timezone
from typing import List, Optional
from pydantic import BaseModel, Field, EmailStr, ConfigDict


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


# ---------- Leads ----------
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
    created_at: str = Field(default_factory=_now_iso)
    status: str = "new"


# ---------- Admin auth ----------
class AdminLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    email: str


# ---------- Blog ----------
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
    created_at: str = Field(default_factory=_now_iso)
    updated_at: str = Field(default_factory=_now_iso)


# ---------- Case Studies ----------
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


# ---------- Newsletter ----------
class NewsletterSubscribe(BaseModel):
    email: EmailStr
    source: Optional[str] = Field(default="footer", max_length=64)
    website: Optional[str] = Field(default="", max_length=200)  # honeypot
