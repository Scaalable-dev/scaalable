import { absoluteUrl } from "../../lib/site";
import { breadcrumbs, webPage } from "../../lib/structuredData";

const makeProjectPreview = ({ bgStart, bgEnd, accent, badge }) => ({
  bgStart,
  bgEnd,
  accent,
  badge,
});

export const PROJECTS_PATH = "/projects";

/* Set to true once the placeholder projects below are replaced with real work.
   Controls visibility in Navbar, Footer, sitemap.xml, and robots indexing. */
export const SHOW_PROJECTS = true;

export const projectsHero = {
  badge: "Case Studies & Work",
  title: "Digital Products Engineered",
  titleHighlight: "for Measurable Impact.",
  description:
    "Explore representative web platforms, SaaS systems, AI automation pipelines, and search-focused builds designed for speed, reliability, and business growth.",
  primaryCta: {
    text: "Start a Project",
    to: "/contact#contact-form",
  },
  secondaryCta: {
    text: "Browse Projects",
    href: "#projects-showcase",
  },
};

export const projectsShowcaseIntro = {
  badge: "Selected Work",
  title: "Built Around Real Operational Goals",
  description:
    "Filter by capability area to inspect architecture choices, technology stacks, and verified delivery outcomes.",
};

export const projectsMetricsIntro = {
  badge: "Delivery Outcomes",
  title: "Numbers That Reflect Production Quality",
  description:
    "Across client builds, we measure success by speed, adoption, automation hours saved, and sustained organic visibility.",
};

export const projectMetrics = [
  {
    id: "deployments",
    value: 50,
    decimals: 0,
    suffix: "+",
    label: "Production Launches",
  },
  {
    id: "conversion-lift",
    value: 42,
    decimals: 0,
    suffix: "%",
    label: "Avg. Conversion Lift",
  },
  {
    id: "performance",
    value: 98,
    decimals: 0,
    suffix: "/100",
    label: "Core Web Vitals Target",
  },
  {
    id: "uptime",
    value: 99.9,
    decimals: 1,
    suffix: "%",
    label: "Platform Availability",
  },
];

/* ==========================================================================
   PROJECT CATALOG (6 placeholder case studies ready to replace with live work)
   ========================================================================== */

