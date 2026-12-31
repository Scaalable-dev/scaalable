import {
  industries,
} from "../ServicePage/Industries/industriesData";
import { capabilities } from "../ServicePage/servicesData";
import { absoluteUrl } from "../../lib/site";
import { breadcrumbs, webPage } from "../../lib/structuredData";

export const INDUSTRIES_PATH = "/industries";

const safeIndustriesList = Array.isArray(industries) ? industries : [];
const industryBySlugMap = new Map(
  safeIndustriesList.map((item) => [item.id, item]),
);

export const resolveIndustryBySlug = (rawSlug) => {
  if (typeof rawSlug !== "string") return null;
  const normalized = rawSlug.trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(normalized)) return null;
  return industryBySlugMap.get(normalized) ?? null;
};

export const isSafeRouteOrUrl = (rawUrl) => {
  if (typeof rawUrl !== "string") return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
};

export const industriesMeta = {
  title: "Industries We Serve | AI, Web & Software Solutions | Scaalable",
  description:
    "Explore how Scaalable tailors web development, custom software, UI/UX design, AI automation, and technical SEO across 15 industries from startups to enterprise.",
  canonical: absoluteUrl(INDUSTRIES_PATH),
};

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

export const industryDetailSeo = (industry) => {
  const path = `${INDUSTRIES_PATH}/${industry.id}`;
  const title = `${industry.name} Digital & Software Solutions | Scaalable`;
  const description = industry.description.trim();

  return {
    meta: {
      title,
      description,
      canonical: absoluteUrl(path),
    },
    jsonLd: [
      webPage({
        path,
        title,
        description,
        type: "WebPage",
      }),
      breadcrumbs([
        { name: "Industries", path: INDUSTRIES_PATH },
        { name: industry.name, path },
      ]),
    ],
  };
};

/* ==========================================================================
   1 — HERO
   ========================================================================== */

export const industriesHero = {
  badge: "Industries We Serve",
  title: "Tailored Digital Systems",
  titleHighlight: "Built for Your Industry.",
  description:
    "Every sector has its own compliance standards, buyer expectations, and operational bottlenecks. Scaalable pairs domain-focused architecture with web engineering, AI automation, and search growth.",
  primaryCta: {
    text: "Plan Your Solution",
    to: "/contact#contact-form",
  },
  secondaryCta: {
    text: "Browse All Industries",
    href: "#industry-grid",
  },
};

export const industriesStats = [
  {
    id: "sectors",
    value: industries.length,
    decimals: 0,
    suffix: "",
    label: "Specialized Sectors",
  },
  {
    id: "capabilities",
    value: capabilities.length,
    decimals: 0,
    suffix: "",
    label: "Core Service Practices",
  },
  {
    id: "blueprints",
    value: industries.reduce(
      (total, item) => total + (item.blueprintSteps?.length ?? 0),
      0,
    ),
    decimals: 0,
    suffix: "+",
    label: "Industry Blueprint Plays",
  },
  {
    id: "uptime",
    value: 99,
    decimals: 0,
    suffix: "%",
    label: "On-Schedule Delivery",
  },
];

/* ==========================================================================
   2 — INDUSTRY CARDS GRID
   ========================================================================== */

export const industryGridIntro = {
  badge: "Industry Directory",
  title: "15 Sectors. Practical Engineering From Day One.",
  description:
    "Review how our team supports startups, mid-market operators, and regulated enterprises with workflows built around real business outcomes.",
};

/* ==========================================================================
   3 — SERVICES-TO-INDUSTRY MAPPING
   Derives service metadata directly from `capabilities` in servicesData.js
   and links each industry from `industriesData.js` without duplicating data.
   ========================================================================== */

const SERVICE_ROUTES = {
  web: "/website-development",
  uxui: "/ui-ux-design",
  seo: "/seo",
  ai: "/ai-automation",
  software: "/software-engineering",
  growth: "/digital-growth",
  itsupport: "/it-support-managed-services",
};

const capabilityLookup = new Map(
  capabilities.map((cap) => [
    cap.id,
    {
      id: cap.id,
      name: cap.name,
      eyebrow: cap.eyebrow,
      icon: cap.icon,
      to: SERVICE_ROUTES[cap.id] ?? "/services",
    },
  ]),
);

const INDUSTRY_CAPABILITY_MAP = {
  startups: ["software", "uxui", "web", "ai"],
  smbs: ["web", "seo", "ai", "growth"],
  enterprise: ["software", "ai", "uxui", "itsupport"],
  healthcare: ["software", "uxui", "ai", "itsupport"],
  "real-estate": ["web", "seo", "growth", "ai"],
  education: ["web", "uxui", "software", "ai"],
  finance: ["software", "uxui", "itsupport", "ai"],
  ecommerce: ["web", "uxui", "seo", "growth"],
  restaurants: ["web", "seo", "growth", "ai"],
  hospitality: ["web", "uxui", "seo", "growth"],
  legal: ["web", "software", "ai", "seo"],
  manufacturing: ["software", "ai", "itsupport", "uxui"],
  logistics: ["software", "ai", "web", "itsupport"],
  saas: ["software", "uxui", "growth", "seo"],
  professional: ["web", "seo", "uxui", "ai"],
};

export const serviceMappingIntro = {
  badge: "Capability Mapping",
  title: "How Our Services Map to Each Industry",
  description:
    "Filter by capability or scan across all 15 sectors to see how web engineering, UI/UX, AI automation, SEO, and managed IT come together.",
};

export const serviceFilterOptions = [
  { id: "all", label: "All Capabilities" },
  ...capabilities.map((cap) => ({
    id: cap.id,
    label: cap.name,
    to: SERVICE_ROUTES[cap.id] ?? "/services",
  })),
];

export const getServicesForIndustry = (industryId) => {
  const ids = INDUSTRY_CAPABILITY_MAP[industryId] ?? ["web", "software", "ai"];
  return ids.map((id) => capabilityLookup.get(id)).filter(Boolean);
};

export const formatStepTitle = (rawTitle = "") => {
  const trimmed = rawTitle.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
};

/* ==========================================================================
   PERFORMANCE & INTERACTION UTILITIES (PAGE-SCOPED)
   ========================================================================== */

export const formatIndustryStat = (value, decimals = 0, suffix = "") => {
  const formatted = Number(Number(value).toFixed(decimals)).toLocaleString(
    "en-US",
    {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    },
  );
  return `${formatted}${suffix}`;
};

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
  selector = ".ind-spotlight-card",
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
