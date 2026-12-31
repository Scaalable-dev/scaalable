import { absoluteUrl } from "../../lib/site";
import { article as articleJsonLd, breadcrumbs, webPage } from "../../lib/structuredData";

export const INSIGHTS_PATH = "/insights";
export const MAX_SEARCH_LENGTH = 100;

export const sanitizeSearchQuery = (rawValue) => {
  if (typeof rawValue !== "string") return "";
  return rawValue.slice(0, MAX_SEARCH_LENGTH);
};

export const isSafeShareHref = (rawUrl) => {
  if (typeof rawUrl !== "string") return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
};

export const calculateReadTime = (item) => {
  if (!item) return 3;
  let words = (item.intro || "").split(/\s+/).length;
  if (item.sections) {
    item.sections.forEach(([heading, body]) => {
      words += (heading || "").split(/\s+/).length + (body || "").split(/\s+/).length;
    });
  }
  if (item.faqs) {
    item.faqs.forEach(([q, a]) => {
      words += (q || "").split(/\s+/).length + (a || "").split(/\s+/).length;
    });
  }
  return Math.max(2, Math.ceil(words / 175));
};

export const formatArticleDate = (isoDate) => {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
};

export const insightsSeo = () => ({
  meta: {
    title: "Insights & Guides | Scaalable Insights",
    description:
      "Explore insights on website development, UI/UX engineering, SEO, AI automation and digital growth from Scaalable.",
    canonical: absoluteUrl(INSIGHTS_PATH),
  },
  jsonLd: [
    webPage({
      path: INSIGHTS_PATH,
      title: "Insights & Guides | Scaalable Insights",
      description:
        "Explore insights on website development, UI/UX engineering, SEO, AI automation and digital growth from Scaalable.",
      type: "CollectionPage",
    }),
    breadcrumbs([{ name: "Insights", path: INSIGHTS_PATH }]),
  ],
});

/* Backwards-compatible alias */
export const blogSeo = insightsSeo;

