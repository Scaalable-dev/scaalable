import { absoluteUrl } from "../../lib/site";
import { breadcrumbs, webPage } from "../../lib/structuredData";

import dashboardIllustration from "./assets/finops-dashboard.svg";
import shoppingIllustration from "./assets/d2c-storefront.svg";
import aiIllustration from "./assets/ai-triage.svg";
import saasIllustration from "./assets/saas-onboarding.svg";
import browserIllustration from "./assets/seo-platform.svg";
import shieldIllustration from "./assets/client-vault.svg";

export const PROJECTS_PATH = "/projects";

/* ==========================================================================
   SEO DESCRIPTORS — matches blogArticles.js and jobs.js conventions
   ========================================================================== */

export const projectsMeta = {
  title: "Projects & Case Studies | Scaalable",
  description:
    "Explore selected Scaalable case studies spanning custom web platforms, SaaS applications, AI automation, e-commerce, and technical SEO.",
  canonical: absoluteUrl(PROJECTS_PATH),
};

export const projectsSeo = () => ({
  meta: projectsMeta,
  jsonLd: [
    webPage({
      path: PROJECTS_PATH,
      title: projectsMeta.title,
      description: projectsMeta.description,
      type: "CollectionPage",
    }),
    breadcrumbs([{ name: "Projects", path: PROJECTS_PATH }]),
  ],
});

/* ==========================================================================
   HERO & METRICS COPY
   ========================================================================== */

export const projectsHero = {
  badge: "Our Work",
  title: "Digital products engineered for measurable outcomes.",
  description:
    "A curated look at placeholder case studies demonstrating how Scaalable approaches architecture, design, automation, and performance. Replace these entries in projectsData.js as new launches go live.",
  primaryCta: {
    text: "Start Your Project",
    to: "/contact#contact-form",
  },
  secondaryCta: {
    text: "Explore Services",
    to: "/services",
  },
};

export const projectsOutcomesMetrics = [
  {
    id: "delivered",
    value: 6,
    suffix: "+",
    label: "Showcase Case Studies",
  },
  {
    id: "conversion",
    value: 42,
    suffix: "%",
    label: "Avg. Conversion Lift",
  },
  {
    id: "speed",
    value: 3.1,
    decimals: 1,
    suffix: "x",
    label: "Faster Core Workflows",
  },
  {
    id: "uptime",
    value: 99.9,
    decimals: 1,
    suffix: "%",
    label: "Target Platform Uptime",
  },
];

/* ==========================================================================
   PROJECTS DATASET (6 placeholder projects ready to replace later)
   ========================================================================== */

