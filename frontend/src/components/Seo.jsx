import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

const SITE_URL =
  process.env.REACT_APP_SITE_URL ||
  (process.env.PUBLIC_URL
    ? `https://princekchaurasiya.github.io${process.env.PUBLIC_URL.replace(/\/$/, "")}`
    : "https://leadtroopers.com");
const DEFAULTS = {
  title: "Lead Troopers · A Lead Generation Command Center",
  description: "Precision-targeted lead generation for B2B — Meta & Google Ads, SEO, landing pages, CRM ops. Deployed 15,000+ leads and ₹12 Cr+ revenue for clients.",
  image: `${SITE_URL}/api/og/default.png`,
};

// Path → static meta lookup for landing pages (blog/case-study detail pages override this)
const PATH_META = {
  "/": DEFAULTS,
  "/about": { title: "About · Lead Troopers", description: "Meet the operators behind Lead Troopers — a lead-gen command center for growth-stage B2B companies." },
  "/services": { title: "Services · Lead Troopers", description: "Meta & Google Ads, SEO, landing pages, email marketing, CRM ops — the full lead-gen arsenal." },
  "/case-studies": { title: "Case Studies · Lead Troopers", description: "Real missions we've deployed across healthcare, real estate, SaaS and e-commerce — with the numbers to back them up." },
  "/healthcare-leads": { title: "Healthcare Lead Generation · Lead Troopers", description: "HIPAA-aware campaigns, diagnostic bookings, tele-consult funnels and clinic footfall. Purpose-built for healthcare brands." },
  "/blog": { title: "Journal · Lead Troopers", description: "Field notes on lead generation, SEO, paid media, and building revenue systems that convert." },
  "/newsletter": { title: "Newsletter · Field Notes · Lead Troopers", description: "Fortnightly briefings on lead-gen tactics deployed for real clients. No filler, no spam." },
  "/contact": { title: "Contact · Lead Troopers", description: "Book a strategy call. Message on WhatsApp. Or send us a brief — reply within 24 hours." },
};

/**
 * Renders <head> meta tags: OpenGraph, Twitter, canonical, description.
 * Pass props to override for dynamic pages (blog/case-study).
 */
export default function Seo({ title, description, image, type = "website", article }) {
  const { pathname } = useLocation();
  const base = PATH_META[pathname] || DEFAULTS;
  const _title = title || base.title || DEFAULTS.title;
  const _desc = description || base.description || DEFAULTS.description;
  const _image = image || base.image || DEFAULTS.image;
  const url = `${SITE_URL}${pathname}`;

  return (
    <Helmet>
      <title>{_title}</title>
      <meta name="description" content={_desc} />
      <link rel="canonical" href={url} />
      <link rel="alternate" type="application/rss+xml" title="Lead Troopers · Field Notes" href={`${SITE_URL}/api/rss.xml`} />

      {/* Open Graph */}
      <meta property="og:site_name" content="Lead Troopers" />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={_title} />
      <meta property="og:description" content={_desc} />
      <meta property="og:image" content={_image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      {article?.publishedTime && <meta property="article:published_time" content={article.publishedTime} />}
      {article?.author && <meta property="article:author" content={article.author} />}
      {article?.section && <meta property="article:section" content={article.section} />}

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={_title} />
      <meta name="twitter:description" content={_desc} />
      <meta name="twitter:image" content={_image} />
    </Helmet>
  );
}
