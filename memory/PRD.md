# Lead Troopers — PRD

## Original Problem Statement
Build a multi-page premium lead-generation agency website for **Lead Troopers** (WeWork Malad, Mumbai; +91 9594260575; hello@leadtroopers.com). Tagline: *"We Don't Just Generate Leads. We Deploy Them."*
Full-stack digital marketing + web/app dev + SEO for B2B, SaaS, real estate, healthcare, e-commerce and local businesses.

## Tech Stack
- **Frontend**: React (CRA), Tailwind, framer-motion, lenis, react-three/fiber v9 + three, react-fast-marquee, react-icons/si, lucide-react, sonner, marked, posthog-js
- **Backend**: FastAPI + MongoDB (motor)
- **Auth**: JWT + bcrypt
- **Email**: Emergent-managed Resend proxy
- **Analytics**: PostHog (already injected via index.html)

## Personas
1. **Business Buyer** — visits home / services / case studies / blog, submits lead form
2. **Content Reader** — subscribes / reads long-form journal essays
3. **Agency Admin** — logs in at /admin, manages leads + blog posts

## Pages implemented
- `/`, `/about`, `/services`, `/services/:slug` (9 slugs), `/case-studies`, `/case-studies/:slug` (5 slugs), `/healthcare-leads`, `/blog`, `/blog/:slug`, `/contact`, `/admin`

## Iteration 1 (2026-07-14) — MVP
- 3D animated hero, kinetic reveal, glass-morphism cards, 6-stat marquee
- Home sections: WhyUs, PartnerBadges (Claimed), Services (9 with 3D tilt), HowItWorks manifesto, CaseStudies bento, Testimonials marquee, Pricing 3 tiers, CTA banner
- Lead capture → MongoDB + 2 Resend emails
- Admin: JWT login + leads table + search + CSV export
- FloatingWhatsApp FAB, Mobile sticky CTA, Lenis smooth scroll
- **Backend tests: 18/18 pass**

## Iteration 2 (2026-07-14) — Full expansion
- **9 dedicated service pages** with data-driven detail template (What is X, key concepts, why, offerings, process, pricing, case snippet, FAQ, related services, CTA)
- **5 case study detail pages** — TechFlow SaaS, BuildRight Realty, HealthFirst Clinic, StyleMart E-commerce, Lilawati Diagnostics
- **Full blog system**: 10 pre-seeded posts (~800–1300 words each), listing page with search + category filter, detail page with markdown rendering + table of contents + related posts + author card
- **Admin blog CRUD** — create/edit/delete + published toggle + auto-slug generation
- **Rate limit** on `/api/leads` — 5 submissions per IP per 10 minutes → 429
- **Honeypot field** (`website`) silently drops bots
- **PostHog events** wired: `hero_cta_click`, `lead_submitted`, `exit_intent_shown`, `exit_intent_cta_click`
- **Exit-intent popup** — "Free Funnel Audit" (desktop only, once per session)
- **Nav services dropdown** — full menu with icons and short descriptions
- **Backend tests: 33/33 pass**

## Iteration 3 (2026-07-14) — Hero perf fix
- **Removed Three.js Canvas from Hero** (source of scroll lag: `useFrame` on 4 heavy meshes + `meshPhysicalMaterial` clearcoat/transmission)
- Replaced with 3 CSS radial-gradient orbs — GPU-cheap, no per-frame JS
- Deleted orphan `Hero3D.jsx`
- **Frontend tests: 100% pass, 0 console errors**

## Iteration 4 (2026-07-14) — Case Studies → MongoDB + Resend non-blocking
- **Case Studies migrated to MongoDB** — 13 entries auto-seeded from `/app/backend/case_studies_seed.json` on startup (idempotent)
- New public endpoints: `GET /api/case-studies`, `GET /api/case-studies/{slug}` (with optional `?industry=` filter)
- New admin endpoints: `GET/POST/PUT/DELETE /api/admin/case-studies` (JWT required)
- Frontend `CaseStudiesPage.jsx` + `CaseStudyDetailPage.jsx` now fetch from API (loading state, 404 → redirect)
- Admin dashboard: new **Case Studies tab** with JSON-based CRUD editor + template scaffold
- Deleted orphan `/app/frontend/src/data/caseStudies.js`
- **Resend email hardening**: both admin notification and lead auto-reply now run via `BackgroundTasks` (non-blocking POST /api/leads); notify recipient switched to `admin@leadtroopers.com` (from `.env` `LEAD_NOTIFY_TO`)
- **Backend tests: 12/12 pass · Frontend: 100%**

## Iteration 5 (2026-07-14) — Backend refactor + Newsletter + WhatsApp
- **server.py 533 → ~40 lines** — split into `config.py`, `db.py`, `models.py`, `security.py`, `rate_limit.py`, `email_service.py`, `utils.py`, `seed.py`, `routers/{health,leads,blog,case_studies,admin,newsletter}.py`
- **Newsletter subscribe**: `POST /api/newsletter/subscribe` (honeypot, rate-limit, idempotent duplicate, background welcome email), `GET/DELETE /api/admin/newsletter/subscribers`
- **Frontend NewsletterForm** component (compact + stacked variants) added to Footer, `/blog` sidebar, and new `/newsletter` page
- **Calendly → WhatsApp**: `/contact` now uses a WhatsApp deep-link CTA (`wa.me/919594260575?text=…`) instead of Calendly iframe; PostHog `contact_whatsapp_click` event fires
- **Tests: 30/30 backend, 100% frontend, 0 console errors**

## Prioritized backlog
### P1
- Replace placeholder Calendly URL (`https://calendly.com/leadtroopers`) with the client's real link in `ContactPage.jsx`
- OG image auto-generation per blog post (currently uses `cover_image` if set)
- Newsletter subscribe endpoint (currently the button links to /contact)

### P2
- `sitemap.xml` + `robots.txt` + RSS feed for blog
- Google Sheets sync for leads (via Zapier webhook or direct API)
- Custom cursor + text scramble in hero

### P3
- Blog comments (Giscus)
- Dark/light theme toggle
- Case study filter chips synced to URL query params

## Test Credentials
See `/app/memory/test_credentials.md`. Admin seeded on startup — idempotent.
