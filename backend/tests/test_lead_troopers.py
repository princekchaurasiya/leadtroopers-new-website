"""
Backend API tests for Lead Troopers.
Covers: health, public lead creation, admin auth, admin lead listing/search/stats/delete.
"""
import os
import uuid
import pytest
import requests
from pathlib import Path
from dotenv import load_dotenv

# Load frontend .env to get the external REACT_APP_BACKEND_URL (external routing via /api)
load_dotenv(Path("/app/frontend/.env"))

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@leadtroopers.com"
ADMIN_PASSWORD = "LeadTroopers@2026"


# ---------- Fixtures ----------
@pytest.fixture(scope="session")
def api_client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(api_client):
    resp = api_client.post(
        f"{API}/admin/login",
        json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
        timeout=30,
    )
    assert resp.status_code == 200, f"admin login failed: {resp.status_code} {resp.text}"
    data = resp.json()
    assert "access_token" in data and data["access_token"]
    return data["access_token"]


@pytest.fixture(scope="session")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


@pytest.fixture(scope="session")
def created_lead(api_client):
    """Create a lead once and share across tests. Cleaned up via delete test."""
    unique = uuid.uuid4().hex[:8]
    payload = {
        "name": f"TEST_Trooper_{unique}",
        "email": f"test_{unique}@example.com",
        "phone": "+919999999999",
        "company": f"TEST_Co_{unique}",
        "budget": "10k-25k",
        "message": "Please contact me about lead gen.",
        "source": "contact-form",
    }
    resp = api_client.post(f"{API}/leads", json=payload, timeout=60)
    assert resp.status_code == 200, f"create lead failed: {resp.status_code} {resp.text}"
    data = resp.json()
    data["_payload"] = payload
    return data


# ---------- Health ----------
class TestHealth:
    def test_health_ok(self, api_client):
        resp = api_client.get(f"{API}/health", timeout=15)
        assert resp.status_code == 200
        data = resp.json()
        assert data.get("status") == "ok"
        assert "time" in data

    def test_root(self, api_client):
        resp = api_client.get(f"{API}/", timeout=15)
        assert resp.status_code == 200
        data = resp.json()
        assert data.get("service") == "Lead Troopers API"


# ---------- Public: /api/leads ----------
class TestLeadCreation:
    def test_create_lead_valid(self, created_lead):
        # created_lead fixture already asserts 200
        lead = created_lead
        payload = lead["_payload"]
        # required fields returned
        for k in ("id", "name", "email", "phone", "company", "budget",
                  "message", "source", "created_at", "status"):
            assert k in lead, f"missing key {k} in lead response"
        assert lead["name"] == payload["name"]
        assert lead["email"] == payload["email"]
        assert lead["phone"] == payload["phone"]
        assert lead["company"] == payload["company"]
        assert lead["budget"] == payload["budget"]
        assert lead["source"] == "contact-form"
        assert lead["status"] == "new"
        assert isinstance(lead["id"], str) and len(lead["id"]) > 0

    def test_create_lead_invalid_email(self, api_client):
        resp = api_client.post(
            f"{API}/leads",
            json={
                "name": "Bad Email",
                "email": "not-an-email",
                "phone": "+919999999999",
            },
            timeout=30,
        )
        assert resp.status_code == 422, f"expected 422, got {resp.status_code} {resp.text}"

    def test_create_lead_missing_required(self, api_client):
        resp = api_client.post(
            f"{API}/leads",
            json={"name": "No Email/Phone"},
            timeout=30,
        )
        assert resp.status_code == 422


