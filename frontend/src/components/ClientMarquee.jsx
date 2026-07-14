import { SiGoogle, SiMeta, SiShopify, SiHubspot, SiZoho, SiStripe, SiIntercom, SiMailchimp, SiTiktok, SiInstagram, SiYoutube } from "react-icons/si";
import Marquee from "react-fast-marquee";
import { Stethoscope, PhoneCall, HeartPulse, Building2, Wrench, Truck, Siren } from "lucide-react";

const clients = [
  { name: "Mera Doctor", tag: "Home visits · Ambulance · Labs · ECG & X-Ray", icon: Stethoscope },
  { name: "CallaDoctors", tag: "Doctor on-call · Andheri West · 24/7", icon: PhoneCall },
  { name: "Doconnect", tag: "Home visits · 11 Mumbai neighbourhoods", icon: HeartPulse },
  { name: "SK Ambulance", tag: "24/7 online ambulance booking · Mumbai", icon: Siren },
  { name: "Roy Enterprises", tag: "AC repair · Installation · AMC · Appliance", icon: Wrench },
  { name: "Express Kart Logistics", tag: "Last-mile · Warehouse · Franchise · Pan-India", icon: Truck },
  { name: "Nagvi Elevators", tag: "Installation · AMC · Modernization", icon: Building2 },
  { name: "Konet Elevator", tag: "Installation · Maintenance · Modernization · Mumbai", icon: Building2 },
  { name: "Lilawati Diagnostics", tag: "Lab tests · Home collection", icon: Stethoscope },
  { name: "TechFlow", tag: "B2B SaaS", icon: HeartPulse },
  { name: "BuildRight Realty", tag: "Real estate", icon: Building2 },
  { name: "StyleMart", tag: "D2C e-commerce", icon: HeartPulse },
];

const partners = [
  { I: SiGoogle, n: "Google" },
  { I: SiMeta, n: "Meta" },
  { I: SiShopify, n: "Shopify" },
  { I: SiHubspot, n: "HubSpot" },
  { I: SiZoho, n: "Zoho" },
  { I: SiStripe, n: "Stripe" },
  { I: SiIntercom, n: "Intercom" },
  { I: SiMailchimp, n: "Mailchimp" },
  { I: SiTiktok, n: "TikTok" },
  { I: SiInstagram, n: "Instagram" },
  { I: SiYoutube, n: "YouTube" },
];

export default function ClientMarquee() {
  return (
    <section className="relative py-14 border-y border-white/10 bg-[#0A1628]">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10 mb-6 flex items-center justify-between">
        <div className="font-mono-accent text-white/50">Trusted by 200+ brands</div>
        <div className="hidden md:block text-xs text-white/40">Ops. Since 2022 → Present</div>
      </div>

      <div className="relative marquee-fade">
        <Marquee gradient={false} speed={38} pauseOnHover>
          {clients.concat(clients).map((c, i) => {
            const Icon = c.icon;
            return (
              <div key={i} className="mx-6 flex items-center gap-3 px-5 py-3 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur-sm">
                <Icon className="h-5 w-5 text-[#F5A623] shrink-0" />
                <div>
                  <div className="font-display text-lg font-black leading-none">{c.name}</div>
                  <div className="font-mono-accent text-white/50 text-[10px] mt-0.5">{c.tag}</div>
                </div>
              </div>
            );
          })}
        </Marquee>
      </div>

      <div className="relative marquee-fade mt-8 opacity-70">
        <Marquee gradient={false} speed={22} direction="right" pauseOnHover>
          {partners.concat(partners).map((L, i) => (
            <div key={i} className="mx-8 flex items-center gap-2 text-white/45 hover:text-white transition-colors">
              <L.I className="h-5 w-5" aria-label={L.n} />
              <span className="font-display text-lg">{L.n}</span>
            </div>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
