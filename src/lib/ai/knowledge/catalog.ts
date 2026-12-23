import { MODEL_CONFIGS } from "../../../data/models";
import { ALL_PACKAGES } from "../../../features/models/lab/data/packages";
import { PACKAGES } from "../../../features/models/leap/data/packages";
import { CONSULT_PACKAGES } from "../../../features/models/consult/data/packages";
import {
  plans,
  pricingSections,
} from "../../../features/models/suite-pricing/pricing-data";
import { vaultCatalog } from "../../../features/models/vault/data/vault-catalog";
import {
  founderDetails,
  founderProfilePath,
  founderProfileSlug,
  leadershipProfiles,
} from "../../../features/company/leadership/profiles";
import {
  websiteProjects,
  brandingProjectData,
} from "../../../features/portfolio/public-projects";

export type PublicDocument = {
  id: string;
  title: string;
  url: string;
  kind:
    | "company"
    | "leadership"
    | "model"
    | "package"
    | "product"
    | "portfolio"
    | "support";
  model?: string;
  aliases: string[];
  text: string;
  price?: string;
  summary?: string;
  turnaround?: string;
  highlights?: string[];
  visibility: "public";
  source: string;
};

const site = "https://octalve.com";
const modelUrl = (model: string) => `${site}/models/${model}`;
const naira = (price: number) => `₦${price.toLocaleString("en-NG")}`;
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
type DocumentInput = Omit<PublicDocument, "visibility">;
const publicDocument = (doc: DocumentInput): PublicDocument => ({
  ...doc,
  visibility: "public",
});

const company: DocumentInput[] = [
  {
    id: "company",
    title: "About Octalve",
    url: `${site}/who-we-are`,
    kind: "company",
    aliases: [
      "about octalve",
      "what is octalve",
      "who is octalve",
      "octalve holding",
      "octalve ecosystem",
      "what does octalve do",
      "octalve models",
    ],
    text: "Octalve is a connected business growth ecosystem for founders, businesses and institutions. Its eight models cover strategy (Consult), branding and digital development (Lab), business registration and startup support (Leap), bundled launch and growth services (Suite), infrastructure (Cloud), digital resources (Vault), business systems (One), and physical workspace/innovation hub (Node, coming soon). Octalve Workspace is a separate client project management portal, not Node.",
    source:
      "src/data/models/index.ts; src/features/models/node/components/node-hero.tsx; src/components/sections/workspace.tsx",
  },
  {
    id: "leadership",
    title: "Octalve leadership team",
    url: `${site}/leadership`,
    kind: "leadership",
    aliases: [
      "leadership team",
      "management team",
      "octalve leadership",
      "octalve team",
    ],
    text: leadershipProfiles.map((p) => `${p.name} — ${p.role}.`).join("\n"),
    source: "src/features/company/leadership/profiles.ts",
  },
  {
    id: "workspace",
    title: "Octalve Workspace — client project portal",
    url: "https://workspace.octalve.com",
    kind: "support",
    aliases: [
      "octalve workspace",
      "client portal",
      "project portal",
      "project management portal",
      "my project",
      "project status",
      "project progress",
      "project approval",
      "project payment",
      "project delivery",
      "workspace login",
    ],
    text: "Octalve Workspace is the client project management platform. It is built for clear communication, payment control, project approvals and client delivery, from project request to final delivery. Visit the portal and sign in for your own project information. Smart on the public website has no access to private projects, invoices, messages, payments or accounts; it cannot make changes, send a ticket or verify a payment. For human help use Octalve's contact page. Workspace is not Octalve Node (the physical workspace concept).",
    source: "src/components/sections/workspace.tsx",
  },
  {
    id: "support",
    title: "Contact Octalve and request human support",
    url: `${site}/contact`,
    kind: "support",
    aliases: [
      "human support",
      "customer support",
      "customer service",
      "contact octalve",
      "talk to a human",
      "human agent",
      "contact number",
      "uk contact",
      "uk phone number",
      "office address",
      "office location",
      "where is octalve",
      "phone number",
      "email address",
      "whatsapp number",
      "speak to someone",
      "complaint",
    ],
    text: "Official Nigeria contact: +234 807 345 9090 and info@octalve.com. Official UK contact: +44 7413 753552 and uk@octalve.com. Published office address: Anafaraa Plaza, Behind MIB, 1st Avenue, Gwarimpa, Abuja. The contact page is the direct route to Octalve's human team. The public Smart assistant cannot actually transfer a live chat, submit a support ticket, access customer data, confirm payment, or guarantee a reply time. Do not share credentials, OTPs, payment card details or confidential project files with the public assistant.",
    source:
      "src/features/contact/components/contact-hero.tsx; src/components/layout/footer.tsx",
  },
  {
    id: "portfolio",
    title: "Octalve project portfolio",
    url: `${site}/portfolio`,
    kind: "portfolio",
    aliases: [
      "portfolio",
      "past projects",
      "projects you have done",
      "previous projects",
      "work you have done",
      "case studies",
      "client websites",
      "previous work",
      "examples of work",
    ],
    text: `Public website projects: ${websiteProjects.map((p) => p.name).join(", ")}. Public branding projects: ${brandingProjectData.map((p) => p.title).join(", ")}. These are examples listed in the portfolio; no unverified outcomes, metrics or private client details are available.`,
    source: "src/features/portfolio/public-projects.ts",
  },
];

