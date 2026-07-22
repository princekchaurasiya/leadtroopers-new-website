import { motion } from "framer-motion";
import { Nfc, Star, Shield, Sparkles, LineChart } from "lucide-react";

const icons = [Nfc, Star, Shield, Sparkles, LineChart];

export default function ProductHowItWorks({ steps }) {
  return (
    <section className="relative py-24 lg:py-32 border-y border-white/10">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="mb-16 max-w-3xl">
          <div className="font-mono-accent text-[#F5A623]">Process</div>
          <h2 className="mt-3 font-display text-4xl md:text-6xl font-black leading-[0.95]">
            How It Works
          </h2>
        </div>

        <ol className="relative border-l border-white/10 ml-6">
          {steps.map((s, i) => {
            const Icon = icons[i] || Nfc;
            return (
              <motion.li
                key={s.n}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: i * 0.08 }}
                className="relative pl-10 pb-14 last:pb-0"
              >
                <span className="absolute -left-[13px] top-1 h-6 w-6 rounded-full bg-[#0A1628] border-2 border-[#F5A623] flex items-center justify-center">
                  <span className="h-2 w-2 rounded-full bg-[#F5A623]" />
                </span>
                <div className="flex items-start gap-8 flex-wrap">
                  <div className="font-display text-7xl md:text-8xl font-black stroke-text leading-none min-w-[110px]">{s.n}</div>
                  <div className="flex-1 min-w-[260px] max-w-2xl">
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5 text-[#F5A623]" />
                      <h3 className="font-display text-2xl md:text-3xl font-black">{s.t}</h3>
                    </div>
                    <p className="mt-3 text-white/70 leading-relaxed">{s.d}</p>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
