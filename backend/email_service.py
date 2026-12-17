"""Email service — Resend API + HTML templates."""
from typing import Optional
import httpx

from config import RESEND_API_URL, RESEND_API_KEY, EMAIL_FROM, EMAIL_FROM_NAME
from db import logger
from models import Lead


async def send_email(
    to: str,
    subject: str,
    html: str,
    reply_to: Optional[str] = None,
) -> Optional[str]:
    """Send one email via Resend. Returns the provider id, or None on skip/failure."""
    if not RESEND_API_KEY:
        logger.warning("RESEND_API_KEY not set; skipping email send")
        return None

    payload = {
        "from": EMAIL_FROM or f"{EMAIL_FROM_NAME} <hello@leadtroopers.com>",
        "to": [to],
        "subject": subject,
        "html": html,
    }
    if reply_to:
        payload["reply_to"] = reply_to

    try:
        async with httpx.AsyncClient(timeout=30) as http:
            resp = await http.post(
                RESEND_API_URL,
                headers={
                    "Authorization": f"Bearer {RESEND_API_KEY}",
                    "Content-Type": "application/json",
                },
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
    rows = [
        ("Name", lead.name),
        ("Email", lead.email),
        ("Phone", lead.phone),
        ("Company", lead.company or "—"),
        ("Service", lead.service or "—"),
        ("Budget", lead.budget or "—"),
        ("Source", lead.source),
    ]
    row_html = "".join(
        f'<tr><td style="padding:12px;border-bottom:1px solid #eee"><b>{k}</b></td>'
        f'<td style="padding:12px;border-bottom:1px solid #eee">{v}</td></tr>'
        for k, v in rows
    )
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
        <p style="color:#F8F9FC;margin:0">Phone: +91 9594260575</p>
        <p style="color:#F8F9FC;margin:0">Email: hello@leadtroopers.com</p>
        <p style="color:#6B7280;margin-top:24px;font-size:12px">— The Lead Troopers Command Team</p>
      </td></tr>
    </table>
    """


def render_newsletter_welcome(email: str) -> str:
    return f"""
    <table style="width:100%;max-width:600px;font-family:Arial,sans-serif;color:#1a1a2e;background:#0A1628;padding:32px;border-radius:8px">
      <tr><td>
        <h1 style="color:#F5A623;margin:0 0 12px 0;font-size:24px">You're enlisted.</h1>
        <p style="color:#F8F9FC;margin:0 0 12px 0">Hi there,</p>
        <p style="color:#9CA3AF;margin:0 0 16px 0;line-height:1.6">
          Thanks for subscribing to <b style="color:#F8F9FC">Lead Troopers · Field Notes</b> — our fortnightly briefing on lead generation, SEO, paid media and building revenue systems that actually convert.
        </p>
        <p style="color:#9CA3AF;margin:0 0 16px 0;line-height:1.6">
          Expect a fresh mission brief in your inbox soon. No fluff, no spam — just tactics we've deployed for real clients.
        </p>
        <p style="color:#6B7280;margin-top:24px;font-size:12px">You'll get emails at <b style="color:#F8F9FC">{email}</b>. Reply "unsubscribe" any time.</p>
        <p style="color:#6B7280;margin-top:8px;font-size:12px">— The Lead Troopers Command Team</p>
      </td></tr>
    </table>
    """