export const projects = [
  {
    slug: "finledger-saas-analytics-portal",
    title: "FinLedger SaaS Analytics & Client Reporting Portal",
    category: "SaaS & Web Apps",
    industry: "Finance",
    client: "FinLedger Advisory (Placeholder)",
    timeline: "10 Weeks",
    summary:
      "A multi-tenant financial reporting workspace that consolidated scattered spreadsheets into real-time executive dashboards and automated client exports.",
    stack: ["React", "TypeScript", "Node.js", "PostgreSQL", "Docker"],
    outcomes: [
      { label: "Report generation speed", value: "4.5x faster" },
      { label: "Weekly manual hours saved", value: "18 hrs/wk" },
      { label: "Client portal adoption", value: "94%" },
    ],
    image: makeProjectPreview({
      bgStart: "#eff4fc",
      bgEnd: "#e4eeff",
      accent: "#0082f9",
      badge: "SAAS PORTAL",
      lines: "M270 290 L300 264 L328 274 L366 232",
    }),
    imageAlt:
      "FinLedger analytics dashboard showing real-time financial charts and KPI cards",
    liveUrl: "https://www.scaalable.com/contact#contact-form",
    problem:
      "Advisory teams spent two days every week manually reconciling CSV exports across client accounts, creating reporting delays and version errors.",
    solution:
      "We engineered a role-based React and Node.js portal backed by PostgreSQL materialized views, automated scheduled PDF/CSV digests, and granular audit logs.",
    results: [
      "Reduced monthly close and client reporting turnaround from 48 hours to under 15 minutes.",
      "Eliminated manual spreadsheet reconciliation across 120+ recurring business accounts.",
      "Passed internal security and access-control review prior to production rollout.",
    ],
  },
  {
    slug: "velora-commerce-headless-storefront",
    title: "Velora Commerce High-Speed Storefront & Checkout",
    category: "E-Commerce",
    industry: "E-commerce",
    client: "Velora Retail Group (Placeholder)",
    timeline: "8 Weeks",
    summary:
      "A conversion-focused e-commerce storefront with instant faceted search, mobile-first checkout, and multi-warehouse inventory sync.",
    stack: ["Next.js", "React", "Stripe", "Redis", "Tailwind CSS"],
    outcomes: [
      { label: "Checkout completion lift", value: "+38%" },
      { label: "Mobile LCP load time", value: "1.1s" },
      { label: "Organic product traffic", value: "+64%" },
    ],
    image: makeProjectPreview({
      bgStart: "#f5f3ff",
      bgEnd: "#eff4fc",
      accent: "#8939fa",
      badge: "E-COMMERCE",
      lines: "M270 286 L296 270 L328 254 L368 228",
    }),
    imageAlt:
      "Velora Commerce storefront interface showcasing product catalog and checkout flow",
    liveUrl: "https://www.scaalable.com/website-development",
    problem:
      "High mobile bounce rates and a rigid five-step checkout caused significant cart abandonment during seasonal campaigns.",
    solution:
      "We rebuilt the storefront with server-rendered product pages, edge-cached catalog filtering, structured product schema markup, and a streamlined two-step checkout.",
    results: [
      "Lifted mobile checkout conversion by 38% within the first 60 days post-launch.",
      "Cut median Largest Contentful Paint from 3.9s down to 1.1s on 4G mobile devices.",
      "Synced live stock across three regional fulfillment hubs without overselling.",
    ],
  },
  {
    slug: "pulseflow-ai-support-triage",
    title: "PulseFlow AI Ticket Triage & Knowledge Automation",
    category: "AI & Automation",
    industry: "SaaS Companies",
    client: "PulseFlow Ops (Placeholder)",
    timeline: "6 Weeks",
    summary:
      "An intelligent support intake and CRM routing assistant that drafts verified replies from internal documentation and escalates priority issues.",
    stack: ["OpenAI", "Python", "n8n", "FastAPI", "PostgreSQL"],
    outcomes: [
      { label: "First-response time", value: "< 45 sec" },
      { label: "Routine tickets resolved", value: "62%" },
      { label: "Support team capacity gained", value: "+2.4x" },
    ],
    image: makeProjectPreview({
      bgStart: "#eff4fc",
      bgEnd: "#f3e8ff",
      accent: "#b93ffb",
      badge: "AI TRIAGE",
      lines: "M272 280 C295 235 335 285 368 232",
    }),
    imageAlt:
      "PulseFlow AI automation workflow diagram connecting support triage and CRM routing",
    problem:
      "Growing inbound support volume overwhelmed a lean operations team with repetitive onboarding and billing questions.",
    solution:
      "We deployed a retrieval-augmented knowledge engine integrated with their helpdesk and CRM via n8n webhooks, complete with confidence thresholds and human handoff.",
    results: [
      "Automated triage and accurate first-draft responses for 62% of tier-1 requests.",
      "Reduced median first-response wait times from 6 hours to under 45 seconds.",
      "Preserved full human escalation paths for complex account and billing cases.",
    ],
  },
  {
    slug: "medisync-patient-intake-platform",
    title: "MediSync Clinic Scheduling & Patient Intake System",
    category: "Custom Software",
    industry: "Healthcare",
    client: "MediSync Clinics (Placeholder)",
    timeline: "12 Weeks",
    summary:
      "A unified appointment scheduling, digital intake, and encrypted records portal tailored for multi-location outpatient clinics.",
    stack: ["React", "Node.js", "PostgreSQL", "AWS", "TypeScript"],
    outcomes: [
      { label: "No-show reduction", value: "-41%" },
      { label: "Front-desk phone load", value: "-52%" },
      { label: "Check-in time saved", value: "11 min/visit" },
    ],
    image: makeProjectPreview({
      bgStart: "#ecfeff",
      bgEnd: "#eff4fc",
      accent: "#06b6d4",
      badge: "HEALTHCARE",
      lines: "M270 262 L292 262 L306 236 L324 286 L342 252 L368 252",
    }),
    imageAlt:
      "MediSync secure healthcare scheduling and encrypted patient intake interface",
    problem:
      "Paper intake forms and phone-only booking created lobby bottlenecks, transcription errors, and frequent missed appointments.",
    solution:
      "We built a responsive patient portal with real-time practitioner slot availability, pre-visit digital consent forms, and automated SMS/email reminders.",
    results: [
      "Cut appointment no-shows by 41% via automated two-way confirmation reminders.",
      "Reduced front-desk phone scheduling volume by more than half across four clinics.",
      "Delivered role-based access controls and full audit trails for sensitive records.",
    ],
  },
  {
    slug: "nestline-real-estate-seo-portal",
    title: "NestLine Property Discovery & Local SEO Platform",
    category: "Web & SEO",
    industry: "Real Estate",
    client: "NestLine Realty (Placeholder)",
    timeline: "7 Weeks",
    summary:
      "A fast, map-assisted property directory engineered with programmatic neighborhood landing pages, schema markup, and instant agent lead routing.",
    stack: ["Next.js", "TypeScript", "MongoDB", "Technical SEO", "Maps API"],
    outcomes: [
      { label: "Qualified organic leads", value: "+115%" },
      { label: "Indexed location pages", value: "240+" },
      { label: "Lead routing latency", value: "< 10 sec" },
    ],
    image: makeProjectPreview({
      bgStart: "#eff4fc",
      bgEnd: "#eef4ff",
      accent: "#006cfa",
      badge: "WEB & SEO",
      lines: "M270 292 L298 268 L328 248 L368 224",
    }),
    imageAlt:
      "NestLine property search browser interface featuring neighborhood filters and SEO structure",
    liveUrl: "https://www.scaalable.com/seo",
    problem:
      "Legacy listing pages loaded slowly, lacked crawlable neighborhood structure, and dropped buyer inquiries into an unmonitored inbox.",
    solution:
      "We redesigned the property search experience with clean semantic URLs, RealEstateListing structured data, Core Web Vitals optimization, and instant CRM webhook routing.",
    results: [
      "More than doubled qualified organic buyer inquiries within four months of launch.",
      "Ranked 240+ hyper-local neighborhood pages cleanly with zero duplicate-index bloat.",
      "Connected every inquiry directly to the assigned regional advisor in under 10 seconds.",
    ],
  },
  {
    slug: "scalegrid-b2b-operations-hub",
    title: "ScaleGrid B2B Order & Fleet Visibility Platform",
    category: "SaaS & Web Apps",
    industry: "Logistics",
    client: "ScaleGrid Freight (Placeholder)",
    timeline: "11 Weeks",
    summary:
      "A self-serve shipment tracking, dispatch coordination, and digital proof-of-delivery web platform for regional B2B logistics operators.",
    stack: ["React", "Node.js", "PostgreSQL", "REST APIs", "Cloudflare"],
    outcomes: [
      { label: "Status inquiry calls cut", value: "-68%" },
      { label: "Same-day POD billing", value: "97%" },
      { label: "Dispatch visibility", value: "Real-time" },
    ],
    image: makeProjectPreview({
      bgStart: "#eef4ff",
      bgEnd: "#dae1f6",
      accent: "#0056d6",
      badge: "LOGISTICS",
      lines: "M270 282 L305 256 L334 266 L368 230",
    }),
    imageAlt:
      "ScaleGrid B2B SaaS logistics platform displaying shipment status and dispatch metrics",
    problem:
      "Customers constantly phoned dispatchers for shipment ETAs while paper delivery receipts delayed invoicing by up to a week.",
    solution:
      "We created a mobile-ready driver proof-of-delivery flow paired with a live customer tracking link and automated invoice-ready status updates.",
    results: [
      "Reduced inbound shipment status calls by 68% through self-serve tracking links.",
      "Enabled same-day billing verification on 97% of completed dispatches.",
      "Unified warehouse, driver, and account-manager views on one shared API.",
    ],
  },
];

