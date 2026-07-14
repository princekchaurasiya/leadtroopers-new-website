"""SEO endpoints: OG image auto-generation, sitemap.xml, rss.xml.

These live under /api/ because the k8s ingress routes /api/* → backend.
The static robots.txt (served by frontend at /robots.txt) points here.
"""
import os
import io
import html
from datetime import datetime, timezone
from email.utils import format_datetime
from fastapi import APIRouter, HTTPException, Response
from PIL import Image, ImageDraw, ImageFont

from db import db

router = APIRouter()

SITE_URL = os.environ.get("SITE_URL", "https://leadtroopers.com").rstrip("/")

# Static route slugs → sitemap frequency & priority
STATIC_ROUTES = [
    ("/", 1.0, "weekly"),
    ("/about", 0.7, "monthly"),
    ("/services", 0.8, "monthly"),
    ("/case-studies", 0.9, "weekly"),
    ("/healthcare-leads", 0.8, "monthly"),
    ("/blog", 0.9, "weekly"),
    ("/newsletter", 0.6, "monthly"),
    ("/contact", 0.7, "monthly"),
]

# ---------- Fonts ----------
def _find_font(names: list[str], size: int) -> ImageFont.FreeTypeFont:
    for candidate in names:
        try:
            return ImageFont.truetype(candidate, size=size)
        except Exception:
            continue
    return ImageFont.load_default()


def _load_fonts():
    heavy = _find_font([
        "/usr/share/fonts/truetype/dejavu/DejaVu-Sans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ], 72)
    body = _find_font([
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ], 28)
    accent = _find_font([
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ], 26)
    return heavy, body, accent


def _wrap_lines(text: str, font: ImageFont.FreeTypeFont, max_width: int, draw: ImageDraw.ImageDraw) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for w in words:
        candidate = f"{current} {w}".strip()
        if draw.textlength(candidate, font=font) <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = w
    if current:
        lines.append(current)
    return lines[:4]  # cap at 4 lines


def _render_og(title: str, category: str, author: str = "Lead Troopers") -> bytes:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), (10, 22, 40))  # #0A1628
    draw = ImageDraw.Draw(img)

    # Amber accent bar (left)
    draw.rectangle([(0, 0), (14, H)], fill=(245, 166, 35))  # #F5A623

    # Faint radial dots pattern (top-right corner)
    for y in range(40, 200, 30):
        for x in range(950, 1180, 30):
            draw.ellipse([(x, y), (x + 3, y + 3)], fill=(245, 166, 35, 160))

    heavy, body, accent = _load_fonts()

    # Kicker: brand + category
    kicker = f"LEAD TROOPERS  ·  {category.upper()}"
    draw.text((60, 60), kicker, font=body, fill=(245, 166, 35))

    # Title (wrapped)
    lines = _wrap_lines(title, heavy, max_width=1000, draw=draw)
    y = 150
    for line in lines:
        draw.text((60, y), line, font=heavy, fill=(255, 255, 255))
        y += 88

    # Divider
    draw.rectangle([(60, H - 130), (240, H - 126)], fill=(245, 166, 35))

    # Footer: author + domain
    draw.text((60, H - 100), f"By {author}", font=accent, fill=(220, 220, 220))
    draw.text((60, H - 60), "leadtroopers.com", font=body, fill=(150, 165, 180))

    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


# ---------- OG image ----------
@router.get("/og/default.png")
async def og_default():
    png = _render_og(
        "A Lead Generation Command Center.",
        "Lead Troopers",
        "Precision-targeted B2B campaigns",
    )
    return Response(
        content=png, media_type="image/png",
        headers={"Cache-Control": "public, max-age=604800"},
    )


@router.get("/og/blog/{slug}.png")
async def og_blog(slug: str):
    doc = await db.blog_posts.find_one({"slug": slug, "published": True}, {"_id": 0, "title": 1, "category": 1, "author": 1})
    if not doc:
        raise HTTPException(status_code=404, detail="Post not found")
    png = _render_og(doc.get("title", ""), doc.get("category", "Field Notes"), doc.get("author", "Lead Troopers"))
    return Response(
        content=png, media_type="image/png",
        headers={"Cache-Control": "public, max-age=86400, stale-while-revalidate=604800"},
    )


