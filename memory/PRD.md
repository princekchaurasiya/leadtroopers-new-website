# Lead Troopers — PRD

## Original Problem Statement
Build a multi-page premium lead-generation marketing website for **Lead Troopers**, a digital-marketing agency based at WeWork Malad, Mumbai (Phone: +91 9594260575, Email: hello@leadtroopers.com). Tagline: *"We Don't Just Generate Leads. We Deploy Them."*
Design must be award-worthy (Awwwards Site-of-the-Day level) with a 3D hero, glass-morphism cards, navy #0A1628 + amber #F5A623 palette, kinetic hero, editorial marquees, numbered manifesto chapters, and premium motion. Multi-page: Home, About, Services, Case Studies, Healthcare Leads (Lilawati Diagnostics case study), Journal, Contact, Admin.

## Tech Stack (adapted for Emergent platform)
- **Frontend**: React 19 (CRA), Tailwind, framer-motion, lenis (smooth scroll), react-three/fiber + three (3D hero), react-fast-marquee, react-icons/si, lucide-react, sonner
- **Backend**: FastAPI + MongoDB (motor)
- **Auth**: JWT with bcrypt (single admin seeded on startup)
- **Email**: Emergent-managed Resend proxy

## User Personas
1. **Business Buyer** (B2B founder / CMO) — visits marketing pages, reads case studies, submits contact form.
2. **Agency Admin** — logs in at /admin, views leads, searches, exports CSV, deletes spam.

## Core Requirements (static)
- Multi-page site with kinetic hero, 3D animated background, and smooth scroll.
- Lead capture form → MongoDB + 2 emails (agency notification + lead confirmation).
- Admin dashboard (JWT) — search + stats + CSV export + delete.
- WhatsApp floating button, mobile sticky CTA, Calendly embed, partner "Claimed" badges.
- SEO meta, Open Graph tags, brand-consistent color/typography.

## Implemented (2026-07-14)
- Backend: `POST /api/leads`, `POST /api/admin/login`, `GET /api/admin/me`, `GET /api/admin/leads` (+ `?q=`), `GET /api/admin/leads/stats`, `DELETE /api/admin/leads/{id}`, `GET /api/health`. Admin seeded on startup (idempotent). Emails routed via Emergent Resend proxy (failures swallowed so form still succeeds).
- Frontend pages: `/`, `/about`, `/services`, `/case-studies`, `/healthcare-leads`, `/blog`, `/contact`, `/admin`.
- Home sections: 3D animated hero (four floating shapes + sparkles), animated stats, client marquee, Why-Us pillars, partner badges with pulsing "Claimed" ticks, services grid with 3D tilt hover, numbered manifesto timeline, case-studies bento grid, testimonials marquee, pricing (3 tiers, Growth = Popular), CTA banner, footer.
- Contact form with live validation + success animation + Toaster.
- Admin dashboard with stats cards, live search (debounced), CSV export, row-level delete, JWT-protected routes.
- WhatsApp FAB with pulse ring → `wa.me/919594260575?text=…`.
- Mobile sticky CTA (Call + Get a Quote).
- Lenis smooth scroll + framer-motion micro-interactions site-wide.
- Grain overlay + dot grid + glass-morphism surfaces.

## Verified via testing_agent_v3 (iteration_1)
- Backend 18/18 pytest cases pass (health, lead creation, validation errors, admin login success/failure, /me auth checks, list + search, stats, delete + 404).
- Screenshots verified: `/` hero + 3D scene, `/contact` form, `/admin` login.

## Prioritized Backlog
### P1 — polish & conversion
- Real Calendly URL (replace placeholder `https://calendly.com/leadtroopers`).
- Blog article detail pages (3 stub posts currently link to nothing).
- Exit-intent popup ("Get 20% off your first campaign").
- Analytics hookup (PostHog already loaded — wire events on hero CTA, contact submit).

### P2 — depth
- Real case-study detail pages beyond `/healthcare-leads`.
- Team member headshots + LinkedIn links on About.
- Pagination + status pipeline (new / contacted / won / lost) in admin.
- Rate-limit `/api/leads` (in-memory or Redis) to stop form spam.
- OG image + `sitemap.xml`, `robots.txt`.

### P3 — nice-to-haves
- Dark/light theme toggle (site is dark-first; toggle not shipped yet).
- Custom cursor + text scramble hero effect.
- Loomable "as-seen-in" press bar.

## Test Credentials
See `/app/memory/test_credentials.md`.
