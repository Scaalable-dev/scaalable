import { absoluteUrl } from "../../lib/site";
import { breadcrumbs, webPage } from "../../lib/structuredData";

export const INDUSTRIES_PATH = "/industries";

export const industriesMeta = {
  title: "Industries We Serve | Digital Engineering & Growth | Scaalable",
  description:
    "Discover how Scaalable helps startups, SMBs, enterprises, healthcare, finance, SaaS, e-commerce, and logistics teams build, scale, and automate.",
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

export const industriesHero = {
  badge: "Industries & Sectors",
  title: "Built for Every Stage.",
  titleHighlight: "Tailored to Your Industry.",
  description:
    "We combine software engineering, modern web architecture, UI/UX design, AI automation, and search growth to solve the real bottlenecks inside your sector.",
  primaryCta: {
    text: "Discuss Your Industry",
    to: "/contact#contact-form",
  },
  secondaryCta: {
    text: "Jump to Services Matrix",
    href: "#services-mapping",
  },
};

export const industriesStats = [
  { id: "sectors", value: 15, decimals: 0, suffix: "", label: "Core Industries" },
  {
    id: "blueprints",
    value: 45,
    decimals: 0,
    suffix: "+",
    label: "Solution Tracks",
  },
  {
    id: "practices",
    value: 6,
    decimals: 0,
    suffix: "",
    label: "Core Service Lines",
  },
  {
    id: "tailored",
    value: 100,
    decimals: 0,
    suffix: "%",
    label: "Tailored Roadmaps",
  },
];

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
