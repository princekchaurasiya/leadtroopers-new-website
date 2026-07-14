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
