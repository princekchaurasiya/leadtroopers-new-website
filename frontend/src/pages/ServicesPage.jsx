import PageHeader from "@/components/PageHeader";
import Services from "@/components/Services";
import Pricing from "@/components/Pricing";
import CtaBanner from "@/components/CtaBanner";

const details = [
  { code: "01", t: "Meta & Google Ads", d: "Full-funnel PPC — prospecting, retargeting, lookalikes, LTV bidding. Weekly creative refresh cadence.", deliver: ["Campaign structure audit", "Creative production (5–8 concepts / mo)", "Daily bid & budget monitoring", "Weekly performance reports"] },
  { code: "02", t: "LinkedIn Lead Gen", d: "Sales Navigator lists, InMail sequencing, and thought-leadership content that opens B2B doors.", deliver: ["ICP + persona mapping", "Sales Nav list building", "InMail + connection sequences", "Meeting-booking flows"] },
  { code: "03", t: "Landing Page Design", d: "Conversion-first pages engineered for A/B testing, page speed, and clear offer articulation.", deliver: ["Wireframe + copy", "High-fidelity design", "Dev + deployment", "A/B test roadmap"] },
  { code: "04", t: "Email Marketing", d: "Automated nurture sequences, cold outbound at scale, and lifecycle campaigns that convert.", deliver: ["Sequence design", "Copywriting", "Deliverability setup", "Reporting dashboards"] },
  { code: "05", t: "SEO & Content", d: "Technical audits, editorial content, and local SEO with topical authority strategies.", deliver: ["Technical audit", "Editorial calendar", "On-page optimization", "Link acquisition"] },
  { code: "06", t: "CRM Integration", d: "HubSpot, Zoho, Salesforce — clean pipelines with attribution back to source.", deliver: ["CRM setup / migration", "Lead scoring", "Workflow automation", "Attribution reporting"] },
];

export default function ServicesPage() {
  return (
    <>
      <PageHeader chapter="S · 01" title="Full-spectrum lead generation." sub="Six weapons deployed as one system. Below is what you actually get when you sign on — deliverables, cadence, and outcomes." />
      <Services />
      <section className="py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid md:grid-cols-2 gap-5">
          {details.map((s) => (
            <div key={s.code} className="glass rounded-2xl p-7">
              <div className="flex items-baseline gap-4">
                <span className="font-display text-4xl font-black stroke-text">{s.code}</span>
                <h3 className="font-display text-2xl font-black">{s.t}</h3>
              </div>
              <p className="mt-3 text-white/70">{s.d}</p>
              <div className="mt-6 font-mono-accent text-white/50">Deliverables</div>
              <ul className="mt-3 space-y-2 text-white/85 text-sm">
                {s.deliver.map((d) => <li key={d}>· {d}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <Pricing />
      <CtaBanner />
    </>
  );
}
