import { absoluteUrl } from "../../lib/site";
import { breadcrumbs, webPage } from "../../lib/structuredData";

export const INSIGHTS_PATH = "/insights";
export const BLOG_PATH = "/blog";

export const insightsSeo = () => ({
  meta: {
    title: "Insights & Guides | Scaalable Insights",
    description:
      "Explore Scaalable's articles and guides on software development, website engineering, UI/UX design, AI automation solutions, and practical SEO.",
    canonical: absoluteUrl(INSIGHTS_PATH),
  },
  jsonLd: [
    webPage({
      path: INSIGHTS_PATH,
      title: "Insights & Guides | Scaalable Insights",
      description:
        "Explore Scaalable's articles and guides on software development, website engineering, UI/UX design, AI automation solutions, and practical SEO.",
      type: "Blog",
    }),
    breadcrumbs([{ name: "Insights", path: INSIGHTS_PATH }]),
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
