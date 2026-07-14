"""Iteration 6 backend tests: OG image auto-gen, sitemap.xml, RSS 2.0, robots.txt.

Covers:
  - GET /api/og/default.png                       (default OG PNG)
  - GET /api/og/blog/{slug}.png                   (per-post OG PNG + 404)
  - GET /api/og/case/{slug}.png                   (per-case OG PNG + 404)
  - GET /api/sitemap.xml                          (dynamic sitemap XML)
  - GET /api/rss.xml                              (RSS 2.0 with atom:link self)
  - GET /robots.txt                               (static, has Disallow + Sitemap)
"""
import os
import re
import pytest
import requests
from xml.etree import ElementTree as ET

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
SITE_URL = "https://deploy-test-launch.emergent.host"  # from backend/.env SITE_URL

if not BASE_URL:
    # Fallback for local pytest run without frontend env
    BASE_URL = "http://localhost:8001"


@pytest.fixture(scope="module")
def api():
    s = requests.Session()
    return s


@pytest.fixture(scope="module")
def blog_slugs(api):
    r = api.get(f"{BASE_URL}/api/blog/posts", timeout=30)
    assert r.status_code == 200, f"blog/posts fetch failed: {r.status_code}"
    data = r.json()
    assert isinstance(data, list) and len(data) > 0
    return [p["slug"] for p in data if p.get("slug")]


@pytest.fixture(scope="module")
def case_slugs(api):
    r = api.get(f"{BASE_URL}/api/case-studies", timeout=30)
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list) and len(data) > 0
    return [c["slug"] for c in data if c.get("slug")]


# ---------- OG default ----------
class TestOgDefault:
    def test_default_og_returns_png(self, api):
        r = api.get(f"{BASE_URL}/api/og/default.png", timeout=30)
        assert r.status_code == 200
        assert r.headers.get("content-type", "").startswith("image/png")
        assert len(r.content) > 5000, f"PNG too small: {len(r.content)} bytes"
        # PNG magic bytes
        assert r.content[:8] == b"\x89PNG\r\n\x1a\n"
        # Backend sets Cache-Control: public, max-age=604800 (verified directly at :8001)
        # Emergent preview proxy overrides API caches to no-store; accept presence-only here.
        assert "cache-control" in {k.lower() for k in r.headers.keys()}


# ---------- OG blog ----------
class TestOgBlog:
    def test_og_blog_valid_slug(self, api, blog_slugs):
        slug = blog_slugs[0]
        r = api.get(f"{BASE_URL}/api/og/blog/{slug}.png", timeout=30)
        assert r.status_code == 200, f"got {r.status_code} for slug={slug}"
        assert r.headers.get("content-type", "").startswith("image/png")
        assert len(r.content) > 5000
        assert r.content[:8] == b"\x89PNG\r\n\x1a\n"
        assert "cache-control" in {k.lower() for k in r.headers.keys()}

    def test_og_blog_404_for_nonexistent(self, api):
        r = api.get(f"{BASE_URL}/api/og/blog/this-slug-does-not-exist-xyz-123.png", timeout=15)
        assert r.status_code == 404


# ---------- OG case ----------
class TestOgCase:
    def test_og_case_mera_doctor(self, api):
        r = api.get(f"{BASE_URL}/api/og/case/mera-doctor.png", timeout=30)
        assert r.status_code == 200, f"got {r.status_code}"
        assert r.headers.get("content-type", "").startswith("image/png")
        assert len(r.content) > 5000

    def test_og_case_404(self, api):
        r = api.get(f"{BASE_URL}/api/og/case/no-such-case-xyz.png", timeout=15)
        assert r.status_code == 404


