import { Link } from "react-router-dom";
import { Phone, Send } from "lucide-react";
import { STICKY } from "@/constants/testIds";

export default function MobileStickyCta() {
  return (
    <div data-testid={STICKY.root} className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-[#0A1628]/95 backdrop-blur-xl">
      <div className="grid grid-cols-2">
        <a data-testid={STICKY.call} href="tel:+919594260575" className="flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white border-r border-white/10">
          <Phone className="h-4 w-4 text-[#F5A623]" /> Call
        </a>
        <Link data-testid={STICKY.quote} to="/contact" className="flex items-center justify-center gap-2 py-3 text-sm font-semibold text-[#0A1628] bg-[#F5A623]">
          <Send className="h-4 w-4" /> Get a Quote
        </Link>
      </div>
    </div>
  );
}
