export type LabPackageGroup = "branding" | "website";

export type LabPackage = {
  name: string;
  group: LabPackageGroup;
  category: string;
  investment: string;
  delivery: string;
  icon:
    | "Globe"
    | "LayoutTemplate"
    | "MonitorSmartphone"
    | "Package2"
    | "PenTool"
    | "Sparkles";
  badge?: string;
  summary: string;
  benefit: string;
  bestFor: string;
  highlights: string[];
  details: string[];
  featured?: boolean;
};

export const BRANDING_PACKAGES: LabPackage[] = [
  {
    name: "Starter Branding Plan",
    group: "branding",
    category: "Brand Identity",
    investment: "₦70,000",
    delivery: "Fast-track delivery available",
    icon: "PenTool",
    summary:
      "A clean starter branding package built to give a business a credible visual identity and the essentials needed to start showing up professionally.",
    benefit:
      "Helps early-stage businesses stop looking inconsistent by giving them a proper logo, brand direction, and core branded materials they can begin using immediately.",
    bestFor:
      "New businesses, lean startups, solo founders, side ventures, first-time brand launches",
    highlights: [
      "Logo creation + presentation",
      "Brand voice direction",
      "Brand guide + style guide",
      "Business card + letterhead",
    ],
    details: [
      "Logo Creation",
      "Logo Presentation",
      "Brand Voice",
      "Comprehensive Brand Guide",
      "Style Guide",
      "Typography",
      "High-Resolution Files (JPG and PNG)",
      "Letterhead Design",
      "Business Card Design",
      "3 Mockup Designs",
    ],
  },
  {
    name: "Pro-Biz Branding Plan",
    group: "branding",
    category: "Brand Identity",
    investment: "₦120,000",
    delivery: "Structured brand rollout",
    icon: "Sparkles",
    badge: "Most selected",
    featured: true,
    summary:
      "A stronger branding package for businesses that need a more complete visual system across brand, stationery, and social assets.",
    benefit:
      "Moves your business beyond just having a logo into having a clearer brand system that feels more polished, more usable, and more ready for market visibility.",
    bestFor:
      "Growing brands, service businesses, founder-led businesses, businesses preparing for stronger marketing",
    highlights: [
      "Everything in Starter",
      "Social covers + highlights",
      "Email header illustrations",
      "PowerPoint slide template",
    ],
    details: [
      "Logo Creation",
      "Detailed Logo Presentation",
      "Brand Voice",
      "Comprehensive Brand Guide",
      "Style Guide",
      "Typography",
      "High-Resolution Files (JPG, PNG, SVG)",
      "Letterhead Design",
      "Business Card Design",
      "Instagram Highlight Assets",
      "Social Media Page Covers (Facebook, Twitter, WhatsApp)",
      "Email Templates / Header Illustrations",
      "PowerPoint Slide Template",
      "3 Mockup Designs",
    ],
  },
  {
    name: "Advance Branding Plan",
    group: "branding",
    category: "Brand Identity",
    investment: "₦150,000",
    delivery: "Premium brand system build",
    icon: "Package2",
    badge: "Full brand suite",
    summary:
      "A premium branding package for businesses that need deeper brand strategy, richer visual applications, and broader brand usage support.",
    benefit:
      "Best for businesses that want a more complete identity system they can apply across digital, print, packaging, partnerships, and wider customer touchpoints.",
    bestFor:
      "Scaling brands, premium businesses, product businesses, businesses preparing for partnerships or serious market expansion",
    highlights: [
      "Everything in Pro-Biz",
      "Soft profile + brand personality",
      "Packaging + brochure layout",
      "Signage + optional logo animation",
    ],
    details: [
      "Logo Creation",
      "Detailed Logo Presentation",
      "Brand Voice",
      "Soft Profile",
      "Comprehensive Brand Personality & Voice",
      "Comprehensive Brand Guide",
      "Style Guide",
      "Typography",
      "High-Resolution Files (JPG, PNG, SVG)",
      "Letterhead Design",
      "Business Card Design",
      "Instagram Highlight Assets",
      "Social Media Page Covers (Facebook, Twitter, WhatsApp)",
      "Website Logo Usage Guide",
      "Partnership Usage Guide",
      "Packaging Design",
      "Email Templates / Header Illustrations",
      "PowerPoint Slide Template",
      "Brochure Grid and Layout",
      "Unique Signage Design",
      "Logo Animation (Optional)",
      "6 Mockup Designs",
    ],
  },
];

