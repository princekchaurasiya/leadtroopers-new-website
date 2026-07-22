import { Nfc } from "lucide-react";

export const PRODUCTS = [
  {
    slug: "nfc-review-boost-kit",
    icon: Nfc,
    title: "NFC Review Boost Kit",
    short: "Turn every customer tap into Google reviews, private feedback, and AI-powered insights.",
    category: "Hardware + Software",
    startingPrice: "₹1,999",
    heroImage:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    description:
      "A complete NFC review solution for local businesses. Customers tap your stand, rate their experience, and happy reviewers are guided straight to Google — while lower ratings stay private so you can improve.",
    packages: [
      {
        name: "Starter",
        price: "₹1,999",
        per: "one-time",
        bestFor: "Small businesses getting started.",
        features: [
          "1 NFC Review Stand",
          "1 NFC Sticker",
          "Google Review Redirect",
          "Private Feedback Collection",
          "QR Code Integration",
          "Dashboard Access",
          "Basic Analytics",
          "One-Time Setup",
        ],
        cta: "Get Started",
      },
      {
        name: "Professional",
        price: "₹2,999",
        per: "one-time",
        bestFor: "Growing businesses.",
        popular: true,
        includesPrevious: "Starter",
        features: [
          "2 NFC Review Stands",
          "2 NFC Stickers",
          "AI Review Suggestions",
          "AI Reply Generator",
          "Weekly Review Insights",
          "Local SEO Suggestions",
          "Customer Analytics",
          "Priority Support",
        ],
        cta: "Choose Professional",
      },
      {
        name: "Premium",
        price: "₹3,999",
        per: "one-time",
        bestFor: "Businesses with higher customer traffic.",
        includesPrevious: "Professional",
        features: [
          "5 NFC Review Stands",
          "5 NFC Stickers",
          "NFC Business Card",
          "Multi-Location Dashboard",
          "Advanced Analytics",
          "AI Business Improvement Reports",
          "Monthly Performance Report",
          "Premium Support",
        ],
        cta: "Get Premium",
      },
    ],
    comparison: [
      { feature: "NFC Review Stands", starter: "1", professional: "2", premium: "5" },
      { feature: "NFC Stickers", starter: "1", professional: "2", premium: "5" },
      { feature: "Dashboard", starter: "Dashboard", professional: "AI Dashboard", premium: "Advanced Dashboard" },
      { feature: "Google Redirect", starter: "Google Redirect", professional: "AI Review Suggestions", premium: "AI Business Reports" },
      { feature: "Analytics", starter: "Basic Analytics", professional: "SEO Suggestions", premium: "Multi-Location" },
      { feature: "QR Code", starter: "QR Code", professional: "AI Reply Generator", premium: "Priority Support" },
    ],
    howItWorks: [
      { n: "01", t: "Customer taps the NFC stand", d: "A branded NFC stand or sticker at your counter makes leaving feedback effortless — no app download required." },
      { n: "02", t: "Rating page opens instantly", d: "The tap opens a mobile-optimised rating page in seconds, right at the point of service." },
      { n: "03", t: "1–3 star ratings stay private", d: "Lower ratings are captured privately so you can respond and improve — never posted publicly." },
      { n: "04", t: "4–5 star customers go to Google", d: "Happy customers are encouraged to share their experience on Google Reviews where it counts most." },
      { n: "05", t: "AI insights and analytics", d: "Your dashboard surfaces trends, reply suggestions, and performance reports to grow your reputation." },
    ],
  },
];

export function getProduct(slug) {
  return PRODUCTS.find((p) => p.slug === slug);
}
