import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { PhoneCall, ArrowUpRight } from "lucide-react";

export default function CtaBanner() {
  return (
    <section className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1E3A5F] via-[#0f1d34] to-[#0A1628] p-10 md:p-16"
        >
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#F5A623]/20 blur-3xl" />
          <div className="absolute -left-32 -bottom-32 h-96 w-96 rounded-full bg-[#00D4AA]/10 blur-3xl" />
          <div className="relative grid md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="font-mono-accent text-[#F5A623]">Chapter · 07</div>
              <h3 className="mt-3 font-display text-4xl md:text-6xl font-black leading-[0.95] text-balance">Ready to deploy your lead generation?</h3>
              <p className="mt-5 text-white/70 max-w-lg">Book a free strategy call. No commitments. Just a 30-minute conversation with a senior strategist about your funnel.</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/contact" className="btn-magnetic inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-6 py-3.5 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800]">
                  Schedule Your Call <ArrowUpRight className="h-4 w-4" />
                </Link>
                <a href="tel:+919594260575" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white hover:border-white/50">
                  <PhoneCall className="h-4 w-4 text-[#F5A623]" /> +91 95942 60575
                </a>
              </div>
            </div>
            <div className="glass-strong rounded-2xl p-6 md:p-8">
              <div className="font-mono-accent text-white/60">What you get in the 30-min call</div>
              <ul className="mt-4 space-y-3 text-white/85 text-sm">
                <li>• Funnel audit + quick-win recommendations</li>
                <li>• Realistic lead volume & CPL projection</li>
                <li>• Custom channel mix for your ICP</li>
                <li>• Written strategy summary within 48h</li>
              </ul>
              <div className="mt-6 pt-6 border-t border-white/10 text-xs text-white/50 font-mono-accent">No obligations · No pitch decks · No fluff</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
