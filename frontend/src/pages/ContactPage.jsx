import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, MapPin, Phone, Mail, Clock, MessageCircle, ArrowUpRight } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Seo from "@/components/Seo";
import { CONTACT } from "@/constants/testIds";
import { createLead } from "@/lib/api";
import { capture } from "@/lib/analytics";
import { toast, Toaster } from "sonner";

const budgets = ["Under ₹50k / mo", "₹50k – ₹1L / mo", "₹1L – ₹3L / mo", "₹3L – ₹10L / mo", "₹10L+ / mo"];
const services = ["Google Ads", "Meta / Facebook Ads", "LinkedIn Lead Gen", "Web Development", "App Development", "Local SEO", "Landing Page Design", "Email Marketing", "SEO & Content", "Other"];

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "+91 ", company: "", budget: "", service: "", message: "", website: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (form.phone.replace(/\D/g, "").length < 8) e.phone = "Enter a valid phone";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await createLead(form);
      capture("lead_submitted", { service: form.service || "unspecified", budget: form.budget || "unspecified" });
      setDone(true);
      toast.success("Mission received. We'll be in touch within 24 hours.");
    } catch (err) {
      if (err?.response?.status === 429) {
        toast.error("Too many submissions. Please try again in a bit.");
      } else {
        toast.error("Could not send. Please try again or call us directly.");
      }
    } finally { setLoading(false); }
  };

  return (
    <>
      <Seo />
      <Toaster theme="dark" richColors position="top-right" />
      <PageHeader kicker="Contact" title="Send a brief. Receive a battle plan." sub="Tell us about your product, your goals and your current funnel. A senior strategist will reply within 24 hours — usually much faster." />

      <section className="py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {done ? (
                <motion.div key="ok" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} data-testid={CONTACT.success} className="glass-strong rounded-2xl p-10 text-center">
                  <div className="mx-auto h-14 w-14 rounded-full bg-[#00D4AA] flex items-center justify-center text-[#0A1628]"><Check className="h-7 w-7" strokeWidth={3} /></div>
                  <h3 className="mt-6 font-display text-3xl font-black">Mission received.</h3>
                  <p className="mt-3 text-white/70 max-w-md mx-auto">Your brief is on our command deck. Expect a personal note from a strategist within 24 hours. In the meantime, feel free to book a slot directly.</p>
                </motion.div>
              ) : (
                <motion.form key="form" data-testid={CONTACT.form} onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-strong rounded-2xl p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[
                    ["name","Name","text", CONTACT.name],
                    ["email","Work Email","email", CONTACT.email],
                    ["phone","Phone","tel", CONTACT.phone],
                    ["company","Company","text", CONTACT.company],
                  ].map(([k, label, type, tid]) => (
                    <label key={k} className="block">
                      <span className="font-mono-accent text-white/60">{label}</span>
                      <input
                        data-testid={tid}
                        value={form[k]}
                        onChange={(e) => update(k, e.target.value)}
                        type={type}
                        className={`mt-2 w-full rounded-lg bg-[#0A1628] border ${errors[k] ? "border-red-400" : "border-white/15"} focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/30 px-4 py-3 text-white placeholder:text-white/30`}
                        placeholder={label}
                      />
                      {errors[k] && <span className="mt-1 block text-xs text-red-300">{errors[k]}</span>}
                    </label>
                  ))}
                  <label className="block md:col-span-2">
                    <span className="font-mono-accent text-white/60">Service Interest</span>
                    <select
                      data-testid="contact-service"
                      value={form.service}
                      onChange={(e) => update("service", e.target.value)}
                      className="mt-2 w-full rounded-lg bg-[#0A1628] border border-white/15 focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/30 px-4 py-3 text-white"
                    >
                      <option value="">Select a service…</option>
                      {services.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                  <label className="block md:col-span-2">
                    <span className="font-mono-accent text-white/60">Monthly Budget</span>
                    <select
                      data-testid={CONTACT.budget}
                      value={form.budget}
                      onChange={(e) => update("budget", e.target.value)}
                      className="mt-2 w-full rounded-lg bg-[#0A1628] border border-white/15 focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/30 px-4 py-3 text-white"
                    >
                      <option value="">Select a range…</option>
                      {budgets.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </label>
                  <label className="block md:col-span-2">
                    <span className="font-mono-accent text-white/60">Brief</span>
                    <textarea
                      data-testid={CONTACT.message}
                      value={form.message}
                      onChange={(e) => update("message", e.target.value)}
                      rows={5}
                      className="mt-2 w-full rounded-lg bg-[#0A1628] border border-white/15 focus:border-[#F5A623] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/30 px-4 py-3 text-white placeholder:text-white/30"
                      placeholder="Tell us about your product, current funnel, goals, timeline…"
                    />
                  </label>
                  {/* honeypot — real users leave this empty */}
                  <input type="text" name="website" value={form.website} onChange={(e) => update("website", e.target.value)} tabIndex="-1" autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: "-9999px", opacity: 0, pointerEvents: "none", height: 0, width: 0 }} />
                  <button
                    data-testid={CONTACT.submit}
                    disabled={loading}
                    className="md:col-span-2 btn-magnetic inline-flex items-center justify-center gap-2 rounded-full bg-[#F5A623] px-6 py-4 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800] disabled:opacity-70"
                  >
                    {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Deploying…</> : "Deploy Mission Brief →"}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="glass rounded-2xl p-7">
              <div className="font-mono-accent text-[#F5A623]">Command Center</div>
              <ul className="mt-4 space-y-3 text-white/85 text-sm">
                <li className="flex gap-3"><MapPin className="h-4 w-4 mt-1 text-[#F5A623]" /> WeWork Malad, Mumbai, MH 400064</li>
                <li className="flex gap-3"><Phone className="h-4 w-4 mt-1 text-[#F5A623]" /> <a className="hover-line" href="tel:+919594260575">+91 95942 60575</a></li>
                <li className="flex gap-3"><Mail className="h-4 w-4 mt-1 text-[#F5A623]" /> <a className="hover-line" href="mailto:hello@leadtroopers.com">hello@leadtroopers.com</a></li>
                <li className="flex gap-3"><Clock className="h-4 w-4 mt-1 text-[#F5A623]" /> Mon–Sat · 9 AM – 8 PM IST</li>
              </ul>
            </div>
            <div className="rounded-2xl overflow-hidden border border-white/10 aspect-video">
              <iframe title="Map" src="https://maps.google.com/maps?q=WeWork%20Malad%20Mumbai&t=&z=13&ie=UTF8&iwloc=&output=embed" className="w-full h-full grayscale" loading="lazy" />
            </div>
            <div className="glass rounded-2xl p-6">
              <div className="font-mono-accent text-[#F5A623]">Book a Strategy Call</div>
              <p className="mt-2 text-sm text-white/70">Skip the form. Ping us on WhatsApp and pick a 30-minute slot.</p>
              <a
                data-testid="contact-whatsapp-cta"
                href="https://wa.me/919594260575?text=Hi%20Lead%20Troopers%2C%20I%27d%20like%20to%20book%20a%2030-minute%20strategy%20call."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => capture("contact_whatsapp_click", { source: "contact-page" })}
                className="mt-4 group inline-flex items-center gap-3 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#0A1628] hover:bg-[#1FBF5B] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Message us on WhatsApp
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <div className="mt-4 flex items-center gap-3 text-xs text-white/50">
                <span className="inline-flex h-2 w-2 rounded-full bg-[#00D4AA] shadow-[0_0_10px_#00D4AA]" />
                Typical reply time: <b className="text-white/80">under 10 minutes</b> (Mon–Sat, 9 AM–8 PM IST)
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