export const projects = [
  {
    slug: "finops-analytics-dashboard",
    title: "FinOps Cloud Analytics Platform",
    category: "SaaS",
    industry: "Finance",
    summary:
      "Multi-tenant reporting dashboard helping finance teams monitor cloud spend, forecast runway, and flag budget anomalies in real time.",
    problem:
      "Finance and engineering teams relied on disconnected CSV exports updated weekly, making it difficult to catch sudden infrastructure spikes before billing cycles closed.",
    solution:
      "Designed and engineered a unified analytics portal with role-based dashboards, automated anomaly alerts, scheduled executive digests, and fast drill-down filtering across cost centers.",
    stack: ["React", "Node.js", "PostgreSQL", "REST API", "Charts"],
    outcomes: [
      { value: "38%", label: "Cloud waste reduction" },
      { value: "10x", label: "Faster monthly reporting" },
      { value: "99.9%", label: "Dashboard uptime" },
    ],
    image: dashboardIllustration,
    imageAlt: "Illustration of a cloud financial analytics dashboard interface",
    liveUrl: "https://example.com/finops-demo",
  },
  {
    slug: "modern-d2c-storefront",
    title: "Headless D2C Commerce Storefront",
    category: "E-commerce",
    industry: "E-commerce",
    summary:
      "High-speed storefront redesign with streamlined checkout, real-time inventory sync, and automated post-purchase retention flows.",
    problem:
      "Legacy storefront templates suffered from slow mobile page loads and a multi-step checkout flow that drove high cart abandonment on paid traffic.",
    solution:
      "Built a lightweight component-driven storefront with instant product filtering, mobile-first checkout UX, structured SEO metadata, and automated order lifecycle emails.",
    stack: ["React", "Vite", "Tailwind CSS", "Stripe", "Headless CMS"],
    outcomes: [
      { value: "44%", label: "Checkout conversion lift" },
      { value: "1.4s", label: "Median mobile LCP" },
      { value: "27%", label: "Higher repeat orders" },
    ],
    image: shoppingIllustration,
    imageAlt: "Illustration of a modern online shopping storefront",
    liveUrl: "https://example.com/storefront-demo",
  },
  {
    slug: "ai-support-triage-agent",
    title: "AI Workflow & Support Triage Engine",
    category: "AI Automation",
    industry: "Startups",
    summary:
      "Automated intake assistant that classifies incoming support requests, drafts grounded responses, and routes urgent tickets to specialists.",
    problem:
      "A lean operations team spent over half its day manually tagging inquiries, replying to repetitive questions, and escalating billing tickets across Slack and email.",
    solution:
      "Implemented a human-in-the-loop triage pipeline combining intent classification, knowledge-base retrieval, SLA priority rules, and direct CRM synchronization.",
    stack: ["Python", "FastAPI", "LLM APIs", "Webhooks", "PostgreSQL"],
    outcomes: [
      { value: "62%", label: "Tickets auto-triaged" },
      { value: "4.2x", label: "Faster first response" },
      { value: "18 hrs", label: "Saved per week" },
    ],
    image: aiIllustration,
    imageAlt: "Illustration representing AI automation and intelligent routing",
    liveUrl: null,
  },
  {
    slug: "b2b-saas-onboarding-suite",
    title: "B2B SaaS Onboarding & Billing Suite",
    category: "SaaS",
    industry: "SaaS Companies",
    summary:
      "Self-serve workspace setup, seat-based billing portal, and guided activation checklist designed to shorten time-to-value.",
    problem:
      "New trial accounts required manual onboarding calls to configure roles and connect integrations, slowing activation and creating sales bottlenecks.",
    solution:
      "Rebuilt the onboarding flow with interactive setup milestones, instant plan upgrades, invoice downloads, and event-based activation tracking.",
    stack: ["React", "TypeScript", "Node.js", "Stripe Billing", "Redis"],
    outcomes: [
      { value: "51%", label: "Higher trial activation" },
      { value: "3x", label: "Faster team setup" },
      { value: "29%", label: "Fewer billing tickets" },
    ],
    image: saasIllustration,
    imageAlt: "Illustration of a B2B SaaS workspace and onboarding interface",
    liveUrl: "https://example.com/saas-suite-demo",
  },
  {
    slug: "seo-growth-web-platform",
    title: "Multi-Location Web & SEO Growth Platform",
    category: "Web Development",
    industry: "Real Estate",
    summary:
      "Prerendered marketing website and regional listing hub built for Core Web Vitals, structured data visibility, and qualified lead capture.",
    problem:
      "Client pages relied on client-side rendering with inconsistent metadata and slow mobile navigation, limiting organic rankings across competitive local queries.",
    solution:
      "Engineered a static-first web architecture with automated schema markup, clean internal linking, fast filterable listing pages, and CRM-connected inquiry forms.",
    stack: ["React", "Vite SSR", "Schema.org", "Analytics", "CRM API"],
    outcomes: [
      { value: "2.6x", label: "Organic impressions" },
      { value: "98", label: "Lighthouse SEO score" },
      { value: "41%", label: "More qualified leads" },
    ],
    image: browserIllustration,
    imageAlt: "Illustration of a responsive web platform inside a browser window",
    liveUrl: "https://example.com/web-platform-demo",
  },
  {
    slug: "secure-client-document-portal",
    title: "Secure Client Portal & Audit Vault",
    category: "Custom Software",
    industry: "Legal Services",
    summary:
      "Encrypted document exchange portal with granular permissions, approval workflows, and immutable audit logs for client engagements.",
    problem:
      "Sensitive contracts were circulated through long email threads and ad-hoc cloud links, creating version confusion and compliance exposure.",
    solution:
      "Delivered a role-gated portal featuring structured case folders, expiring share links, e-signature readiness, and timestamped activity history.",
    stack: ["React", "Node.js", "PostgreSQL", "S3 Storage", "RBAC"],
    outcomes: [
      { value: "100%", label: "Auditable file access" },
      { value: "55%", label: "Faster client sign-off" },
      { value: "0", label: "Email attachment sprawl" },
    ],
    image: shieldIllustration,
    imageAlt: "Illustration of a security shield protecting client documents",
    liveUrl: null,
  },
];

export const projectsBySlug = Object.fromEntries(
  projects.map((project) => [project.slug, project]),
);

export const getProjectBySlug = (slug) => projectsBySlug[slug] ?? null;

export const projectDetailSeo = (slug) => {
  const project = getProjectBySlug(slug);
  if (!project) return projectsSeo();

  const path = `${PROJECTS_PATH}/${project.slug}`;
  const title = `${project.title} | Scaalable Case Study`;

  return {
    meta: {
      title,
      description: project.summary,
      canonical: absoluteUrl(path),
    },
    jsonLd: [
      webPage({
        path,
        title,
        description: project.summary,
        type: "WebPage",
      }),
      breadcrumbs([
        { name: "Projects", path: PROJECTS_PATH },
        { name: project.title, path },
      ]),
    ],
  };
};
