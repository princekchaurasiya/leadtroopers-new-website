import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Radio } from "lucide-react";
import { NAV } from "@/constants/testIds";

const links = [
  { to: "/", label: "Home", tid: NAV.linkHome },
  { to: "/about", label: "About", tid: NAV.linkAbout },
  { to: "/services", label: "Services", tid: NAV.linkServices },
  { to: "/case-studies", label: "Case Studies", tid: NAV.linkCases },
  { to: "/healthcare-leads", label: "Healthcare", tid: NAV.linkHealthcare },
  { to: "/blog", label: "Journal", tid: NAV.linkBlog },
  { to: "/contact", label: "Contact", tid: NAV.linkContact },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <header
      data-testid={NAV.root}
      className={`fixed top-0 left-0 right-0 z-40 transition-[background,border-color,backdrop-filter] duration-300 ${
        scrolled ? "backdrop-blur-xl bg-[#0A1628]/70 border-b border-white/10" : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10 h-[72px] flex items-center justify-between">
        <Link to="/" data-testid={NAV.logo} className="flex items-center gap-2 group">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-md bg-[#F5A623] text-[#0A1628]">
            <Radio className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <span className="font-display text-[1.15rem] font-black tracking-tight">
            Lead <span className="text-[#F5A623]">Troopers</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-8">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              data-testid={l.tid}
              className={({ isActive }) =>
                `hover-line text-sm font-medium ${isActive ? "text-[#F5A623]" : "text-white/80 hover:text-white"}`
              }
              end={l.to === "/"}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link
            to="/contact"
            data-testid={NAV.ctaBook}
            className="btn-magnetic inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800]"
          >
            Deploy a Campaign
            <span aria-hidden>→</span>
          </Link>
        </div>

        <button
          data-testid={NAV.mobileToggle}
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-white"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            data-testid={NAV.mobileMenu}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="lg:hidden border-t border-white/10 bg-[#0A1628]/95 backdrop-blur-xl"
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  data-testid={l.tid + "-mobile"}
                  end={l.to === "/"}
                  className={({ isActive }) =>
                    `text-lg font-display ${isActive ? "text-[#F5A623]" : "text-white/80"}`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <Link
                to="/contact"
                className="mt-2 inline-flex items-center justify-center rounded-full bg-[#F5A623] px-5 py-3 text-sm font-semibold text-[#0A1628]"
              >
                Deploy a Campaign →
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
