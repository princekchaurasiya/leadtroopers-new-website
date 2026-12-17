import { Link } from "react-router-dom";
import { Instagram, Linkedin, Twitter, Youtube, MapPin, Phone, Mail } from "lucide-react";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  return (
    <footer className="relative mt-24 border-t border-white/10 bg-[#0A1628]">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1">
          <Link to="/" className="inline-block">
            <img
              src={`${process.env.PUBLIC_URL || ""}/logo.png`}
              alt="LeadTroopers — Your Mission. Our Leads."
              className="h-16 sm:h-[68px] w-auto max-w-full object-contain"
            />
          </Link>
          <p className="mt-3 text-sm text-white/60 leading-relaxed">
            A lead generation command center. Precision-targeted campaigns for B2B companies that demand results.
          </p>
          <div className="mt-5 flex items-center gap-3">
            {[Linkedin, Instagram, Twitter, Youtube].map((Icon, i) => (
              <a key={i} href="#" aria-label="social" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 hover:text-[#F5A623] hover:border-[#F5A623]/50 transition-colors">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <div className="font-mono-accent text-white/50 mb-4">Navigate</div>
          <ul className="space-y-2 text-sm">
            {[
              ["Home", "/"], ["About", "/about"], ["Services", "/services"],
              ["Case Studies", "/case-studies"], ["Products", "/products"], ["Healthcare", "/healthcare-leads"],
              ["Journal", "/blog"], ["Newsletter", "/newsletter"], ["Contact", "/contact"],
            ].map(([l, to]) => (
              <li key={to}><Link to={to} className="text-white/70 hover:text-white hover-line">{l}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <div className="font-mono-accent text-white/50 mb-4">Arsenal</div>
          <ul className="space-y-2 text-sm text-white/70">
            <li>Meta &amp; Google Ads</li>
            <li>LinkedIn Lead Gen</li>
            <li>Landing Page Design</li>
            <li>Email Marketing</li>
            <li>SEO &amp; Content</li>
            <li>CRM Integration</li>
          </ul>
        </div>

        <div>
          <div className="font-mono-accent text-white/50 mb-4">Field Notes</div>
          <p className="text-sm text-white/70 leading-relaxed mb-4">Bi-weekly lead-gen tactics. No spam.</p>
          <NewsletterForm variant="stacked" source="footer" />
          <ul className="mt-6 space-y-3 text-sm text-white/80">
            <li className="flex gap-3"><MapPin className="h-4 w-4 mt-1 text-[#F5A623]" /> WeWork Malad, Mumbai</li>
            <li className="flex gap-3"><Phone className="h-4 w-4 mt-1 text-[#F5A623]" /> <a href="tel:+919594260575" className="hover-line">+91 9594260575</a></li>
            <li className="flex gap-3"><Mail className="h-4 w-4 mt-1 text-[#F5A623]" /> <a href="mailto:hello@leadtroopers.com" className="hover-line">hello@leadtroopers.com</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/50">
          <div>© {new Date().getFullYear()} Lead Troopers. All operations classified.</div>
          <div className="flex gap-6"><a href="#" className="hover-line">Privacy</a><a href="#" className="hover-line">Terms</a><Link to="/admin" className="hover-line">Command Deck</Link></div>
        </div>
      </div>
    </footer>
  );
}