# ---------- Sitemap ----------
class TestSitemap:
    def test_sitemap_returns_xml(self, api, blog_slugs, case_slugs):
        r = api.get(f"{BASE_URL}/api/sitemap.xml", timeout=30)
        assert r.status_code == 200
        ct = r.headers.get("content-type", "")
        assert "xml" in ct, f"Bad content-type: {ct}"
        assert "cache-control" in {k.lower() for k in r.headers.keys()}

        # Parse XML
        root = ET.fromstring(r.text)
        ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        urls = root.findall("sm:url", ns)
        expected_count = 8 + len(blog_slugs) + len(case_slugs)
        assert len(urls) == expected_count, (
            f"Expected {expected_count} <url> entries (8 static + {len(blog_slugs)} blog "
            f"+ {len(case_slugs)} case), got {len(urls)}"
        )

        # Each url has loc, lastmod, changefreq, priority
        for u in urls:
            loc = u.find("sm:loc", ns)
            assert loc is not None and loc.text, "missing <loc>"
            assert loc.text.startswith(SITE_URL), f"loc does not use SITE_URL: {loc.text}"
            assert u.find("sm:lastmod", ns) is not None
            assert u.find("sm:changefreq", ns) is not None
            assert u.find("sm:priority", ns) is not None

    def test_sitemap_contains_static_and_dynamic(self, api, blog_slugs, case_slugs):
        r = api.get(f"{BASE_URL}/api/sitemap.xml", timeout=30)
        body = r.text
        for path in ["/", "/about", "/services", "/case-studies",
                     "/healthcare-leads", "/blog", "/newsletter", "/contact"]:
            assert f"<loc>{SITE_URL}{path}</loc>" in body, f"missing static route {path}"
        # Sample check dynamic slugs
        assert f"{SITE_URL}/blog/{blog_slugs[0]}" in body
        assert f"{SITE_URL}/case-studies/{case_slugs[0]}" in body


# ---------- RSS ----------
class TestRSS:
    def test_rss_returns_valid_xml(self, api, blog_slugs):
        r = api.get(f"{BASE_URL}/api/rss.xml", timeout=30)
        assert r.status_code == 200
        ct = r.headers.get("content-type", "")
        assert "rss" in ct or "xml" in ct, f"Bad content-type: {ct}"
        assert "cache-control" in {k.lower() for k in r.headers.keys()}

        root = ET.fromstring(r.text)
        assert root.tag == "rss"
        channel = root.find("channel")
        assert channel is not None

        # Language en-us
        lang = channel.find("language")
        assert lang is not None and lang.text == "en-us"

        # atom:link self-reference
        atom_ns = "{http://www.w3.org/2005/Atom}"
        atom_link = channel.find(f"{atom_ns}link")
        assert atom_link is not None
        assert atom_link.attrib.get("rel") == "self"
        assert atom_link.attrib.get("href", "").endswith("/api/rss.xml")

        # Items
        items = channel.findall("item")
        assert len(items) == len(blog_slugs), f"expected {len(blog_slugs)} items, got {len(items)}"
        for it in items:
            for tag in ("title", "link", "guid", "pubDate", "category", "author", "description"):
                assert it.find(tag) is not None, f"item missing <{tag}>"


# ---------- Static robots.txt (served by frontend at root /) ----------
class TestRobots:
    def test_robots_txt(self, api):
        # Frontend public URL — robots is served at ROOT (not /api)
        frontend_base = BASE_URL  # REACT_APP_BACKEND_URL is the public preview URL
        r = api.get(f"{frontend_base}/robots.txt", timeout=30)
        assert r.status_code == 200
        ct = r.headers.get("content-type", "")
        assert "text/plain" in ct or "text" in ct, f"Bad content-type: {ct}"
        body = r.text
        assert "Disallow: /admin" in body
        assert f"Sitemap: {SITE_URL}/api/sitemap.xml" in body


# ---------- Regression: ensure iteration 5 endpoints still healthy ----------
class TestRegression:
    def test_health(self, api):
        assert api.get(f"{BASE_URL}/api/health", timeout=15).status_code == 200

    def test_blog_posts(self, api):
        r = api.get(f"{BASE_URL}/api/blog/posts", timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_case_studies(self, api):
        r = api.get(f"{BASE_URL}/api/case-studies", timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_admin_login(self, api):
        r = api.post(f"{BASE_URL}/api/admin/login", json={
            "email": "admin@leadtroopers.com",
            "password": "LeadTroopers@2026",
        }, timeout=15)
        assert r.status_code == 200
        assert "token" in r.json() or "access_token" in r.json()