# ---------- Admin auth ----------
class TestAdminAuth:
    def test_login_success(self, api_client):
        resp = api_client.post(
            f"{API}/admin/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
            timeout=30,
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data["email"] == ADMIN_EMAIL
        assert data["token_type"] == "bearer"
        assert isinstance(data["access_token"], str) and len(data["access_token"]) > 20

    def test_login_wrong_password(self, api_client):
        resp = api_client.post(
            f"{API}/admin/login",
            json={"email": ADMIN_EMAIL, "password": "WrongPassword!!"},
            timeout=30,
        )
        assert resp.status_code == 401

    def test_login_unknown_user(self, api_client):
        resp = api_client.post(
            f"{API}/admin/login",
            json={"email": "nobody@example.com", "password": "whatever"},
            timeout=30,
        )
        assert resp.status_code == 401

    def test_me_without_auth(self, api_client):
        # Use a bare session (no auth header)
        resp = requests.get(f"{API}/admin/me", timeout=30)
        assert resp.status_code == 401

    def test_me_with_bad_token(self, api_client):
        resp = requests.get(
            f"{API}/admin/me",
            headers={"Authorization": "Bearer not-a-real-token"},
            timeout=30,
        )
        assert resp.status_code == 401

    def test_me_with_valid_token(self, api_client, auth_headers):
        resp = api_client.get(f"{API}/admin/me", headers=auth_headers, timeout=30)
        assert resp.status_code == 200
        data = resp.json()
        assert data["email"] == ADMIN_EMAIL


# ---------- Admin: leads listing / search / stats / delete ----------
class TestAdminLeads:
    def test_list_leads_includes_created(self, api_client, auth_headers, created_lead):
        resp = api_client.get(f"{API}/admin/leads", headers=auth_headers, timeout=30)
        assert resp.status_code == 200
        leads = resp.json()
        assert isinstance(leads, list)
        ids = [l["id"] for l in leads]
        assert created_lead["id"] in ids

        # sort desc by created_at: first record should be the newest we just inserted (or newer)
        if len(leads) >= 2:
            assert leads[0]["created_at"] >= leads[1]["created_at"]

    def test_list_leads_unauthorized(self, api_client):
        resp = requests.get(f"{API}/admin/leads", timeout=30)
        assert resp.status_code == 401

    def test_search_by_name_substring(self, api_client, auth_headers, created_lead):
        # search using a substring of the unique test name
        name = created_lead["name"]
        substring = name.split("_")[-1]  # unique hex suffix
        resp = api_client.get(
            f"{API}/admin/leads",
            params={"q": substring},
            headers=auth_headers,
            timeout=30,
        )
        assert resp.status_code == 200
        leads = resp.json()
        assert any(l["id"] == created_lead["id"] for l in leads), (
            f"created lead not found via search q={substring}: got {len(leads)} leads"
        )

    def test_search_no_match(self, api_client, auth_headers):
        resp = api_client.get(
            f"{API}/admin/leads",
            params={"q": "ZZZ_NoSuchLead_ZZZ_" + uuid.uuid4().hex},
            headers=auth_headers,
            timeout=30,
        )
        assert resp.status_code == 200
        assert resp.json() == []

    def test_stats(self, api_client, auth_headers, created_lead):
        resp = api_client.get(f"{API}/admin/leads/stats", headers=auth_headers, timeout=30)
        assert resp.status_code == 200
        data = resp.json()
        assert "total_leads" in data and "today_leads" in data
        assert isinstance(data["total_leads"], int)
        assert isinstance(data["today_leads"], int)
        assert data["total_leads"] >= 1
        assert data["today_leads"] >= 1

    def test_delete_lead_and_verify(self, api_client, auth_headers, created_lead):
        lead_id = created_lead["id"]
        resp = api_client.delete(
            f"{API}/admin/leads/{lead_id}", headers=auth_headers, timeout=30
        )
        assert resp.status_code == 200
        assert resp.json().get("deleted") is True

        # Deleting again should 404
        resp2 = api_client.delete(
            f"{API}/admin/leads/{lead_id}", headers=auth_headers, timeout=30
        )
        assert resp2.status_code == 404

        # And it shouldn't show up in listing
        resp3 = api_client.get(f"{API}/admin/leads", headers=auth_headers, timeout=30)
        assert resp3.status_code == 200
        ids = [l["id"] for l in resp3.json()]
        assert lead_id not in ids

    def test_delete_missing_lead(self, api_client, auth_headers):
        resp = api_client.delete(
            f"{API}/admin/leads/{uuid.uuid4()}", headers=auth_headers, timeout=30
        )
        assert resp.status_code == 404


# ---------- Iteration 2: Rate limit ----------
class TestRateLimit:
    """POST /api/leads should return 429 on the 6th request within 10 min from same IP."""

    def _payload(self, tag: str) -> dict:
        return {
            "name": f"TEST_RL_{tag}",
            "email": f"test_rl_{tag}@example.com",
            "phone": "+919999900000",
            "company": "TEST_RL_Co",
            "budget": "5k-10k",
            "service": "Google Ads",
            "message": "rate limit test",
            "source": "contact-form",
        }

    def test_rate_limit_returns_429_on_sixth(self, api_client, auth_headers):
        # Use a unique X-Forwarded-For for this test class so we don't collide with other tests
        rl_ip = f"10.99.{uuid.uuid4().int % 250}.{uuid.uuid4().int % 250}"
        headers = {"X-Forwarded-For": rl_ip}

        created_ids = []
        # first 5 should succeed
        for i in range(5):
            resp = api_client.post(
                f"{API}/leads",
                json=self._payload(f"{rl_ip.replace('.', '')}_{i}"),
                headers=headers,
                timeout=60,
            )
            assert resp.status_code == 200, (
                f"expected 200 on request #{i+1}, got {resp.status_code}: {resp.text}"
            )
            created_ids.append(resp.json()["id"])

        # 6th within window should be rate-limited
        resp6 = api_client.post(
            f"{API}/leads",
            json=self._payload(f"{rl_ip.replace('.', '')}_6"),
            headers=headers,
            timeout=60,
        )
        assert resp6.status_code == 429, (
            f"expected 429 on 6th request, got {resp6.status_code}: {resp6.text}"
        )
        body = resp6.json()
        assert "detail" in body

        # Cleanup: remove the 5 created leads via admin API to keep DB clean
        for lid in created_ids:
            try:
                api_client.delete(
                    f"{API}/admin/leads/{lid}", headers=auth_headers, timeout=30
                )
            except Exception:
                pass


# ---------- Iteration 2: Honeypot ----------
class TestHoneypot:
    """When 'website' field is present and non-empty, lead is silently dropped."""

    def test_honeypot_drops_lead(self, api_client, auth_headers):
        # count leads before
        before = api_client.get(f"{API}/admin/leads", headers=auth_headers, timeout=30)
        assert before.status_code == 200
        count_before = len(before.json())

        # unique IP so we don't blow the RL budget
        hp_ip = f"10.98.{uuid.uuid4().int % 250}.{uuid.uuid4().int % 250}"
        unique = uuid.uuid4().hex[:8]
        payload = {
            "name": f"TEST_HP_{unique}",
            "email": f"test_hp_{unique}@example.com",
            "phone": "+919999911111",
            "company": "TEST_HP_Co",
            "service": "SEO",
            "message": "bot submission",
            "website": "http://spammy-bot.example.com",  # honeypot triggered
        }
        resp = api_client.post(
            f"{API}/leads",
            json=payload,
            headers={"X-Forwarded-For": hp_ip},
            timeout=30,
        )
        # should look normal (200) but source flipped and NOT stored
        assert resp.status_code == 200, f"honeypot should return 200, got {resp.status_code}: {resp.text}"
        data = resp.json()
        assert data.get("source") == "honeypot-dropped", (
            f"expected source=honeypot-dropped, got {data.get('source')}"
        )
        assert data.get("name") == payload["name"]

        # count leads after — should be identical (not stored)
        after = api_client.get(f"{API}/admin/leads", headers=auth_headers, timeout=30)
        assert after.status_code == 200
        count_after = len(after.json())
        assert count_after == count_before, (
            f"honeypot lead was stored! before={count_before} after={count_after}"
        )
        # and by id — no lead with returned id exists
        ids = [l["id"] for l in after.json()]
        assert data["id"] not in ids


# ---------- Iteration 2: Service field on lead ----------
class TestLeadServiceField:
    """POST /api/leads accepts 'service' and stores it."""

    def test_service_stored(self, api_client, auth_headers):
        unique = uuid.uuid4().hex[:8]
        svc_ip = f"10.97.{uuid.uuid4().int % 250}.{uuid.uuid4().int % 250}"
        payload = {
            "name": f"TEST_SVC_{unique}",
            "email": f"test_svc_{unique}@example.com",
            "phone": "+919999922222",
            "company": "TEST_SVC_Co",
            "budget": "25k-50k",
            "service": "Meta Ads",
            "message": "wants meta",
            "source": "contact-form",
        }
        resp = api_client.post(
            f"{API}/leads",
            json=payload,
            headers={"X-Forwarded-For": svc_ip},
            timeout=60,
        )
        assert resp.status_code == 200, resp.text
        data = resp.json()
        assert data.get("service") == "Meta Ads"
        lead_id = data["id"]

        # verify via admin list
        listing = api_client.get(f"{API}/admin/leads", headers=auth_headers, timeout=30)
        assert listing.status_code == 200
        match = next((l for l in listing.json() if l["id"] == lead_id), None)
        assert match is not None, "created lead not found in admin listing"
        assert match.get("service") == "Meta Ads"

        # cleanup
        api_client.delete(f"{API}/admin/leads/{lead_id}", headers=auth_headers, timeout=30)


# ---------- Iteration 2: Admin stats now includes by_service ----------
class TestAdminStatsByService:
    def test_stats_has_by_service(self, api_client, auth_headers):
        resp = api_client.get(f"{API}/admin/leads/stats", headers=auth_headers, timeout=30)
        assert resp.status_code == 200
        data = resp.json()
        assert "by_service" in data, f"missing by_service in stats: {data}"
        assert isinstance(data["by_service"], list)
        # if any lead exists, entries should be dicts with 'service' + 'count'
        for entry in data["by_service"]:
            assert "service" in entry and "count" in entry
            assert isinstance(entry["count"], int)


# ---------- Iteration 2: Public blog ----------
class TestPublicBlog:
    SEED_SLUG = "what-is-google-ads-the-complete-beginners-guide-to-ppc-in-2026"

    def test_list_posts_seed_count(self, api_client):
        resp = api_client.get(f"{API}/blog/posts", timeout=30)
        assert resp.status_code == 200
        posts = resp.json()
        assert isinstance(posts, list)
        # seed inserts 10 posts idempotently; admin-created posts may also exist
        # but seed count should always be >= 10 at minimum
        assert len(posts) >= 10, f"expected >=10 blog posts, got {len(posts)}"
        # list view should NOT include body_md (excluded via projection)
        for p in posts:
            assert "body_md" not in p, "body_md should be excluded from list view"
            assert "title" in p and "slug" in p and "category" in p

    def test_search_by_query(self, api_client):
        resp = api_client.get(f"{API}/blog/posts", params={"q": "google"}, timeout=30)
        assert resp.status_code == 200
        posts = resp.json()
        assert len(posts) >= 1
        # at least one hit whose title mentions google (case-insensitive)
        assert any("google" in (p.get("title", "") or "").lower() for p in posts)

    def test_filter_by_category(self, api_client):
        resp = api_client.get(f"{API}/blog/posts", params={"category": "Google Ads"}, timeout=30)
        assert resp.status_code == 200
        posts = resp.json()
        assert len(posts) >= 1
        assert all(p.get("category") == "Google Ads" for p in posts)

    def test_categories(self, api_client):
        resp = api_client.get(f"{API}/blog/categories", timeout=30)
        assert resp.status_code == 200
        cats = resp.json()
        assert isinstance(cats, list) and len(cats) > 0
        assert "Google Ads" in cats
        # should be sorted
        assert cats == sorted(cats)

    def test_get_post_by_slug(self, api_client):
        resp = api_client.get(f"{API}/blog/posts/{self.SEED_SLUG}", timeout=30)
        assert resp.status_code == 200, f"seed slug not found: {resp.text}"
        data = resp.json()
        assert "post" in data and "related" in data
        post = data["post"]
        assert post["slug"] == self.SEED_SLUG
        assert "body_md" in post and len(post["body_md"]) > 100
        assert isinstance(data["related"], list)
        # related should not include the same slug
        assert all(r["slug"] != self.SEED_SLUG for r in data["related"])

    def test_get_post_404(self, api_client):
        resp = api_client.get(f"{API}/blog/posts/does-not-exist-{uuid.uuid4().hex}", timeout=30)
        assert resp.status_code == 404


# ---------- Iteration 2: Admin blog CRUD ----------
class TestAdminBlogCRUD:
    def test_create_requires_auth(self, api_client):
        resp = requests.post(
            f"{API}/admin/blog/posts",
            json={"title": "X", "body_md": "y"},
            timeout=30,
        )
        assert resp.status_code == 401

    def test_update_requires_auth(self, api_client):
        resp = requests.put(
            f"{API}/admin/blog/posts/{uuid.uuid4()}",
            json={"title": "X", "body_md": "y"},
            timeout=30,
        )
        assert resp.status_code == 401

    def test_delete_requires_auth(self, api_client):
        resp = requests.delete(f"{API}/admin/blog/posts/{uuid.uuid4()}", timeout=30)
        assert resp.status_code == 401

    def test_full_crud_cycle(self, api_client, auth_headers):
        unique = uuid.uuid4().hex[:8]
        title = f"TEST_Post_{unique}"
        body = "This is a **test** post. " * 40  # ~120 words

        # CREATE
        create_payload = {
            "title": title,
            "excerpt": "test excerpt",
            "body_md": body,
            "category": "TestCat",
            "tags": ["test", "iter2"],
            "author": "Tester",
            "published": True,
        }
        create = api_client.post(
            f"{API}/admin/blog/posts",
            json=create_payload,
            headers=auth_headers,
            timeout=30,
        )
        assert create.status_code == 200, f"create failed: {create.status_code} {create.text}"
        post = create.json()
        assert "id" in post and post["id"]
        assert "slug" in post and post["slug"]
        assert post["title"] == title
        assert post["reading_time_min"] >= 1
        post_id = post["id"]
        slug = post["slug"]

        # verify via public GET
        pub = api_client.get(f"{API}/blog/posts/{slug}", timeout=30)
        assert pub.status_code == 200
        assert pub.json()["post"]["title"] == title

        # UPDATE
        update_payload = {**create_payload, "title": title + " Updated", "body_md": body + " more content"}
        upd = api_client.put(
            f"{API}/admin/blog/posts/{post_id}",
            json=update_payload,
            headers=auth_headers,
            timeout=30,
        )
        assert upd.status_code == 200, upd.text
        updated = upd.json()
        assert updated["title"].endswith("Updated")
        assert updated["id"] == post_id
        # slug does not change on update (implementation keeps original slug)

        # DELETE
        dele = api_client.delete(
            f"{API}/admin/blog/posts/{post_id}", headers=auth_headers, timeout=30
        )
        assert dele.status_code == 200
        assert dele.json().get("deleted") is True

        # verify gone
        gone = api_client.get(f"{API}/blog/posts/{slug}", timeout=30)
        assert gone.status_code == 404

        # deleting again returns 404
        dele2 = api_client.delete(
            f"{API}/admin/blog/posts/{post_id}", headers=auth_headers, timeout=30
        )
        assert dele2.status_code == 404

    def test_duplicate_title_generates_unique_slug(self, api_client, auth_headers):
        unique = uuid.uuid4().hex[:8]
        title = f"TEST_Dup_Title_{unique}"
        body = "duplicate title test. " * 30

        payload = {
            "title": title,
            "excerpt": "e",
            "body_md": body,
            "category": "TestCat",
            "tags": [],
            "author": "Tester",
            "published": True,
        }
        r1 = api_client.post(f"{API}/admin/blog/posts", json=payload, headers=auth_headers, timeout=30)
        assert r1.status_code == 200, r1.text
        p1 = r1.json()

        r2 = api_client.post(f"{API}/admin/blog/posts", json=payload, headers=auth_headers, timeout=30)
        assert r2.status_code == 200, r2.text
        p2 = r2.json()

        assert p1["slug"] != p2["slug"], (
            f"expected unique slugs for duplicate titles: {p1['slug']} vs {p2['slug']}"
        )
        # second slug should be prefixed by the first slug
        assert p2["slug"].startswith(p1["slug"]) or p1["slug"] in p2["slug"], (
            f"suffix strategy: p2 slug '{p2['slug']}' should be derived from '{p1['slug']}'"
        )

        # cleanup
        api_client.delete(f"{API}/admin/blog/posts/{p1['id']}", headers=auth_headers, timeout=30)
        api_client.delete(f"{API}/admin/blog/posts/{p2['id']}", headers=auth_headers, timeout=30)