export const projectsBySlug = Object.fromEntries(
  projects.map((project) => [project.slug, project]),
);

export const resolveProjectBySlug = (rawSlug) => {
  if (typeof rawSlug !== "string") return null;
  const normalized = rawSlug.trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(normalized)) return null;
  return Object.prototype.hasOwnProperty.call(projectsBySlug, normalized)
    ? projectsBySlug[normalized]
    : null;
};

export const isSafeExternalHttpsUrl = (rawUrl) => {
  if (typeof rawUrl !== "string") return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const projectCategories = [
  "All",
  ...Array.from(new Set(projects.map((project) => project.category))),
];

/* ==========================================================================
   SEO DESCRIPTORS
   ========================================================================== */

export const projectsSeo = () => ({
  meta: {
    title: "Projects & Case Studies | Web, SaaS & AI Work | Scaalable",
    description:
      "Explore Scaalable's portfolio of custom web applications, SaaS platforms, AI automation workflows, e-commerce builds, and technical SEO projects.",
    canonical: absoluteUrl(PROJECTS_PATH),
    ...(SHOW_PROJECTS ? {} : { robots: "noindex, nofollow" }),
  },
  jsonLd: [
    webPage({
      path: PROJECTS_PATH,
      title: "Projects & Case Studies | Web, SaaS & AI Work | Scaalable",
      description:
        "Explore Scaalable's portfolio of custom web applications, SaaS platforms, AI automation workflows, e-commerce builds, and technical SEO projects.",
      type: "CollectionPage",
    }),
    breadcrumbs([{ name: "Projects", path: PROJECTS_PATH }]),
  ],
});

export const projectDetailSeo = (project) => {
  const path = `${PROJECTS_PATH}/${project.slug}`;
  const title = `${project.title} | Scaalable Case Study`;

  return {
    meta: {
      title,
      description: project.summary,
      canonical: absoluteUrl(path),
      ...(SHOW_PROJECTS ? {} : { robots: "noindex, nofollow" }),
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

/* ==========================================================================
   PERFORMANCE & INTERACTION UTILITIES (PAGE-SCOPED)
   ========================================================================== */

export const scheduleAfterPaint = (callback) => {
  if (typeof window === "undefined") return () => {};
  let idleId = 0;
  let timerId = 0;
  const rafId = window.requestAnimationFrame(() => {
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(callback, { timeout: 300 });
    } else {
      timerId = window.setTimeout(callback, 1);
    }
  });
  return () => {
    window.cancelAnimationFrame(rafId);
    if (idleId && typeof window.cancelIdleCallback === "function") {
      window.cancelIdleCallback(idleId);
    }
    if (timerId) {
      window.clearTimeout(timerId);
    }
  };
};

const scrollListeners = new Set();
let scrollListening = false;
let scrollRafId = 0;

const notifyScrollListeners = () => {
  scrollRafId = 0;
  const y = window.scrollY || 0;
  scrollListeners.forEach((listener) => listener(y));
};

const handleWindowScroll = () => {
  if (!scrollRafId) {
    scrollRafId = window.requestAnimationFrame(notifyScrollListeners);
  }
};

export const subscribeSharedScroll = (listener) => {
  if (typeof window === "undefined") return () => {};
  scrollListeners.add(listener);
  if (!scrollListening) {
    window.addEventListener("scroll", handleWindowScroll, { passive: true });
    scrollListening = true;
  }
  return () => {
    scrollListeners.delete(listener);
    if (scrollListeners.size === 0 && scrollListening) {
      window.removeEventListener("scroll", handleWindowScroll);
      scrollListening = false;
      if (scrollRafId) {
        window.cancelAnimationFrame(scrollRafId);
        scrollRafId = 0;
      }
    }
  };
};

export const attachDelegatedSpotlight = (
  containerEl,
  selector = ".prj-spotlight-card",
) => {
  if (!containerEl || typeof window === "undefined") return () => {};
  let frameId = 0;
  let activeCard = null;

  const resetActive = () => {
    if (activeCard) {
      activeCard.style.setProperty("--mx", "50%");
      activeCard.style.setProperty("--my", "50%");
      activeCard = null;
    }
  };

  const onPointerMove = (event) => {
    if (event.pointerType !== "mouse") return;
    const card = event.target?.closest?.(selector);
    if (!card) return;
    if (activeCard && activeCard !== card) resetActive();
    activeCard = card;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    window.cancelAnimationFrame(frameId);
    frameId = window.requestAnimationFrame(() => {
      card.style.setProperty("--mx", `${x.toFixed(1)}%`);
      card.style.setProperty("--my", `${y.toFixed(1)}%`);
    });
  };

  const onPointerLeave = () => {
    window.cancelAnimationFrame(frameId);
    resetActive();
  };

  containerEl.addEventListener("pointermove", onPointerMove, { passive: true });
  containerEl.addEventListener("pointerleave", onPointerLeave, {
    passive: true,
  });

  return () => {
    window.cancelAnimationFrame(frameId);
    resetActive();
    containerEl.removeEventListener("pointermove", onPointerMove);
    containerEl.removeEventListener("pointerleave", onPointerLeave);
  };
};