export const FOUNDER_KNOWLEDGE_ID = `leader-${founderProfileSlug}`;

const leadership: DocumentInput[] = leadershipProfiles.map((p) => ({
  id: `leader-${p.slug}`,
  title: `${p.name} — ${p.role}`,
  url:
    p.slug === founderProfileSlug
      ? `${site}${founderProfilePath}`
      : `${site}/leadership/${p.slug}`,
  kind: "leadership",
  aliases:
    p.slug === founderProfileSlug
      ? [
          p.name,
          "olamide ismail",
          "ismail olamide",
          "aminullahi olamide",
          "founder of octalve",
          "octalve founder",
          "chief executive officer of octalve",
          "ceo of octalve",
          "octalve ceo",
        ]
      : [p.name, p.role, `octalve ${p.role.toLowerCase()}`],
  text: [
    p.slug === founderProfileSlug
      ? p.shortBio
      : `${p.name} is ${p.role} of Octalve. ${p.shortBio}`,
    p.intro,
    `Responsibilities: ${p.responsibilities.join(" ")}`,
    ...(p.slug === founderProfileSlug
      ? [
          ...founderDetails.biography,
          founderDetails.leadership.description,
          founderDetails.purpose.description,
          `Education and professional development: ${founderDetails.credentials.map((item) => [item.title, item.organisation, item.year].filter(Boolean).join(", ")).join("; ")}.`,
          `Business mentorship and community leadership: ${founderDetails.community.map((item) => `${item.title}, ${item.organisation}`).join("; ")}.`,
        ]
      : []),
  ].join("\n"),
  source: "src/features/company/leadership/profiles.ts",
}));

const modelAliases: Record<string, string[]> = {
  consult: [
    "strategy",
    "business advisory",
    "business audit",
    "business structure",
    "sop",
  ],
  lab: [
    "website",
    "website design",
    "website development",
    "web development",
    "branding",
    "brand identity",
    "mobile app",
    "ui ux",
    "software development",
  ],
  leap: [
    "business registration",
    "cac registration",
    "company registration",
    "register business",
    "tax id",
    "nrs",
    "rev360",
    "compliance",
  ],
  suite: [
    "launch suite",
    "impact suite",
    "growth suite",
    "bundled packages",
    "monthly growth support",
  ],
  cloud: [
    "web hosting",
    "domain registration",
    "business email",
    "ssl",
    "server",
    "wordpress hosting",
    "website migration",
  ],
  vault: [
    "digital products",
    "downloadable templates",
    "digital resources",
    "vault shop",
  ],
  one: [
    "automation",
    "crm",
    "invoicing",
    "business software",
    "inventory",
    "business systems",
  ],
  node: [
    "coworking",
    "co working",
    "physical workspace",
    "meeting room",
    "virtual office",
    "innovation hub",
  ],
};

const models: DocumentInput[] = Object.values(MODEL_CONFIGS).map((m) => ({
  id: `model-${m.slug}`,
  title: m.name,
  url: modelUrl(m.slug),
  kind: "model",
  model: m.slug,
  aliases: [m.name, m.slug, ...(modelAliases[m.slug] ?? [])],
  text: [
    m.slug === "node"
      ? "Octalve Node is marked Coming Soon. Its proposed physical facilities are not confirmed available for booking. For online client project management use Octalve Workspace."
      : m.description,
    ...(m.sections ?? []).map((s) =>
      [
        s.title,
        s.description,
        ...(s.items ?? []).map((i) =>
          [i.title, i.description].filter(Boolean).join(": "),
        ),
      ]
        .filter(Boolean)
        .join(". "),
    ),
    m.slug === "one"
      ? "The public page displays Octalve Invoice, CRM, Leads, HR, Projects, Bookings, Inventory, Support Desk, Forms, AI Reception and Analytics Dashboard as products. Do not infer availability, purchase links or pricing beyond the public page."
      : "",
  ]
    .filter(Boolean)
    .join("\n"),
  source: `src/data/models/index.ts${m.slug === "node" ? "; src/features/models/node/components/node-hero.tsx" : m.slug === "one" ? "; src/features/models/one/components/one-hero.tsx" : ""}`,
}));

