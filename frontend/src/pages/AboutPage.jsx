import PageHeader from "@/components/PageHeader";
import PartnerBadges from "@/components/PartnerBadges";
import Seo from "@/components/Seo";
import { MapPin, Phone, Mail, Stethoscope, PhoneCall, HeartPulse, Building2, Wrench, Truck, Siren } from "lucide-react";

const featuredClients = [
  { n: "Mera Doctor", d: "Doctor home visits · Ambulance booking · Lab tests · ECG & X-Ray", icon: Stethoscope, slug: "mera-doctor" },
  { n: "CallaDoctors", d: "Doctor on-call · Home visit healthcare", icon: PhoneCall, slug: "calladoctors" },
  { n: "Doconnect", d: "Doctor home visit & healthcare platform", icon: HeartPulse, slug: "doconnect" },
  { n: "SK Ambulance", d: "24/7 online ambulance booking · ALS · BLS · PTA · Mumbai", icon: Siren, slug: "sk-ambulance" },
  { n: "Roy Enterprises", d: "AC repair · Installation · Gas refilling · Appliance AMC", icon: Wrench, slug: "roy-enterprises" },
  { n: "Express Kart Logistics", d: "Last-mile delivery · Warehouse hubs · Franchise · Pan-India", icon: Truck, slug: "express-kart-logistics" },
  { n: "Nagvi Elevators", d: "Elevator installation · Modernization · AMC", icon: Building2, slug: "nagvi-elevators" },
  { n: "Konet Elevator", d: "Installation · Maintenance · Modernization · 24/7 emergency", icon: Building2, slug: "konet-elevator" },
];

const team = [
  { n: "Aditi Kapoor", r: "Chief Strategist", tag: "Ex-Meta · 8y" },
  { n: "Rohan Iyer", r: "Head of Paid Media", tag: "Google Ads Certified" },
  { n: "Nisha Rao", r: "Creative Director", tag: "Ex-D&AD Judge" },
  { n: "Karthik Menon", r: "Growth Engineer", tag: "MarTech & CRM" },
];

export default function AboutPage() {
  return (
    <>
      <Seo />
      <PageHeader chapter="A · 01" title="Built at Malad. Deployed worldwide." sub="Lead Troopers is a specialist lead-generation firm operating out of WeWork Malad, Mumbai. We combine media buying, funnel engineering, and CRM-grade reporting into a single command center." />

      <section className="py-24">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-5 gap-12">
          <div className="lg:col-span-3">
            <div className="font-mono-accent text-[#F5A623]">Mission</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-black leading-tight">Turn every rupee of ad spend into a measurable line on your P&amp;L.</h2>
            <p className="mt-6 text-white/70 leading-relaxed">We started Lead Troopers because we were tired of watching marketing budgets vanish into vanity metrics. Our operating principle is simple: if a campaign can't be tied to pipeline within 14 days, it's cut. We've operated with that discipline across 200+ campaigns since 2022.</p>
          </div>
          <div className="lg:col-span-2 glass rounded-2xl p-7">
            <div className="font-mono-accent text-white/60">Values · Non-negotiable</div>
            <ul className="mt-5 space-y-4">
              {[
                ["01","Radical Transparency","Live dashboards. Every metric explained."],
                ["02","Speed over Perfection","Ship in 48h, iterate in 24."],
                ["03","Client-First Economics","We win when you win. Period."],
              ].map(([n,t,d]) => (
                <li key={n} className="flex gap-4">
                  <span className="font-display text-2xl font-black text-[#F5A623] w-8">{n}</span>
                  <div>
                    <div className="font-display text-lg font-black">{t}</div>
                    <div className="text-sm text-white/60">{d}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-16 border-y border-white/10">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="flex items-end justify-between flex-wrap gap-6 mb-10">
            <h2 className="font-display text-3xl md:text-5xl font-black">The Troop.</h2>
            <a href="/contact" className="hover-line text-sm text-white/70">Join our Troop →</a>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {team.map((m, i) => (
              <div key={i} className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-br from-[#1E3A5F] to-[#0A1628]">
                <div className="absolute inset-0 opacity-70 group-hover:opacity-100 transition-opacity" style={{ background: "radial-gradient(circle at 30% 30%, rgba(245,166,35,0.25), transparent 60%)" }} />
                <div className="absolute inset-0 flex flex-col justify-end p-5">
                  <div className="font-mono-accent text-white/60">{m.tag}</div>
                  <div className="mt-1 font-display text-xl font-black">{m.n}</div>
                  <div className="text-white/60 text-sm">{m.r}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PartnerBadges />

      <section className="py-24 border-t border-white/10">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="flex items-end justify-between flex-wrap gap-6 mb-10">
            <div>
              <div className="font-mono-accent text-[#F5A623]">Featured Clients</div>
              <h2 className="mt-3 font-display text-3xl md:text-5xl font-black">Missions in production.</h2>
            </div>
            <a href="/case-studies" className="hover-line text-sm text-white/70">See all case studies →</a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredClients.map((c) => {
              const Icon = c.icon;
              return (
                <a key={c.n} href={`/case-studies/${c.slug}`} data-testid={`featured-client-${c.slug}`} className="group glass rounded-2xl p-6 hover:border-[#F5A623]/40 transition-colors">
                  <Icon className="h-7 w-7 text-[#F5A623]" />
                  <div className="mt-5 font-display text-xl font-black">{c.n}</div>
                  <p className="mt-2 text-sm text-white/65 leading-relaxed">{c.d}</p>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs text-white/70 group-hover:text-[#F5A623]">Read the mission →</div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid md:grid-cols-2 gap-10">
          <div>
            <div className="font-mono-accent text-[#F5A623]">Command Center</div>
            <h3 className="mt-3 font-display text-3xl md:text-4xl font-black leading-tight">WeWork Malad, Mumbai.</h3>
            <ul className="mt-6 space-y-3 text-white/80">
              <li className="flex gap-3"><MapPin className="h-4 w-4 mt-1 text-[#F5A623]" /> WeWork Malad, MH, India — 400064</li>
              <li className="flex gap-3"><Phone className="h-4 w-4 mt-1 text-[#F5A623]" /> +91 9594260575</li>
              <li className="flex gap-3"><Mail className="h-4 w-4 mt-1 text-[#F5A623]" /> hello@leadtroopers.com</li>
            </ul>
          </div>
          <div className="rounded-2xl overflow-hidden border border-white/10 aspect-video">
            <iframe title="WeWork Malad Map" src="https://maps.google.com/maps?q=WeWork%20Malad%20Mumbai&t=&z=13&ie=UTF8&iwloc=&output=embed" className="w-full h-full grayscale" loading="lazy" />
          </div>
        </div>
      </section>
    </>
  );
}
