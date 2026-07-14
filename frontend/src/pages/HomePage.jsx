import Hero from "@/components/Hero";
import WhyUs from "@/components/WhyUs";
import Services from "@/components/Services";
import HowItWorks from "@/components/HowItWorks";
import CaseStudiesGrid from "@/components/CaseStudiesGrid";
import Testimonials from "@/components/Testimonials";
import Pricing from "@/components/Pricing";
import CtaBanner from "@/components/CtaBanner";
import PartnerBadges from "@/components/PartnerBadges";
import ClientMarquee from "@/components/ClientMarquee";
import Seo from "@/components/Seo";

export default function HomePage() {
  return (
    <>
      <Seo />
      <Hero />
      <ClientMarquee />
      <WhyUs />
      <PartnerBadges />
      <Services />
      <HowItWorks />
      <CaseStudiesGrid />
      <Testimonials />
      <Pricing />
      <CtaBanner />
    </>
  );
}
