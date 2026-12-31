import { absoluteUrl } from "../../lib/site";
import { breadcrumbs, webPage } from "../../lib/structuredData";
import { industries } from "../ServicePage/Industries/industriesData";

export const INDUSTRIES_PATH = "/industries";

export const industriesMeta = {
  title: "Industries We Serve | Scaalable",
  description:
    "Explore how Scaalable delivers custom software, web development, UI/UX design, SEO, AI automation, and managed IT tailored to 15+ industries.",
  canonical: absoluteUrl(INDUSTRIES_PATH),
};

/* Complete SEO payload consumed by applyPageSeo on navigation and by
   scripts/prerender.mjs at build time. */
export const industriesSeo = () => ({
  meta: industriesMeta,
  jsonLd: [
    webPage({
      path: INDUSTRIES_PATH,
      title: industriesMeta.title,
      description: industriesMeta.description,
      type: "CollectionPage",
    }),
    breadcrumbs([{ name: "Industries", path: INDUSTRIES_PATH }]),
  ],
});

/* ==========================================================================
   1 — HERO & OVERVIEW STATS
   ========================================================================== */

export const industriesHero = {
  badge: "Industries We Serve",
  title: "Tailored digital systems built for how your industry operates.",
  description:
    "From high-growth startups and regulated healthcare teams to enterprise operations and e-commerce brands, Scaalable adapts engineering, design, and automation to fit your exact workflows.",
  primaryCta: {
    text: "Plan Your Solution",
    to: "/contact#contact-form",
  },
  secondaryCta: {
    text: "Explore Services",
    to: "/services",
  },
};

export const industriesStats = [
  {
    id: "sectors",
    value: industries.length,
    suffix: "+",
    label: "Industries Supported",
  },
  {
    id: "blueprints",
    value: industries.reduce(
      (count, item) => count + (item.blueprintSteps?.length ?? 0),
      0,
    ),
    suffix: "",
    label: "Delivery Blueprint Steps",
  },
  {
    id: "services",
    value: 7,
    suffix: "",
    label: "Core Service Practices",
  },
];

/* ==========================================================================
   2 — INDUSTRY CARDS SECTION COPY
   ========================================================================== */

export const industryCardsIntro = {
  badge: "Sector Coverage",
  title: "Built around real workflows, not generic templates.",
  description:
    "Each industry faces distinct compliance, conversion, and operational bottlenecks. Here is how we help teams solve them.",
};

/* ==========================================================================
   3 — SERVICES-TO-INDUSTRY MAPPING
   Links directly to the real service routes registered in App.jsx.
   Keyed by industry id from src/pages/ServicePage/Industries/industriesData.js
   so we never duplicate the industries dataset.
   ========================================================================== */

export const serviceMappingIntro = {
  badge: "Service Alignment",
  title: "Mapping our core services to every industry.",
  description:
    "See which engineering, design, and growth capabilities pair best with your sector and jump straight to each service.",
};

export const serviceRoutes = {
  web: { label: "Website Development", to: "/website-development" },
  uxui: { label: "UI/UX Design", to: "/ui-ux-design" },
  seo: { label: "Technical SEO", to: "/seo" },
  ai: { label: "AI Automation", to: "/ai-automation" },
  software: { label: "Software Engineering", to: "/software-engineering" },
  growth: { label: "Digital Growth", to: "/digital-growth" },
  itsupport: {
    label: "IT Support & Managed Services",
    to: "/it-support-managed-services",
  },
};

export const industryServiceKeys = {
  startups: ["software", "uxui", "web", "ai"],
  smbs: ["web", "seo", "ai", "growth"],
  enterprise: ["software", "ai", "itsupport", "uxui"],
  healthcare: ["software", "uxui", "ai", "itsupport"],
  "real-estate": ["web", "seo", "ai", "growth"],
  education: ["software", "web", "uxui", "ai"],
  finance: ["software", "uxui", "itsupport", "ai"],
  ecommerce: ["web", "uxui", "seo", "growth"],
  restaurants: ["web", "seo", "growth", "ai"],
  hospitality: ["web", "uxui", "seo", "growth"],
  legal: ["web", "software", "ai", "itsupport"],
  manufacturing: ["software", "ai", "itsupport"],
  logistics: ["software", "ai", "itsupport"],
  saas: ["software", "uxui", "seo", "growth"],
  professional: ["web", "seo", "ai", "growth"],
};
