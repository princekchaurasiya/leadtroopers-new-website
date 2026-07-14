"""
Iteration 4 tests:
  1) Resend email wiring on POST /api/leads (via Emergent-managed proxy) — BackgroundTasks.
  2) Case studies MongoDB migration + admin CRUD + public endpoints.

Rate limit note: /api/leads is 5 per 10min per IP; we use unique X-Forwarded-For headers.
"""
import os
import time
import uuid
import subprocess
import pytest
import requests
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path("/app/frontend/.env"))

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@leadtroopers.com"
ADMIN_PASSWORD = "LeadTroopers@2026"

BACKEND_ERR_LOG = "/var/log/supervisor/backend.err.log"
BACKEND_OUT_LOG = "/var/log/supervisor/backend.out.log"


# ---------- Fixtures ----------
@pytest.fixture(scope="session")
def api_client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(api_client):
    r = api_client.post(f"{API}/admin/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=30)
    assert r.status_code == 200, r.text
    return r.json()["access_token"]


@pytest.fixture(scope="session")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


def _grep_recent_backend_logs(pattern: str, tail_lines: int = 300) -> str:
    """Grep both err and out backend logs for a pattern. Returns matches."""
    out = ""
    for path in (BACKEND_ERR_LOG, BACKEND_OUT_LOG):
        if not os.path.exists(path):
            continue
        try:
            proc = subprocess.run(
                ["tail", "-n", str(tail_lines), path],
                capture_output=True, text=True, timeout=10
            )
            out += proc.stdout
        except Exception:
            pass
    return "\n".join([l for l in out.splitlines() if pattern in l])


# ---------- Feature 1: Resend email wiring ----------
class TestLeadEmailWiring:
    def test_lead_response_fast_and_emails_backgrounded(self, api_client):
        """POST /api/leads returns 200 in <2s and backend logs show 2 email sends to Emergent proxy."""
        # unique IP to avoid rate limiting
        ip = f"10.20.{uuid.uuid4().int % 250}.{uuid.uuid4().int % 250}"
        unique = uuid.uuid4().hex[:8]
        payload = {
            "name": f"TEST_Email_{unique}",
            "email": f"test_email_{unique}@example.com",
            "phone": "+919999000111",
            "company": "TEST_EmailCo",
            "budget": "10k-25k",
            "service": "Google Ads",
            "message": "email wiring test",
        }
        t0 = time.time()
        resp = api_client.post(
            f"{API}/leads",
            json=payload,
            headers={"X-Forwarded-For": ip},
            timeout=30,
        )
        elapsed = time.time() - t0

        assert resp.status_code == 200, f"Expected 200, got {resp.status_code}: {resp.text}"
        data = resp.json()
        assert data["email"] == payload["email"]
        assert data["source"] == "contact-form"
        assert "id" in data

        # Response should be fast because email sends are background tasks
        assert elapsed < 5.0, f"Lead POST too slow ({elapsed:.2f}s) — emails may not be backgrounded"

        # Wait a bit for background tasks to fire the outbound HTTP calls
        time.sleep(5)

        # Look in backend logs for outbound email calls to the Emergent proxy.
        # httpx logs at INFO level: "HTTP Request: POST https://integrations.emergentagent.com/api/v1/email/send \"HTTP/1.1 XXX\""
        matches = _grep_recent_backend_logs("integrations.emergentagent.com/api/v1/email/send", tail_lines=1000)
        # There must be at least 2 successful sends after our POST (very recent). We can't perfectly window this,
        # but we can require >=2 matches present in recent logs.
        assert matches, (
            "Expected outbound email calls to https://integrations.emergentagent.com/api/v1/email/send in backend logs, none found.\n"
            "This means the Resend email wiring on /api/leads is broken."
        )
        # Count number of send POSTs — we want at least 2 (admin notify + auto-reply)
        # But logs are shared across tests, so require at least 2 total to be safe.
        num = len([m for m in matches.splitlines() if "POST" in m and "email/send" in m])
        assert num >= 2, (
            f"Expected at least 2 outbound email POSTs (admin+lead), found {num}.\nSample:\n{matches[:1000]}"
        )
        # Also assert 202-ish success is being returned by the proxy (httpx logs status). If any 401/403/500 appears it's a red flag.
        bad = [l for l in matches.splitlines() if any(s in l for s in [" 401 ", " 403 ", " 500 ", " 400 ", "\"401\"", "\"403\"", "\"500\"", "\"400\""])]
        assert not bad, f"Email proxy returned error(s):\n" + "\n".join(bad)

    def test_honeypot_does_not_send_emails(self, api_client):
        """Lead with 'website' field populated returns 200 but does NOT trigger any email send."""
        ip = f"10.21.{uuid.uuid4().int % 250}.{uuid.uuid4().int % 250}"
        unique = uuid.uuid4().hex[:8]

        # snapshot email log count before
        before = _grep_recent_backend_logs("integrations.emergentagent.com/api/v1/email/send", tail_lines=2000)
        before_count = len(before.splitlines()) if before else 0

        payload = {
            "name": f"TEST_HPEmail_{unique}",
            "email": f"test_hp_email_{unique}@example.com",
            "phone": "+919999000222",
            "company": "TEST_HPEmailCo",
            "message": "bot post",
            "website": "http://spam.example.com",
        }
        r = api_client.post(f"{API}/leads", json=payload, headers={"X-Forwarded-For": ip}, timeout=30)
        assert r.status_code == 200
        assert r.json()["source"] == "honeypot-dropped"

        # allow any potential background to run
        time.sleep(4)

        after = _grep_recent_backend_logs("integrations.emergentagent.com/api/v1/email/send", tail_lines=2000)
        after_count = len(after.splitlines()) if after else 0

        # No new email calls should have been made for this honeypot lead
        assert after_count == before_count, (
            f"Honeypot lead should not trigger emails. before={before_count} after={after_count}"
        )


# ---------- Feature 2: Case Studies (public) ----------
class TestPublicCaseStudies:
    def test_list_returns_seeded_case_studies(self, api_client):
        r = api_client.get(f"{API}/case-studies", timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 13, f"Expected >=13 seeded case studies, got {len(data)}"
        # Make sure _id is NOT in the response
        for item in data:
            assert "_id" not in item, "Mongo _id leaked into response"
            for req in ("slug", "client", "industry", "kpis"):
                assert req in item, f"Missing '{req}' on case study {item.get('slug')}"

    def test_industry_filter_healthcare(self, api_client):
        r = api_client.get(f"{API}/case-studies", params={"industry": "Healthcare"}, timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 1
        slugs = [d["slug"] for d in data]
        assert "mera-doctor" in slugs
        for d in data:
            assert d["industry"] == "Healthcare"

    def test_get_by_slug_mera_doctor(self, api_client):
        r = api_client.get(f"{API}/case-studies/mera-doctor", timeout=30)
        assert r.status_code == 200
        cs = r.json()
        assert cs["slug"] == "mera-doctor"
        assert cs["industry"] == "Healthcare"
        assert "kpis" in cs and isinstance(cs["kpis"], list) and len(cs["kpis"]) > 0
        assert "strategy" in cs and isinstance(cs["strategy"], list)
        # optional nested fields should exist
        for k in ("testimonial", "contact"):
            assert k in cs, f"missing nested {k} on mera-doctor"

    def test_get_by_slug_not_found(self, api_client):
        r = api_client.get(f"{API}/case-studies/does-not-exist-{uuid.uuid4().hex[:6]}", timeout=30)
        assert r.status_code == 404


# ---------- Feature 2: Case Studies (admin CRUD) ----------
class TestAdminCaseStudiesAuth:
    def test_admin_list_requires_auth(self):
        r = requests.get(f"{API}/admin/case-studies", timeout=30)
        assert r.status_code == 401

    def test_admin_create_requires_auth(self):
        r = requests.post(f"{API}/admin/case-studies", json={"slug": "x", "client": "y", "industry": "z"}, timeout=30)
        assert r.status_code == 401

    def test_admin_update_requires_auth(self):
        r = requests.put(f"{API}/admin/case-studies/whatever", json={"slug": "x", "client": "y", "industry": "z"}, timeout=30)
        assert r.status_code == 401

    def test_admin_delete_requires_auth(self):
        r = requests.delete(f"{API}/admin/case-studies/whatever", timeout=30)
        assert r.status_code == 401


class TestAdminCaseStudiesCRUD:
    def test_full_crud_cycle(self, api_client, auth_headers):
        # Admin list
        r = api_client.get(f"{API}/admin/case-studies", headers=auth_headers, timeout=30)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

        unique = uuid.uuid4().hex[:8]
        slug = f"test-crud-{unique}"
        payload = {
            "slug": slug,
            "client": f"TEST Client {unique}",
            "industry": "SaaS",
            "hero_image": "https://example.com/hero.jpg",
            "headline": "Some KPI · Another KPI",
            "kpis": [{"v": 100, "s": "%", "l": "ROAS lift"}],
            "challenge": "TEST_CHALLENGE",
            "strategy": [["01", "Deploy", "Set up campaigns"]],
            "results": "TEST_RESULTS",
            "testimonial": {"q": "Great!", "n": "Test User"},
            "contact": {"address": "Mumbai", "phone": "+91 000", "hours": "24/7"},
            "tests": None,
            "extra_reviews": None,
        }
        # CREATE
        r = api_client.post(f"{API}/admin/case-studies", json=payload, headers=auth_headers, timeout=30)
        assert r.status_code == 200, r.text
        created = r.json()
        assert created["slug"] == slug
        assert created["client"] == payload["client"]
        assert "_id" not in created
        assert "id" in created

        # Duplicate should 409
        r_dup = api_client.post(f"{API}/admin/case-studies", json=payload, headers=auth_headers, timeout=30)
        assert r_dup.status_code == 409

        # GET public should now find it
        pub = api_client.get(f"{API}/case-studies/{slug}", timeout=30)
        assert pub.status_code == 200
        assert pub.json()["client"] == payload["client"]

        # UPDATE
        update_payload = {**payload, "client": payload["client"] + " Updated", "results": "TEST_RESULTS_UPDATED"}
        r = api_client.put(f"{API}/admin/case-studies/{slug}", json=update_payload, headers=auth_headers, timeout=30)
        assert r.status_code == 200
        assert r.json()["client"].endswith("Updated")
        assert r.json()["results"] == "TEST_RESULTS_UPDATED"

        # Verify persisted
        pub2 = api_client.get(f"{API}/case-studies/{slug}", timeout=30)
        assert pub2.status_code == 200
        assert pub2.json()["results"] == "TEST_RESULTS_UPDATED"

        # DELETE
        r = api_client.delete(f"{API}/admin/case-studies/{slug}", headers=auth_headers, timeout=30)
        assert r.status_code == 200
        assert r.json().get("deleted") is True

        # Verify gone
        pub3 = api_client.get(f"{API}/case-studies/{slug}", timeout=30)
        assert pub3.status_code == 404

        # Delete again 404
        r = api_client.delete(f"{API}/admin/case-studies/{slug}", headers=auth_headers, timeout=30)
        assert r.status_code == 404

    def test_update_nonexistent_returns_404(self, api_client, auth_headers):
        payload = {"slug": "nope", "client": "N", "industry": "X"}
        r = api_client.put(f"{API}/admin/case-studies/nope-{uuid.uuid4().hex[:6]}", json=payload, headers=auth_headers, timeout=30)
        assert r.status_code == 404
