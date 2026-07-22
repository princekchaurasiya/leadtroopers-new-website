import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Radio, ChevronDown } from "lucide-react";
import { NAV } from "@/constants/testIds";
import { SERVICES } from "@/data/services";

const links = [
  { to: "/", label: "Home", tid: NAV.linkHome },
  { to: "/about", label: "About", tid: NAV.linkAbout },
  { to: "/case-studies", label: "Case Studies", tid: NAV.linkCases },
  { to: "/products", label: "Products", tid: NAV.linkProducts },
  { to: "/blog", label: "Journal", tid: NAV.linkBlog },
  { to: "/contact", label: "Contact", tid: NAV.linkContact },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [srvOpen, setSrvOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setOpen(false); setSrvOpen(false); }, [pathname]);

  return (
    <header
      data-testid={NAV.root}
      className={`fixed top-0 left-0 right-0 z-40 transition-[background,border-color,backdrop-filter] duration-300 ${
        scrolled ? "backdrop-blur-xl bg-[#0A1628]/80 border-b border-white/10" : "bg-transparent border-b border-transparent"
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

        <nav className="hidden lg:flex items-center gap-7">
          <NavLink to="/" data-testid={NAV.linkHome} end className={({ isActive }) => `hover-line text-sm font-medium ${isActive ? "text-[#F5A623]" : "text-white/80 hover:text-white"}`}>Home</NavLink>
          <NavLink to="/about" data-testid={NAV.linkAbout} className={({ isActive }) => `hover-line text-sm font-medium ${isActive ? "text-[#F5A623]" : "text-white/80 hover:text-white"}`}>About</NavLink>

          <div className="relative" onMouseEnter={() => setSrvOpen(true)} onMouseLeave={() => setSrvOpen(false)}>
            <NavLink to="/services" data-testid={NAV.linkServices} className={({ isActive }) => `hover-line inline-flex items-center gap-1 text-sm font-medium ${isActive ? "text-[#F5A623]" : "text-white/80 hover:text-white"}`}>
              Services <ChevronDown className="h-3.5 w-3.5" />
            </NavLink>
            <AnimatePresence>
              {srvOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                  className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[640px] rounded-2xl border border-white/10 bg-[#0A1628]/95 backdrop-blur-xl p-3 shadow-2xl"
                >
                  <div className="grid grid-cols-2 gap-1">
                    {SERVICES.map((s) => {
                      const Icon = s.icon;
                      return (
                        <Link key={s.slug} to={`/services/${s.slug}`} data-testid={`nav-service-${s.slug}`} className="flex items-start gap-3 rounded-lg px-3 py-2.5 hover:bg-white/5">
                          <Icon className="h-5 w-5 text-[#F5A623] mt-0.5 shrink-0" />
                          <div>
                            <div className="font-display text-sm font-black">{s.title}</div>
                            <div className="text-xs text-white/55 leading-tight">{s.short}</div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="mt-1 border-t border-white/10 px-3 py-2 flex items-center justify-between">
                    <span className="font-mono-accent text-white/50">All services</span>
                    <Link to="/services" className="text-xs text-[#F5A623]">View all →</Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/case-studies" data-testid={NAV.linkCases} className={({ isActive }) => `hover-line text-sm font-medium ${isActive ? "text-[#F5A623]" : "text-white/80 hover:text-white"}`}>Case Studies</NavLink>
          <NavLink to="/products" data-testid={NAV.linkProducts} className={({ isActive }) => `hover-line text-sm font-medium ${isActive ? "text-[#F5A623]" : "text-white/80 hover:text-white"}`}>Products</NavLink>
          <NavLink to="/blog" data-testid={NAV.linkBlog} className={({ isActive }) => `hover-line text-sm font-medium ${isActive ? "text-[#F5A623]" : "text-white/80 hover:text-white"}`}>Journal</NavLink>
          <NavLink to="/contact" data-testid={NAV.linkContact} className={({ isActive }) => `hover-line text-sm font-medium ${isActive ? "text-[#F5A623]" : "text-white/80 hover:text-white"}`}>Contact</NavLink>
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link to="/contact" data-testid={NAV.ctaBook} className="btn-magnetic inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800]">
            Deploy a Campaign
            <span aria-hidden>→</span>
          </Link>
        </div>

        <button data-testid={NAV.mobileToggle} onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-white">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div data-testid={NAV.mobileMenu} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25, ease: "easeOut" }} className="lg:hidden border-t border-white/10 bg-[#0A1628]/95 backdrop-blur-xl">
            <div className="px-6 py-6 flex flex-col gap-4 max-h-[80vh] overflow-y-auto">
              <NavLink to="/" end className={({ isActive }) => `text-lg font-display ${isActive ? "text-[#F5A623]" : "text-white/80"}`}>Home</NavLink>
              <NavLink to="/about" className={({ isActive }) => `text-lg font-display ${isActive ? "text-[#F5A623]" : "text-white/80"}`}>About</NavLink>
              <details>
                <summary className="text-lg font-display text-white/80 cursor-pointer list-none flex items-center justify-between">Services <ChevronDown className="h-4 w-4" /></summary>
                <div className="mt-3 pl-3 flex flex-col gap-2">
                  <Link to="/services" className="text-sm text-[#F5A623]">All services</Link>
                  {SERVICES.map((s) => (
                    <Link key={s.slug} to={`/services/${s.slug}`} className="text-sm text-white/70">{s.title}</Link>
                  ))}
                </div>
              </details>
              <NavLink to="/case-studies" className={({ isActive }) => `text-lg font-display ${isActive ? "text-[#F5A623]" : "text-white/80"}`}>Case Studies</NavLink>
              <NavLink to="/products" className={({ isActive }) => `text-lg font-display ${isActive ? "text-[#F5A623]" : "text-white/80"}`}>Products</NavLink>
              <NavLink to="/blog" className={({ isActive }) => `text-lg font-display ${isActive ? "text-[#F5A623]" : "text-white/80"}`}>Journal</NavLink>
              <NavLink to="/contact" className={({ isActive }) => `text-lg font-display ${isActive ? "text-[#F5A623]" : "text-white/80"}`}>Contact</NavLink>
              <Link to="/contact" className="mt-2 inline-flex items-center justify-center rounded-full bg-[#F5A623] px-5 py-3 text-sm font-semibold text-[#0A1628]">Deploy a Campaign →</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