const packages: DocumentInput[] = [
  ...ALL_PACKAGES.map((p) => ({
    id: `lab-${slug(p.name)}`,
    title: p.name,
    url: modelUrl("lab"),
    kind: "package" as const,
    model: "lab",
    aliases: [
      p.name,
      p.name.replace(/ plan$/i, ""),
      p.name.replace(/pro-biz/i, "pro biz"),
      p.name.replace(/advance /i, "advanced "),
    ],
    price: p.investment,
    summary: p.summary,
    turnaround: p.delivery,
    highlights: p.highlights,
    text: [
      `Octalve Lab — ${p.name}. Category: ${p.category}. Published investment: ${p.investment}. Typical turnaround: ${p.delivery}.`,
      p.summary,
      p.benefit,
      `Best for: ${p.bestFor}.`,
      `Includes: ${p.details.join("; ")}.`,
    ].join("\n"),
    source: "src/features/models/lab/data/packages.ts",
  })),
  ...PACKAGES.map((p) => ({
    id: `leap-${slug(p.name)}`,
    title: p.name,
    url: modelUrl("leap"),
    kind: "package" as const,
    model: "leap",
    aliases:
      p.name === "Basic"
        ? ["leap basic", "basic registration", "basic package"]
        : [p.name, `leap ${p.name}`],
    price: p.price,
    summary: p.summary,
    highlights: p.highlights,
    text: [
      `Octalve Leap — ${p.name}. Category: ${p.category}. Published price: ${p.price}.`,
      p.summary,
      p.benefit,
      `Best for: ${p.bestFor}.`,
      `Includes: ${p.details.join("; ")}.`,
    ].join("\n"),
    source: "src/features/models/leap/data/packages.ts",
  })),
  ...CONSULT_PACKAGES.map((p) => ({
    id: `consult-${p.id}`,
    title: p.title,
    url: modelUrl("consult"),
    kind: "package" as const,
    model: "consult",
    aliases: [p.title],
    text: `Octalve Consult — ${p.title}. ${p.eyebrow}. ${p.summary}\n${p.problem}\n${p.solution}\nNo published price in this package catalogue; contact Octalve for a quote.`,
    source: "src/features/models/consult/data/packages.ts",
  })),
  ...Object.values(plans).map((p) => ({
    id: `suite-${p.key}`,
    title: p.name,
    url: `${site}/suite/pricing`,
    kind: "package" as const,
    model: "suite",
    aliases: [p.name],
    price: `${naira(p.price)} (${p.periodLabel})`,
    summary: p.shortDescription,
    text: `${p.name}. Published price: ${naira(p.price)} (${p.periodLabel}). ${p.shortDescription}\nIncluded items: ${pricingSections.flatMap((s) => s.rows.filter((r) => r[p.key]).map((r) => r.label)).join("; ")}.`,
    source: "src/features/models/suite-pricing/pricing-data.ts",
  })),
  ...vaultCatalog.map((p) => ({
    id: `vault-${p.slug}`,
    title: p.title,
    url: `${site}/vault/shop`,
    kind: "product" as const,
    model: "vault",
    aliases: [p.title, `vault ${p.title}`],
    price: naira(p.price),
    text: `Octalve Vault digital product: ${p.title}. Category: ${p.category}. Published NGN catalogue price: ${naira(p.price)}. Confirm current checkout price and availability in the official shop.`,
    source: "src/features/models/vault/data/vault-catalog.ts",
  })),
];

const projects: DocumentInput[] = [
  ...websiteProjects.map((p) => ({
    id: `project-web-${p.id}`,
    title: `${p.name} — website portfolio`,
    url: `${site}/portfolio`,
    kind: "portfolio" as const,
    aliases: [p.name, p.id],
    text: `${p.name} is listed in Octalve's public website portfolio. Do not infer scope, launch date, client metrics or contractual details.`,
    source: "src/features/portfolio/public-projects.ts",
  })),
  ...brandingProjectData.map((p) => ({
    id: `project-brand-${p.id}`,
    title: `${p.title} — branding portfolio`,
    url: `${site}/portfolio`,
    kind: "portfolio" as const,
    aliases: [p.title, p.brand],
    text: `${p.title} is listed in Octalve's public branding portfolio. ${p.subtitle}. ${p.description} Portfolio tags: ${p.tags.join(", ")}.`,
    source: "src/features/portfolio/public-projects.ts",
  })),
];

export const PUBLIC_KNOWLEDGE: readonly PublicDocument[] = [
  ...company,
  ...leadership,
  ...models,
  ...packages,
  ...projects,
].map(publicDocument);