@router.get("/og/case/{slug}.png")
async def og_case(slug: str):
    doc = await db.case_studies.find_one({"slug": slug}, {"_id": 0, "client": 1, "industry": 1, "headline": 1})
    if not doc:
        raise HTTPException(status_code=404, detail="Case study not found")
    title = f"{doc.get('client', '')}: {doc.get('headline', '')}".strip(": ")
    png = _render_og(title, f"Case Study · {doc.get('industry', '')}", "Lead Troopers")
    return Response(
        content=png, media_type="image/png",
        headers={"Cache-Control": "public, max-age=86400, stale-while-revalidate=604800"},
    )


# ---------- sitemap.xml ----------
@router.get("/sitemap.xml")
async def sitemap():
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    urls = []
    for path, priority, freq in STATIC_ROUTES:
        urls.append(f"""  <url>
    <loc>{SITE_URL}{path}</loc>
    <lastmod>{now}</lastmod>
    <changefreq>{freq}</changefreq>
    <priority>{priority}</priority>
  </url>""")
    async for p in db.blog_posts.find({"published": True}, {"slug": 1, "updated_at": 1}):
        last = (p.get("updated_at") or now)[:10]
        urls.append(f"""  <url>
    <loc>{SITE_URL}/blog/{p['slug']}</loc>
    <lastmod>{last}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>""")
    async for c in db.case_studies.find({}, {"slug": 1, "updated_at": 1}):
        last = (c.get("updated_at") or now)[:10]
        urls.append(f"""  <url>
    <loc>{SITE_URL}/case-studies/{c['slug']}</loc>
    <lastmod>{last}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>""")

    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
{chr(10).join(urls)}
</urlset>"""
    return Response(content=xml, media_type="application/xml", headers={"Cache-Control": "public, max-age=3600"})


# ---------- RSS 2.0 ----------
@router.get("/rss.xml")
async def rss():
    posts = await db.blog_posts.find(
        {"published": True}, {"_id": 0, "slug": 1, "title": 1, "excerpt": 1, "author": 1, "category": 1, "created_at": 1}
    ).sort("created_at", -1).limit(50).to_list(50)

    def _rfc822(iso: str) -> str:
        try:
            dt = datetime.fromisoformat(iso.replace("Z", "+00:00"))
            return format_datetime(dt)
        except Exception:
            return format_datetime(datetime.now(timezone.utc))

    items = []
    for p in posts:
        pub = _rfc822(p.get("created_at", ""))
        link = f"{SITE_URL}/blog/{p['slug']}"
        items.append(f"""    <item>
      <title>{html.escape(p.get('title',''))}</title>
      <link>{link}</link>
      <guid isPermaLink="true">{link}</guid>
      <pubDate>{pub}</pubDate>
      <category>{html.escape(p.get('category','General'))}</category>
      <author>hello@leadtroopers.com ({html.escape(p.get('author','Lead Troopers'))})</author>
      <description><![CDATA[{p.get('excerpt','')}]]></description>
    </item>""")

    build_date = format_datetime(datetime.now(timezone.utc))
    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Lead Troopers · Field Notes</title>
    <link>{SITE_URL}/blog</link>
    <atom:link href="{SITE_URL}/api/rss.xml" rel="self" type="application/rss+xml" />
    <description>Bi-weekly briefings on lead generation, SEO, paid media and revenue systems that convert.</description>
    <language>en-us</language>
    <lastBuildDate>{build_date}</lastBuildDate>
    <ttl>1440</ttl>
{chr(10).join(items)}
  </channel>
</rss>"""
    return Response(content=xml, media_type="application/rss+xml", headers={"Cache-Control": "public, max-age=1800"})
