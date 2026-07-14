import Marquee from "react-fast-marquee";
import { Star } from "lucide-react";

const items = [
  { q: "Lead Troopers transformed our lead pipeline completely. We went from 50 leads/month to 800+ in just 90 days. Their precision targeting is unmatched.", n: "Rajesh Mehta", r: "CEO, TechFlow Solutions" },
  { q: "The ROI we've seen since partnering with Lead Troopers has been incredible. Every rupee spent translates to measurable revenue. Highly recommended.", n: "Priya Sharma", r: "Marketing Director, BuildRight Realty" },
  { q: "Finally, an agency that understands B2B lead generation. Their LinkedIn strategy alone brought us 200+ qualified prospects in the first month.", n: "Arjun Patel", r: "Founder, HealthFirst Clinics" },
  { q: "Professional, data-driven, and always available. The team at Lead Troopers operates like an extension of our own marketing department.", n: "Sneha Gupta", r: "CMO, StyleMart E-commerce" },
  { q: "We tried 3 agencies before Lead Troopers. The difference is night and day. Real leads, real conversations, real revenue.", n: "Vikram Desai", r: "Director, CloudNine SaaS" },
];

function Card({ t }) {
  return (
    <div className="mx-4 w-[420px] md:w-[520px] shrink-0 glass rounded-2xl p-7">
      <div className="flex gap-1 text-[#F5A623]">
        {[0,1,2,3,4].map((i) => <Star key={i} className="h-4 w-4 fill-current" />)}
      </div>
      <p className="mt-5 text-white/85 leading-relaxed">“{t.q}”</p>
      <div className="mt-6 flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#F5A623] to-[#00D4AA]" />
        <div>
          <div className="font-display font-black">{t.n}</div>
          <div className="font-mono-accent text-white/60">{t.r}</div>
        </div>
      </div>
    </div>
  );
}

export default function Testimonials() {
  return (
    <section className="relative py-24 border-y border-white/10">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10 mb-10 flex items-end justify-between flex-wrap gap-6">
        <div>
          <div className="font-mono-accent text-[#F5A623]">Chapter · 05</div>
          <h2 className="mt-3 font-display text-4xl md:text-6xl font-black leading-[0.95]">Word from the field.</h2>
        </div>
        <div className="text-white/60 text-sm">Average rating <b className="text-white">4.9 / 5</b> · 200+ campaigns shipped</div>
      </div>

      <div className="relative marquee-fade">
        <Marquee gradient={false} speed={22} pauseOnHover>
          {items.concat(items).map((t, i) => <Card key={i} t={t} />)}
        </Marquee>
      </div>
    </section>
  );
}
