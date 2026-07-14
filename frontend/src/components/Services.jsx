import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SERVICES } from "@/data/services";

function TiltCard({ children }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-40, 40], [8, -8]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(x, [-40, 40], [-8, 8]), { stiffness: 200, damping: 20 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left - r.width / 2);
    y.set(e.clientY - r.top - r.height / 2);
  };
  const onLeave = () => { x.set(0); y.set(0); };
  return (
    <motion.div onMouseMove={onMove} onMouseLeave={onLeave} style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} className="will-change-transform h-full">
      {children}
    </motion.div>
  );
}

export default function Services() {
  return (
    <section id="services" className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex items-end justify-between gap-8 mb-14 flex-wrap">
          <div>
            <div className="font-mono-accent text-[#F5A623]">Chapter · 02</div>
            <h2 className="mt-3 font-display text-4xl md:text-6xl font-black leading-[0.95]">Our Arsenal.</h2>
          </div>
          <p className="max-w-md text-white/70">Nine weapons. One command center. Deployed together for compounding results — never scattered, never generic.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {SERVICES.map((s, i) => {
            const Icon = s.icon;
            return (
              <TiltCard key={s.slug}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.6, delay: (i % 3) * 0.06 }}
                  className="group relative glass rounded-2xl p-7 h-full overflow-hidden hover:border-[#F5A623]/40 transition-colors flex flex-col"
                >
                  <div className="flex items-start justify-between">
                    <span className="font-mono-accent text-white/40">{s.code}</span>
                    <ArrowUpRight className="h-5 w-5 text-white/40 group-hover:text-[#F5A623] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <Icon className="mt-6 h-8 w-8 text-[#F5A623]" />
                  <h3 className="mt-6 font-display text-2xl font-black">{s.title}</h3>
                  <p className="mt-3 text-sm text-white/65 leading-relaxed flex-1">{s.short}</p>
                  <Link to={`/services/${s.slug}`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white group-hover:text-[#F5A623]">
                    Explore Service <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <div className="pointer-events-none absolute -right-16 -bottom-16 h-40 w-40 rounded-full bg-[#F5A623]/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