export const blogArticles = {
  "about-scaalable": {
    slug: "about-scaalable",
    categorySlug: "about-scaalable",
    title: "About Scaalable: Building, Scaling & Growing Companies with Tech",
    category: "About Scaalable",
    publishedAt: "2026-09-05",
    intro:
      "How Technology is Helping us Grow and Evolve Our Business. The how, when, and where of technology is expanding how to build, operate, and grow a business. Whether you're exploring the Web, investing in software, leveraging AI, automating, improving your search appearance, or creating your digital marketing strategies, your business needs practical and scalable solutions.",
    sections: [
      [
        "What Is Scaalable?",
        "Scaalable is a technology and digital solutions company that combines software development, web development, UI/UX, AI, automation, SEO, digital growth, and IT support. Scaalable defines the bigger business goal and doesn't see each tech need as an isolated problem.",
      ],
      [
        "Our Mission",
        "At Scaalable we want to help companies leverage technology to address everyday problems, boost efficiency, make them visible online and generate long-term leads. The primary emphasis is not just on the delivery of the technology, but on understanding the business requirement and devising tangible solutions that offer real value.",
      ],
      [
        "What Offerings Does Scaalable Supply?",
        "Scaalable offers website and web development, UI/UX design, software development, artificial intelligence and business automation, SEO and search optimization, digital growth, and IT support and managed services.",
      ],
      [
        "Who Does Scaalable Work With?",
        "Scaalable supports startups, scaling businesses, e-commerce websites and enterprises at various levels of their digital development.",
      ],
      [
        "How Does Scaalable Work?",
        "Scaalable follows a structured process: Discovery, Research, Planning, Design, Engineering, Quality, Launch and Growth. The process starts with insights into the business, objectives, users, problems and requirements.",
      ],
    ],
  },
  "website-design-development": {
    slug: "website-design-development",
    categorySlug: "software-development",
    title: "Website Design and Development: A Complete Guide for Modern Businesses",
    category: "Website Development",
    publishedAt: "2026-09-14",
    intro:
      "Today, the first point of contact for most prospective customers can be found in the form of a company's website. A slick, professional website can help establish trustworthiness, showcase what you bring to the table and generate enquiries.",
    sections: [
      [
        "Introduction to Website Design and Development",
        "Website design refers to the appearance and usability of a website: layout, navigation, colour scheme, typography, responsive design and user interface. Website development is how the website gets built and can include the database, frontend development, backend development and APIs.",
      ],
      [
        "Why Is Website Design and Development Important for a Business?",
        "A website can be an integral part of a company's digital systems and customer experience. A feature-rich website can create a professional online appearance, build trust and credibility, explain products and services clearly, generate leads and enquiries, promote SEO and online presence, and enhance customer engagement.",
      ],
      [
        "What Is the Process of Website Development?",
        "Successful website design and development brings user experience, technology, performance, security, content, search optimization and business goals together into a website that makes sense for users and the business.",
      ],
    ],
    faqs: [
      [
        "Why is website development important for SEO?",
        "Website development supports the technical foundation and user experience that help a website be accessible and discoverable.",
      ],
    ],
  },
  "ui-ux-engineering": {
    slug: "ui-ux-engineering",
    categorySlug: "ui-ux",
    title: "UI/UX Engineering: Build Better Digital Experiences for Businesses Today",
    category: "UI / UX",
    publishedAt: "2026-09-22",
    intro:
      "In a digital-first world, we want digital products, websites, and apps to be simple, easy to find our way around, quick to load, and user-friendly. UI/UX Engineering combines user interface design, user experience, design systems, interaction design and engineering to create intuitive and functional digital experiences.",
    sections: [
      [
        "What Is UI/UX Engineering?",
        "UI relates to a digital product's visual and interactive design, including buttons, fonts, colour palettes, icons, navigation, forms and components. UX refers to the overall experience users have with a website, app or other digital product.",
      ],
      [
        "Why Is UI/UX Engineering Important?",
        "A good user experience design can enhance usability, engagement, customer satisfaction and conversion rates for startups, growing companies, e-commerce and enterprise organizations.",
      ],
      [
        "What Are the Basics of UI/UX Engineering?",
        "UI/UX engineering brings design systems, interaction design and engineering together to create clear, functional and user-friendly digital experiences.",
      ],
      [
        "How Does UI/UX Support SEO, AEO and GEO?",
        "Descriptive headlines, quick direct answers, FAQs, defined services, and value-focused content can help make digital content clearer to users and search experiences.",
      ],
    ],
    faqs: [
      [
        "What is UI/UX Engineering?",
        "UI/UX Engineering combines interface design, user experience, design systems, interaction design and engineering.",
      ],
    ],
  },
  "search-engine-optimization": {
    slug: "search-engine-optimization",
    categorySlug: "seo-aeo-geo",
    title: "Search Engine Optimization: A Practical Guide to Growing Your Online Visibility",
    category: "SEO",
    publishedAt: "2026-10-03",
    intro:
      "Search Engine Optimisation (SEO) is the art of improving your site's visibility to search engines and its discoverability to users. Successful SEO is about providing a relevant, credible, and technically accessible experience for real people.",
    sections: [
      [
        "Search Engine Optimization Definition",
        "When you optimize the content, architecture, and technical elements of a website, it can improve how search engines understand and rank its pages.",
      ],
      [
        "Why Is SEO Important for Businesses?",
        "Organic visibility can support website traffic, brand awareness, lead generation and long-term digital growth.",
      ],
      [
        "How Does SEO Work?",
        "SEO includes content, site architecture and technical elements that help search engines understand what a website or page discusses.",
      ],
      [
        "What Is Technical SEO?",
        "Technical SEO focuses on improving the foundation of a website so search engines can access and understand it.",
      ],
      [
        "What Is the Relationship Between SEO, AEO, and GEO?",
        "SEO, AEO and GEO are related approaches to improving visibility across evolving search experiences.",
      ],
    ],
    faqs: [
      [
        "What is Search Engine Optimization?",
        "Search engine optimization (SEO) is the process of improving a site's visibility to search engines and discoverability to users.",
      ],
      [
        "Why is SEO important for a business?",
        "SEO can support organic visibility, website traffic, brand awareness, lead generation and long-term digital growth.",
      ],
    ],
  },
  "ai-automation-solutions": {
    slug: "ai-automation-solutions",
    categorySlug: "ai-automation",
    title: "Artificial Intelligence Automation Solutions: How Firms Can Work Smarter and Grow Faster",
    category: "AI & Automation",
    publishedAt: "2026-10-14",
    featured: true,
    intro:
      "Employees spend hours answering questions, gathering data, creating leads, preparing reports and completing tedious admin tasks. AI-powered automation solutions can automate routine tasks, optimize current operations, and leverage business assets.",
    sections: [
      [
        "What Are AI Automation Solutions?",
        "AI automation combines automation technology and artificial intelligence to execute or assist a business task with little to no human intervention.",
      ],
      [
        "Why Does Automation Using AI Matter for Businesses?",
        "As businesses grow, processes become more complex. More customers mean more enquiries, data and administration. Without systems, teams risk delays, gaps, duplications and inconsistency.",
      ],
      [
        "How Can AI Automation Benefit Your Business?",
        "AI automation can reduce repetitive manual tasks, respond to common customer questions faster, organize and process information more efficiently, and improve lead management and follow-ups.",
      ],
      [
        "How Does AI Automation Implementation Work?",
        "Solutions can combine AI agents, chatbots, APIs, machine learning, natural language processing and workflow automation tools. The goal is to target processes where technology can create more time, eliminate busywork and empower people to make smarter choices.",
      ],
    ],
    faqs: [
      [
        "What is AI automation?",
        "AI automation uses artificial intelligence with automation technology to execute or assist business tasks with little to no human intervention.",
      ],
    ],
  },
};

