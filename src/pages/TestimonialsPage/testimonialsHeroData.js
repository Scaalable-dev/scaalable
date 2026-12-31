import { absoluteUrl } from "../../lib/site";
import { breadcrumbs, webPage } from "../../lib/structuredData";

export const TESTIMONIALS_PATH = "/testimonials";

export const testimonialsMeta = {
  title: "Client Testimonials & Reviews | Scaalable",
  description:
    "Read verified client stories and feedback on Scaalable's website development, custom software engineering, UI/UX design, AI automation, and SEO services.",
  canonical: absoluteUrl(TESTIMONIALS_PATH),
};

export const testimonialsSeo = () => ({
  meta: testimonialsMeta,
  jsonLd: [
    webPage({
      path: TESTIMONIALS_PATH,
      title: testimonialsMeta.title,
      description: testimonialsMeta.description,
      type: "CollectionPage",
    }),
    breadcrumbs([{ name: "Testimonials", path: TESTIMONIALS_PATH }]),
  ],
});

export const testimonialsHero = {
  badge: "Client Testimonials",
  title: "Trusted by Teams",
  titleHighlight: "Building for Scale.",
  description:
    "From fast-moving startups to established enterprises, businesses partner with Scaalable for reliable engineering, thoughtful product design, and measurable digital growth.",
  primaryCta: {
    text: "Start Your Project",
    to: "/contact#contact-form",
  },
  secondaryCta: {
    text: "Explore Our Services",
    to: "/services",
  },
};

export const trustStats = [
  {
    id: "rating",
    value: 5,
    decimals: 1,
    suffix: " / 5",
    label: "Average Client Rating",
  },
  {
    id: "satisfaction",
    value: 98,
    decimals: 0,
    suffix: "%",
    label: "Client Satisfaction",
  },
  {
    id: "projects",
    value: 50,
    decimals: 0,
    suffix: "+",
    label: "Solutions Delivered",
  },
  {
    id: "delivery",
    value: 99,
    decimals: 0,
    suffix: "%",
    label: "On-Schedule Milestones",
  },
];

export const formatStatValue = (value, decimals = 0, suffix = "") => {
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
  selector = ".tp-spotlight-card",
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
