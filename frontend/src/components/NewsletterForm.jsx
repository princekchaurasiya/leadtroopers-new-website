import { useState } from "react";
import { Send, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { subscribeNewsletter } from "@/lib/api";
import { capture } from "@/lib/analytics";

/**
 * Inline newsletter subscribe form.
 * @param {"compact"|"stacked"} variant - `compact` for footer (single row), `stacked` for sidebars
 * @param {string} source - analytics/db source label (e.g. "footer", "blog-sidebar", "newsletter-page")
 * @param {string} placeholder
 */
export default function NewsletterForm({ variant = "stacked", source = "footer", placeholder = "you@company.com" }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || loading) return;
    setLoading(true);
    try {
      const data = await subscribeNewsletter({ email, source, website });
      if (data.subscribed && data.already_subscribed) {
        toast.info("You're already on the roster — keep an eye on your inbox.");
      } else {
        toast.success("Enlisted. Check your inbox for a confirmation.");
      }
      capture("newsletter_subscribed", { source, already: !!data.already_subscribed });
      setDone(true);
      setEmail("");
    } catch (err) {
      const status = err?.response?.status;
      const msg = status === 429 ? "Too many attempts. Try again in a few minutes." : (err?.response?.data?.detail || "Subscribe failed. Please try again.");
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div data-testid={`newsletter-success-${source}`} className="inline-flex items-center gap-2 text-sm text-[#00D4AA]">
        <CheckCircle2 className="h-4 w-4" /> You're enlisted.
      </div>
    );
  }

  const inputCls = "w-full rounded-full bg-[#0A1628] border border-white/15 focus:border-[#F5A623] focus:outline-none px-4 py-2.5 text-sm text-white placeholder:text-white/40";
  const btnCls = "inline-flex items-center justify-center gap-2 rounded-full bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800] disabled:opacity-60";

  if (variant === "compact") {
    return (
      <form onSubmit={submit} data-testid={`newsletter-form-${source}`} className="flex flex-col sm:flex-row gap-2 w-full">
        <input aria-label="email" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />
        <input
          data-testid={`newsletter-email-${source}`}
          type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder} className={inputCls}
        />
        <button data-testid={`newsletter-submit-${source}`} disabled={loading} className={btnCls}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-3.5 w-3.5" /> Subscribe</>}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={submit} data-testid={`newsletter-form-${source}`} className="space-y-3 w-full">
      <input aria-label="email" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />
      <input
        data-testid={`newsletter-email-${source}`}
        type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder={placeholder} className={inputCls}
      />
      <button data-testid={`newsletter-submit-${source}`} disabled={loading} className={`${btnCls} w-full`}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-3.5 w-3.5" /> Subscribe</>}
      </button>
    </form>
  );
}