/* Derived list from `blogArticles` so article copy is never duplicated. */
export const featuredArticlesList = Object.values(blogArticles)
  .map((item) => ({
    id: item.slug,
    slug: item.slug,
    category: item.category,
    categorySlug: item.categorySlug,
    title: item.title,
    description: item.intro,
    publishedAt: item.publishedAt,
    publishedLabel: formatArticleDate(item.publishedAt),
    readTime: calculateReadTime(item),
    featured: Boolean(item.featured),
    href: `${INSIGHTS_PATH}/${item.slug}`,
  }))
  .sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""));

export const articleCategories = [
  "All",
  ...Array.from(new Set(featuredArticlesList.map((item) => item.category))),
];

export const resolveArticleSlug = (rawSlug, pathname = "") => {
  if (typeof rawSlug === "string") {
    const normalized = rawSlug.trim().toLowerCase();
    if (
      /^[a-z0-9-]+$/.test(normalized) &&
      Object.prototype.hasOwnProperty.call(blogArticles, normalized)
    ) {
      return normalized;
    }
  }
  if (
    typeof pathname === "string" &&
    pathname.includes("future-proofing-your-brain")
  ) {
    return "ai-automation-solutions";
  }
  return null;
};

export const articleSeo = (slug) => {
  const item = blogArticles[slug];
  if (!item) return null;

  const path = `${INSIGHTS_PATH}/${slug}`;
  const title = `${item.title} | Scaalable Insights`;

  return {
    meta: {
      title,
      description: item.intro,
      canonical: absoluteUrl(path),
    },
    jsonLd: [
      webPage({
        path,
        title: item.title,
        description: item.intro,
        type: "WebPage",
      }),
      articleJsonLd({
        path,
        title: item.title,
        description: item.intro,
        datePublished: item.publishedAt,
        section: item.category,
      }),
      breadcrumbs([
        { name: "Insights", path: INSIGHTS_PATH },
        { name: item.category, path },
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
  selector = ".ins-spotlight-card",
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
