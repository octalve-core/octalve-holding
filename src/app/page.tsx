import SiteShell from "@/components/layout/site-shell";
import Hero from "@/components/sections/hero";
// import QuickAccess from "@/components/sections/quick-access";
import Models from "@/components/sections/models";
import FeaturedProjects from "@/components/sections/featured-projects";
import BrandingShowcase from "@/components/sections/branding-showcase";
import Partners from "@/components/sections/partners";
import Testimonials from "@/components/sections/testimonials";
// import NewsletterCTA from "@/components/sections/newsletter-cta";
// import NewsletterFormShell from "@/components/forms/newsletter-form-shell";
// import HomeWelcomePopup from "@/components/home/home-welcome-popup";
import HomeCta from "@/components/sections/home-cta";
import QuickAccessTraction from "@/components/sections/quick-access-traction";
import QuickAccessSlider from "@/components/sections/quick-access-slider";
import StartHereSection from "@/components/sections/StartHereSection";
import Workspace from "@/components/sections/workspace";

export default function Home() {
  return (
    <SiteShell layout="immersive">
      {/* <HomeWelcomePopup /> */}
      <Hero />
      <QuickAccessTraction />
      <StartHereSection />
      <QuickAccessSlider />
      {/* <QuickAccess /> */}
      <Models />
      <Workspace />
      <FeaturedProjects />
      <BrandingShowcase />
      <Partners />
      <HomeCta />
      <Testimonials />
      {/* <NewsletterCTA formSlot={<NewsletterFormShell />} /> */}
    </SiteShell>
  );
}
