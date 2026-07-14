import { motion } from "framer-motion";
import PageHeader from "@/components/PageHeader";
import NewsletterForm from "@/components/NewsletterForm";
import Seo from "@/components/Seo";
import { CheckCircle2, Mail, Zap, Target } from "lucide-react";

const perks = [
  { icon: Zap, t: "Fresh tactics, bi-weekly", d: "Real campaigns we've deployed — CTR uplifts, funnel structure, ad copy that converts. No AI-generated fluff." },
  { icon: Target, t: "Industry teardowns", d: "Deep dives on real client wins from healthcare, SaaS, real estate and e-commerce — with the numbers that matter." },
  { icon: Mail, t: "Zero spam. Unsubscribe in one click", d: "You control the roster. Reply 'unsubscribe' any time and you're out." },
];

export default function NewsletterPage() {
  return (
    <>
      <Seo />
      <PageHeader kicker="Newsletter · Field Notes" title="Get the playbook we deploy for real clients." sub="Fortnightly lead-generation, SEO and paid media briefs — straight from live campaigns. No filler." />

      <section className="py-14">
        <div className="mx-auto max-w-[1000px] px-6 lg:px-10">
          <div className="glass-strong rounded-3xl p-8 md:p-12">
            <div className="max-w-lg">
              <div className="font-mono-accent text-[#F5A623]">Enlist</div>
              <h2 className="mt-2 font-display text-3xl md:text-4xl font-black leading-tight">Command-deck intel. In your inbox.</h2>
              <p className="mt-4 text-white/70">Drop your email. We'll send a welcome brief today and a mission update every other Tuesday.</p>
              <div className="mt-6 max-w-md">
                <NewsletterForm variant="compact" source="newsletter-page" placeholder="you@company.com" />
              </div>
              <ul className="mt-6 space-y-2 text-sm text-white/60">
                {["No ads · no reselling · no partner blasts","Read time: ~4 min","Written by working operators, not marketers"].map((t) => (
                  <li key={t} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#00D4AA]" /> {t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 border-t border-white/10">
        <div className="mx-auto max-w-[1200px] px-6 lg:px-10 grid md:grid-cols-3 gap-6">
          {perks.map(({ icon: Ic, t, d }, i) => (
            <motion.div
              key={t}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="glass rounded-2xl p-6"
            >
              <div className="h-10 w-10 rounded-lg bg-[#F5A623]/15 text-[#F5A623] flex items-center justify-center"><Ic className="h-5 w-5" /></div>
              <div className="mt-4 font-display text-lg font-black">{t}</div>
              <p className="mt-2 text-sm text-white/70 leading-relaxed">{d}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  );
}
