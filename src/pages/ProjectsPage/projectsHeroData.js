import { absoluteUrl } from "../../lib/site";
import { breadcrumbs, webPage } from "../../lib/structuredData";
import { SHOW_PROJECTS } from "./projectsData";

export const PROJECTS_PATH = "/projects";

export const projectsHero = {
  badge: "Featured Work",
  title: "Digital Products Engineered",
  titleHighlight: "For Measurable Growth.",
  description:
    "Explore representative web platforms, SaaS systems, AI automation pipelines, and SEO engines designed around speed, reliability, and clear business outcomes.",
  primaryCta: {
    text: "Start Your Project",
    to: "/contact#contact-form",
  },
  secondaryCta: {
    text: "Explore Case Studies",
    href: "#projects-showcase",
  },
};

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