export const WEBSITE_PACKAGES: LabPackage[] = [
  {
    name: "Starter Website Plan",
    group: "website",
    category: "Sales Website",
    investment: "₦200,500",
    delivery: "3–5 working days",
    icon: "LayoutTemplate",
    summary:
      "A fast, clean website package built for businesses that need a solid online presence without overcomplicating the first launch.",
    benefit:
      "Helps a business get online with a clear structure, responsive layout, and core contact tools so customers can find, trust, and reach the business more easily.",
    bestFor:
      "Small businesses, lean teams, service providers, early-stage brands that need a solid first website",
    highlights: [
      "5-page website",
      "Custom domain",
      "Responsive design",
      "Live chat + contact form",
    ],
    details: [
      "5-page Website",
      "Home",
      "About",
      "Services",
      "Contact",
      "Blog",
      "Custom Domain Name",
      "Basic Design and Layout",
      "Mobile-Friendly Responsive Design",
      "Contact Form and Map Locator",
      "1 Email Account",
      "Live Chat Integration",
      "1-month Website Maintenance and Support",
      "Fast Loading Speeds",
      "Delivery Time: 3–5 Working Days",
    ],
  },
  {
    name: "Pro-Biz Website Plan",
    group: "website",
    category: "Sales Website",
    investment: "₦280,000",
    delivery: "7–10 working days",
    icon: "Globe",
    badge: "Growth-ready",
    featured: true,
    summary:
      "A more complete business website package for companies that need stronger presentation, more pages, better visibility, and better digital functionality.",
    benefit:
      "Gives your business a more scalable online system with stronger content capacity, SEO support, social integration, and room to communicate your offer better.",
    bestFor:
      "Growing businesses, established service brands, businesses ready to market more actively online",
    highlights: [
      "10-page website",
      "Advanced SEO",
      "10 email accounts",
      "6-month maintenance",
    ],
    details: [
      "10-page Website",
      "Home",
      "About",
      "Services",
      "Contact",
      "Blog",
      "5 Additional Pages",
      "Custom Domain Name",
      "Premium Design and Layout",
      "Mobile-Friendly Responsive Design",
      "Contact Form and Map Locator",
      "10 Email Accounts",
      "Live Chat Integration",
      "6-month Website Maintenance and Support",
      "Advanced SEO (Search Engine Optimization)",
      "Social Media Integration",
      "Galleries",
      "Fast Loading Speeds",
      "Delivery Time: 7–10 Working Days",
    ],
  },
  {
    name: "Advance Website Plan",
    group: "website",
    category: "Sales & AI Website",
    investment: "₦450,000",
    delivery: "14–21 working days",
    icon: "MonitorSmartphone",
    badge: "Premium build",
    summary:
      "A high-capacity website package for businesses that need deeper functionality, AI-assisted engagement, e-commerce support, and a more serious digital growth system.",
    benefit:
      "Best for businesses that want their website to work as more than an online brochure by supporting sales, appointments, trust signals, payment, content, and reporting.",
    bestFor:
      "Ambitious businesses, product-based businesses, service brands with complex offers, businesses scaling into stronger online sales",
    highlights: [
      "Custom website build",
      "AI live chat integration",
      "Appointments + trust badges",
      "E-commerce + reports",
    ],
    details: [
      "Custom-Designed Website",
      "Home",
      "About",
      "Services",
      "Contact",
      "Blog / News",
      "Up to 30 Additional Pages",
      "Custom Domain Name",
      "Premium Design and Layout",
      "Mobile-Friendly Responsive Design",
      "Contact Form and Map Locator",
      "Unlimited Email Accounts",
      "AI Live Chat Integration",
      "Meeting or Appointment Schedule",
      "Verified Reviews / Trust Badges Live Update",
      "1-year Website Maintenance and Support",
      "Advanced SEO (Search Engine Optimization)",
      "Social Media Integration",
      "E-commerce Integration (Online Store)",
      "Blogging Capabilities",
      "High-Resolution Galleries",
      "Super-Fast Loading Speeds",
      "Secure Payment Gateway",
      "Monthly Website Performance Reports and Analysis",
      "Delivery Time: 14–21 Working Days",
    ],
  },
];

export const ALL_PACKAGES = [...BRANDING_PACKAGES, ...WEBSITE_PACKAGES];
