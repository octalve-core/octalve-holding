export type Audience = "Individuals" | "Businesses";
export type ArtStyle = "rings" | "grid" | "signal" | "flow";

export type ConsultPackage = {
  id: string;
  title: string;
  audience: Audience;
  eyebrow: string;
  summary: string;
  problem: string;
  solution: string;
  accent: string;
  iconUrl: string;
  artStyle: ArtStyle;
  whatsappText: string;
};

export const CONSULT_PACKAGES: ConsultPackage[] = [
  {
    id: "personal-brand-strategy",
    audience: "Individuals",
    eyebrow: "For professionals, founders, and students",
    title: "Personal Brand Strategy",
    summary: "Build a personal brand people trust and remember.",
    problem:
      "You have value, but people do not quickly understand what you do or why they should take you seriously.",
    solution:
      "We help you clarify your message, positioning, and brand direction so your profile, presence, and communication feel stronger and more credible.",
    accent: "#0064E0",
    iconUrl:
      "https://api.iconify.design/solar/user-id-linear.svg?color=%230064E0",
    artStyle: "rings",
    whatsappText:
      "Hello Octalve, I want to discuss your Personal Brand Strategy package and how you can help me strengthen my brand, positioning, and visibility.",
  },
  {
    id: "startup-launch-roadmap",
    audience: "Individuals",
    eyebrow: "For first-time founders and side hustlers",
    title: "Startup Launch Roadmap",
    summary: "Get a practical roadmap to launch your business with clarity.",
    problem:
      "You want to start something meaningful, but the process feels confusing and you are unsure what to do first.",
    solution:
      "We help you define the idea, audience, next steps, and launch direction so you can move forward with more confidence and less guesswork.",
    accent: "#FC7E24",
    iconUrl:
      "https://api.iconify.design/solar/rocket-2-linear.svg?color=%23FC7E24",
    artStyle: "flow",
    whatsappText:
      "Hello Octalve, I want to discuss your Startup Launch Roadmap package and how you can help me launch my business with more clarity and structure.",
  },
  {
    id: "offer-sales-blueprint",
    audience: "Businesses",
    eyebrow: "For service businesses and growing teams",
    title: "Offer & Sales Blueprint",
    summary:
      "Turn your idea or service into an offer people can understand and buy.",
    problem:
      "Your service may be good, but customers still feel confused about what you offer, how it works, or why they should say yes.",
    solution:
      "We help you shape the offer, pricing direction, and sales flow so your business becomes easier to explain, present, and sell.",
    accent: "#E61525",
    iconUrl:
      "https://api.iconify.design/solar/chart-square-linear.svg?color=%23E61525",
    artStyle: "grid",
    whatsappText:
      "Hello Octalve, I want to discuss your Offer & Sales Blueprint package and how you can help me refine my offer, improve how I sell, and grow conversions.",
  },
  {
    id: "business-structure-setup",
    audience: "Businesses",
    eyebrow: "For businesses that feel scattered",
    title: "Business Structure Setup",
    summary:
      "Create a more organized business with clear systems and workflow.",
    problem:
      "Operations feel messy, too much depends on you, and the business lacks a simple structure that can support growth.",
    solution:
      "We help you organize roles, workflow, and process direction so the business runs with more order, clarity, and consistency.",
    accent: "#29BE3E",
    iconUrl:
      "https://api.iconify.design/solar/widget-4-linear.svg?color=%2329BE3E",
    artStyle: "signal",
    whatsappText:
      "Hello Octalve, I want to discuss your Business Structure Setup package and how you can help me organize my business operations for better growth and consistency.",
  },
];
