import { SiGoogle, SiMeta, SiShopify, SiHubspot, SiZendesk, SiZoho, SiNotion, SiIntercom, SiMailchimp, SiAsana, SiStripe, SiTiktok, SiInstagram, SiYoutube, SiGoogleads } from "react-icons/si";
import Marquee from "react-fast-marquee";

const logos = [
  { I: SiGoogle, n: "Google" },
  { I: SiMeta, n: "Meta" },
  { I: SiShopify, n: "Shopify" },
  { I: SiHubspot, n: "HubSpot" },
  { I: SiGoogleads, n: "Google Ads" },
  { I: SiZendesk, n: "Zendesk" },
  { I: SiZoho, n: "Zoho" },
  { I: SiNotion, n: "Notion" },
  { I: SiIntercom, n: "Intercom" },
  { I: SiMailchimp, n: "Mailchimp" },
  { I: SiAsana, n: "Asana" },
  { I: SiStripe, n: "Stripe" },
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
        <Marquee gradient={false} speed={40} pauseOnHover>
          {logos.concat(logos).map((L, i) => (
            <div key={i} className="mx-10 flex items-center gap-3 text-white/50 hover:text-white transition-colors">
              <L.I className="h-7 w-7" aria-label={L.n} />
              <span className="font-display text-2xl">{L.n}</span>
            </div>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
