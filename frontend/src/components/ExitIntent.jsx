import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { X, Gift } from "lucide-react";
import { capture } from "@/lib/analytics";

const STORAGE_KEY = "lt_exit_intent_seen";

export default function ExitIntent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(max-width: 768px)").matches) return;
    if (sessionStorage.getItem(STORAGE_KEY)) return;

    const onLeave = (e) => {
      if (e.clientY <= 0 && !sessionStorage.getItem(STORAGE_KEY)) {
        sessionStorage.setItem(STORAGE_KEY, "1");
        setOpen(true);
        capture("exit_intent_shown");
      }
    };
    document.addEventListener("mouseleave", onLeave);
    return () => document.removeEventListener("mouseleave", onLeave);
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center px-6 bg-black/70 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 240, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            data-testid="exit-intent-modal"
            className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-gradient-to-br from-[#1E3A5F] via-[#0f1d34] to-[#0A1628] p-8 md:p-10 shadow-2xl"
          >
            <button aria-label="Close" onClick={() => setOpen(false)} className="absolute top-3 right-3 h-9 w-9 flex items-center justify-center rounded-full border border-white/10 text-white/60 hover:text-white">
              <X className="h-4 w-4" />
            </button>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F5A623]/15 border border-[#F5A623]/30 px-3 py-1 font-mono-accent text-[#F5A623]">
              <Gift className="h-3.5 w-3.5" /> Limited offer
            </div>
            <h3 className="mt-5 font-display text-3xl md:text-4xl font-black leading-tight">Wait — free funnel audit.</h3>
            <p className="mt-4 text-white/75">Before you go, grab a 30-minute audit with a senior strategist. We'll show you exactly where your lead flow is leaking budget. No pitch. Just insight.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/contact"
                onClick={() => { capture("exit_intent_cta_click"); setOpen(false); }}
                className="btn-magnetic inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-5 py-3 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800]"
              >
                Claim Free Audit →
              </Link>
              <button onClick={() => setOpen(false)} className="rounded-full border border-white/15 px-5 py-3 text-sm text-white/80 hover:border-white/40">
                Maybe later
              </button>
            </div>
            <div className="mt-6 font-mono-accent text-white/40 text-[10px]">Only shown once per session</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
