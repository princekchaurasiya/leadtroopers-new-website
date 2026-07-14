import PageHeader from "@/components/PageHeader";
import CountUp from "@/components/CountUp";
import Seo from "@/components/Seo";
import { Phone, MapPin, Clock, ShieldCheck } from "lucide-react";

const tests = [
  { n: "Full Body Checkup", p: "₹1,399", off: "79% off" },
  { n: "Fever A Profile", p: "₹600", off: "52% off" },
  { n: "Fever B Profile", p: "₹1,000", off: "56% off" },
  { n: "Covid-19 RTPCR", p: "₹899", off: "40% off" },
];

const reviews = [
  { n: "Amarlal Yadav", q: "Home collection was on time. Reports within 6 hours. Highly professional team." },
  { n: "Pranay Sawant", q: "Very courteous phlebotomist. Prices are the best in Jogeshwari." },
  { n: "Prince Chaurasiya", q: "Booked via WhatsApp, technician arrived in 30 minutes. Loved the experience." },
  { n: "Rohit Dubey", q: "Reliable, transparent pricing and doctor consultation was a bonus." },
];

export default function HealthcareLeadsPage() {
  return (
    <>
      <Seo />
      <PageHeader kicker="Case Study · Healthcare" title="Lilawati Diagnostics: 500+ home bookings in 60 days." sub="How Lead Troopers helped a Jogeshwari-based diagnostics center dominate local search, generate qualified leads via Google Ads, and route bookings through WhatsApp." />

      <section className="py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 rounded-2xl overflow-hidden border border-white/10">
            <img src="https://images.unsplash.com/photo-1758691461990-03b49d969495?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwzfHxoZWFsdGhjYXJlJTIwbWVkaWNhbCUyMGNsaW5pY3xlbnwwfHx8fDE3ODQwMTc2NTV8MA&ixlib=rb-4.1.0&q=85" alt="Healthcare clinic" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" />
          </div>
          <div className="lg:col-span-3">
            <div className="font-mono-accent text-[#F5A623]">Client</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-black leading-tight">Lilawati Diagnostics & Lab Center</h2>
            <p className="mt-5 text-white/75 leading-relaxed">
              Safe and secure lab tests at home. A dedicated team of medically-equipped and trained professionals offering blood, urine, sputum tests, health check-ups, Covid tests, and doctor home visits across Mumbai.
            </p>
            <ul className="mt-6 space-y-3 text-white/80">
              <li className="flex gap-3"><MapPin className="h-4 w-4 mt-1 text-[#F5A623]" /> Shop No. 7, next to Famous Bakery, M.G. School Link Road, Behram Baug, Jogeshwari West, Mumbai 400102</li>
              <li className="flex gap-3"><Phone className="h-4 w-4 mt-1 text-[#F5A623]" /> +91-9967754237</li>
              <li className="flex gap-3"><Clock className="h-4 w-4 mt-1 text-[#F5A623]" /> 24/7 availability</li>
              <li className="flex gap-3"><ShieldCheck className="h-4 w-4 mt-1 text-[#00D4AA]" /> ICMR + NABL affiliated labs</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="py-16 border-y border-white/10 bg-[#0f1d34]/40">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid md:grid-cols-4 gap-5">
          {[
            { v: 500, s: "+", l: "Home bookings / 60 days" },
            { v: 3.8, s: "x", l: "Google Ads ROAS" },
            { v: 60, s: "%", l: "CPL reduction" },
            { v: 4.9, s: "/5", l: "Google Review rating" },
          ].map((k, i) => (
            <div key={i} className="glass rounded-2xl p-6">
              <div className="font-display text-5xl font-black text-[#F5A623]"><CountUp value={k.v} suffix={k.s} /></div>
              <div className="mt-2 font-mono-accent text-white/60">{k.l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-2 gap-14">
          <div>
            <div className="font-mono-accent text-[#F5A623]">The Mission</div>
            <h3 className="mt-3 font-display text-3xl md:text-5xl font-black leading-tight">From walk-ins to a WhatsApp-first booking engine.</h3>
            <p className="mt-5 text-white/70">Lilawati had a strong offline reputation in Jogeshwari West but was invisible online. Search terms like "blood test at home Jogeshwari" were being lost to aggregators. We built a local SEO foundation, launched call-optimized Google Ads, and re-routed all inbound demand into a WhatsApp booking flow.</p>
            <ul className="mt-8 space-y-4">
              {[
                ["01","Local SEO Foundation","Google Business Profile optimization, review campaigns, local citations."],
                ["02","Call-first Google Ads","Ad extensions, call-tracking, geo-targeting within a 5km radius."],
                ["03","WhatsApp Booking Flow","One-tap booking via WhatsApp Business + auto-confirmation."],
                ["04","Retention Loops","SMS/WhatsApp reminders for annual checkups and repeat family bookings."],
              ].map(([n,t,d]) => (
                <li key={n} className="flex gap-5">
                  <span className="font-display text-2xl font-black text-[#F5A623] w-8">{n}</span>
                  <div>
                    <div className="font-display text-lg font-black">{t}</div>
                    <div className="text-sm text-white/60">{d}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-mono-accent text-[#F5A623]">Popular Tests · Live Pricing</div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              {tests.map((t) => (
                <div key={t.n} className="glass rounded-xl p-5">
                  <div className="font-display text-base font-black">{t.n}</div>
                  <div className="mt-3 font-display text-3xl font-black text-[#F5A623]">{t.p}</div>
                  <div className="mt-1 font-mono-accent text-[#00D4AA]">{t.off}</div>
                </div>
              ))}
            </div>

            <div className="mt-10 font-mono-accent text-[#F5A623]">Patient Voices</div>
            <div className="mt-4 space-y-4">
              {reviews.map((r) => (
                <div key={r.n} className="glass rounded-xl p-5">
                  <p className="text-sm text-white/85">"{r.q}"</p>
                  <div className="mt-3 font-mono-accent text-white/60">— {r.n}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
