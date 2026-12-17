import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import MobileStickyCta from "@/components/MobileStickyCta";
import SmoothScroll from "@/components/SmoothScroll";
import ExitIntent from "@/components/ExitIntent";
import HomePage from "@/pages/HomePage";
import AboutPage from "@/pages/AboutPage";
import ServicesPage from "@/pages/ServicesPage";
import ServiceDetailPage from "@/pages/ServiceDetailPage";
import CaseStudiesPage from "@/pages/CaseStudiesPage";
import CaseStudyDetailPage from "@/pages/CaseStudyDetailPage";
import HealthcareLeadsPage from "@/pages/HealthcareLeadsPage";
import BlogPage from "@/pages/BlogPage";
import BlogDetailPage from "@/pages/BlogDetailPage";
import ContactPage from "@/pages/ContactPage";
import NewsletterPage from "@/pages/NewsletterPage";
import ProductsPage from "@/pages/ProductsPage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import AdminPage from "@/pages/AdminPage";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function Layout({ hideChrome, children }) {
  return (
    <>
      {!hideChrome && <Navbar />}
      <main>{children}</main>
      {!hideChrome && <Footer />}
      {!hideChrome && <FloatingWhatsApp />}
      {!hideChrome && <MobileStickyCta />}
      {!hideChrome && <ExitIntent />}
      <div className="grain" aria-hidden />
    </>
  );
}

function resolveBasename() {
  const raw = (process.env.PUBLIC_URL || "").trim();
  if (!raw || raw === "." || raw === "./" || raw === "/") {
    return "/";
  }
  if (/^https?:\/\//i.test(raw)) {
    try {
      return new URL(raw).pathname.replace(/\/+$/, "") || "/";
    } catch {
      return "/";
    }
  }
  const cleaned = raw.replace(/^\.?\//, "").replace(/\/+$/, "");
  return cleaned ? `/${cleaned}` : "/";
}

export default function App() {
  return (
    <HelmetProvider>
      <div className="App">
        <BrowserRouter basename={resolveBasename()}>
          <SmoothScroll />
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Layout><HomePage /></Layout>} />
            <Route path="/about" element={<Layout><AboutPage /></Layout>} />
            <Route path="/services" element={<Layout><ServicesPage /></Layout>} />
            <Route path="/services/:slug" element={<Layout><ServiceDetailPage /></Layout>} />
            <Route path="/case-studies" element={<Layout><CaseStudiesPage /></Layout>} />
            <Route path="/case-studies/:slug" element={<Layout><CaseStudyDetailPage /></Layout>} />
            <Route path="/products" element={<Layout><ProductsPage /></Layout>} />
            <Route path="/products/:slug" element={<Layout><ProductDetailPage /></Layout>} />
            <Route path="/healthcare-leads" element={<Layout><HealthcareLeadsPage /></Layout>} />
            <Route path="/blog" element={<Layout><BlogPage /></Layout>} />
            <Route path="/blog/:slug" element={<Layout><BlogDetailPage /></Layout>} />
            <Route path="/contact" element={<Layout><ContactPage /></Layout>} />
            <Route path="/newsletter" element={<Layout><NewsletterPage /></Layout>} />
            <Route path="/admin" element={<Layout hideChrome><AdminPage /></Layout>} />
          </Routes>
        </BrowserRouter>
      </div>
    </HelmetProvider>
  );
}
