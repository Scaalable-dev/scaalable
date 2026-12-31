import { absoluteUrl } from "../../lib/site";
import { articleSchema, breadcrumbs, webPage } from "../../lib/structuredData";

export const INSIGHTS_PATH = "/insights";
export const LEGACY_BLOG_PATH = "/blog";

export const blogSeo = () => ({
  meta: {
    title: "Scaalable Insights | Web, AI, UX & SEO Guides",
    description:
      "Explore insights on website development, UI/UX engineering, SEO, AI automation and digital growth from Scaalable.",
    canonical: absoluteUrl(INSIGHTS_PATH),
  },
  jsonLd: [
    webPage({
      path: INSIGHTS_PATH,
      title: "Scaalable Insights | Web, AI, UX & SEO Guides",
      description:
        "Explore insights on website development, UI/UX engineering, SEO, AI automation and digital growth from Scaalable.",
      type: "CollectionPage",
    }),
    breadcrumbs([{ name: "Insights", path: INSIGHTS_PATH }]),
  ],
});

export const blogArticles = {
  "about-scaalable": {
    slug: "about-scaalable",
    categorySlug: "about-scaalable",
    title: "About Scaalable: Building, Scaling & Growing Companies with Tech",
    category: "About Scaalable",
    intro: "How Technology is Helping us Grow and Evolve Our Business. The how, when, and where of technology is expanding how to build, operate, and grow a business. Whether you're exploring the Web, investing in software, leveraging AI, automating, improving your search appearance, or creating your digital marketing strategies, your business needs practical and scalable solutions.",
    sections: [
      ["What Is Scaalable?", "Scaalable is a technology and digital solutions company that combines software development, web development, UI/UX, AI, automation, SEO, digital growth, and IT support. Scaalable defines the bigger business goal and doesn't see each tech need as an isolated problem."],
      ["Our Mission", "At Scaalable we want to help companies leverage technology to address everyday problems, boost efficiency, make them visible online and generate long-term leads. The primary emphasis is not just on the delivery of the technology, but on understanding the business requirement and devising tangible solutions that offer real value."],
      ["What Offerings Does Scaalable Supply?", "Scaalable offers website and web development, UI/UX design, software development, artificial intelligence and business automation, SEO and search optimization, digital growth, and IT support and managed services."],
      ["Who Does Scaalable Work With?", "Scaalable supports startups, scaling businesses, e-commerce websites and enterprises at various levels of their digital development."],
      ["How Does Scaalable Work?", "Scaalable follows a structured process: Discovery, Research, Planning, Design, Engineering, Quality, Launch and Growth. The process starts with insights into the business, objectives, users, problems and requirements."],
    ]
  },
  "website-design-development": {
    slug: "website-design-development",
    categorySlug: "software-development",
    title: "Website Design and Development: A Complete Guide for Modern Businesses",
    category: "Website Development",
    intro: "Today, the first point of contact for most prospective customers can be found in the form of a company's website. A slick, professional website can help establish trustworthiness, showcase what you bring to the table and generate enquiries.",
    sections: [
      ["Introduction to Website Design and Development", "Website design refers to the appearance and usability of a website: layout, navigation, colour scheme, typography, responsive design and user interface. Website development is how the website gets built and can include the database, frontend development, backend development and APIs."],
      ["Why Is Website Design and Development Important for a Business?", "A website can be an integral part of a company's digital systems and customer experience. A feature-rich website can create a professional online appearance, build trust and credibility, explain products and services clearly, generate leads and enquiries, promote SEO and online presence, and enhance customer engagement."],
      ["What Is the Process of Website Development?", "Successful website design and development brings user experience, technology, performance, security, content, search optimization and business goals together into a website that makes sense for users and the business."]
    ],
    faqs: [["Why is website development important for SEO?", "Website development supports the technical foundation and user experience that help a website be accessible and discoverable."]]
  },
  "ui-ux-engineering": {
    slug: "ui-ux-engineering",
    categorySlug: "ui-ux",
    title: "UI/UX Engineering: Build Better Digital Experiences for Businesses Today",
    category: "UI / UX",
    intro: "In a digital-first world, we want digital products, websites, and apps to be simple, easy to find our way around, quick to load, and user-friendly. UI/UX Engineering combines user interface design, user experience, design systems, interaction design and engineering to create intuitive and functional digital experiences.",
    sections: [
      ["What Is UI/UX Engineering?", "UI relates to a digital product's visual and interactive design, including buttons, fonts, colour palettes, icons, navigation, forms and components. UX refers to the overall experience users have with a website, app or other digital product."],
      ["Why Is UI/UX Engineering Important?", "A good user experience design can enhance usability, engagement, customer satisfaction and conversion rates for startups, growing companies, e-commerce and enterprise organizations."],
      ["What Are the Basics of UI/UX Engineering?", "UI/UX engineering brings design systems, interaction design and engineering together to create clear, functional and user-friendly digital experiences."],
      ["How Does UI/UX Support SEO, AEO and GEO?", "Descriptive headlines, quick direct answers, FAQs, defined services, and value-focused content can help make digital content clearer to users and search experiences."]
    ],
    faqs: [["What is UI/UX Engineering?", "UI/UX Engineering combines interface design, user experience, design systems, interaction design and engineering."]]
  },
  "search-engine-optimization": {
    slug: "search-engine-optimization",
    categorySlug: "seo-aeo-geo",
    title: "Search Engine Optimization: A Practical Guide to Growing Your Online Visibility",
    category: "SEO",
    intro: "Search Engine Optimisation (SEO) is the art of improving your site's visibility to search engines and its discoverability to users. Successful SEO is about providing a relevant, credible, and technically accessible experience for real people.",
    sections: [
      ["Search Engine Optimization Definition", "When you optimize the content, architecture, and technical elements of a website, it can improve how search engines understand and rank its pages."],
      ["Why Is SEO Important for Businesses?", "Organic visibility can support website traffic, brand awareness, lead generation and long-term digital growth."],
      ["How Does SEO Work?", "SEO includes content, site architecture and technical elements that help search engines understand what a website or page discusses."],
      ["What Is Technical SEO?", "Technical SEO focuses on improving the foundation of a website so search engines can access and understand it."],
      ["What Is the Relationship Between SEO, AEO, and GEO?", "SEO, AEO and GEO are related approaches to improving visibility across evolving search experiences."]
    ],
    faqs: [["What is Search Engine Optimization?", "Search engine optimization (SEO) is the process of improving a site's visibility to search engines and discoverability to users."], ["Why is SEO important for a business?", "SEO can support organic visibility, website traffic, brand awareness, lead generation and long-term digital growth."]]
  },
  "ai-automation-solutions": {
    slug: "ai-automation-solutions",
    categorySlug: "ai-automation",
    title: "Artificial Intelligence Automation Solutions: How Firms Can Work Smarter and Grow Faster",
    category: "AI & Automation",
    intro: "Employees spend hours answering questions, gathering data, creating leads, preparing reports and completing tedious admin tasks. AI-powered automation solutions can automate routine tasks, optimize current operations, and leverage business assets.",
    sections: [
      ["What Are AI Automation Solutions?", "AI automation combines automation technology and artificial intelligence to execute or assist a business task with little to no human intervention."],
      ["Why Does Automation Using AI Matter for Businesses?", "As businesses grow, processes become more complex. More customers mean more enquiries, data and administration. Without systems, teams risk delays, gaps, duplications and inconsistency."],
      ["How Can AI Automation Benefit Your Business?", "AI automation can reduce repetitive manual tasks, respond to common customer questions faster, organize and process information more efficiently, and improve lead management and follow-ups."],
      ["How Does AI Automation Implementation Work?", "Solutions can combine AI agents, chatbots, APIs, machine learning, natural language processing and workflow automation tools. The goal is to target processes where technology can create more time, eliminate busywork and empower people to make smarter choices."]
    ],
    faqs: [["What is AI automation?", "AI automation uses artificial intelligence with automation technology to execute or assist business tasks with little to no human intervention."]]
  }
};

export const featuredArticlesList = [
  {
    id: "website-design-development",
    category: "Website Development",
    categorySlug: "software-development",
    title: "Website Design and Development: A Complete Guide for Modern Businesses",
    description: "A professional website brings together user experience, technology, performance, security, content, search optimization and business goals.",
    href: "/insights/website-design-development",
  },
  {
    id: "ui-ux-engineering",
    category: "UI / UX",
    categorySlug: "ui-ux",
    title: "UI/UX Engineering: Build Better Digital Experiences for Businesses Today",
    description: "Explore how user interface design, user experience, design systems, interaction design and engineering create intuitive digital experiences.",
    href: "/insights/ui-ux-engineering",
  },
  {
    id: "search-engine-optimization",
    category: "SEO",
    categorySlug: "seo-aeo-geo",
    title: "Search Engine Optimization: A Practical Guide to Growing Your Online Visibility",
    description: "Learn how relevant content, site architecture and technical accessibility support organic visibility and long-term digital growth.",
    href: "/insights/search-engine-optimization",
  },
  {
    id: "ai-automation-solutions",
    category: "AI & Automation",
    categorySlug: "ai-automation",
    title: "Artificial Intelligence Automation Solutions: How Firms Can Work Smarter and Grow Faster",
    description: "See how AI-powered automation can reduce repetitive work, improve operations and help teams focus on higher-value decisions.",
    href: "/insights/ai-automation-solutions",
  },
];

/* Lightweight presentation metadata keyed by slug — keeps blogArticles
   as the single source of truth with zero duplicated article content. */
export const articleDatesBySlug = {
  "about-scaalable": "2026-08-12",
  "website-design-development": "2026-09-02",
  "ui-ux-engineering": "2026-09-08",
  "search-engine-optimization": "2026-09-14",
  "ai-automation-solutions": "2026-09-18",
};

export const formatArticleDate = (isoDate) => {
  if (!isoDate) return "";
  const date = new Date(`${isoDate}T00:00:00Z`);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
};

export const calculateReadTime = (art) => {
  if (!art) return 3;
  let words = (art.intro || "").split(/\s+/).length;
  if (art.sections) {
    art.sections.forEach(([h, b]) => {
      words += (h || "").split(/\s+/).length + (b || "").split(/\s+/).length;
    });
  }
  if (art.faqs) {
    art.faqs.forEach(([q, a]) => {
      words += (q || "").split(/\s+/).length + (a || "").split(/\s+/).length;
    });
  }
  return Math.max(2, Math.ceil(words / 175));
};

export const insightsArticlesList = Object.values(blogArticles).map(
  (article) => ({
    id: article.slug,
    slug: article.slug,
    category: article.category,
    categorySlug: article.categorySlug,
    title: article.title,
    description: article.intro,
    date: articleDatesBySlug[article.slug] ?? "2026-09-18",
    dateLabel: formatArticleDate(articleDatesBySlug[article.slug] ?? "2026-09-18"),
    readTime: calculateReadTime(article),
    href: `${INSIGHTS_PATH}/${article.slug}`,
  }),
);

export const articleSeo = (slug) => {
  const article = blogArticles[slug];
  if (!article) return blogSeo();

  const path = `${INSIGHTS_PATH}/${slug}`;
  const datePublished = articleDatesBySlug[slug] ?? "2026-09-18";

  return {
    meta: {
      title: `${article.title} | Scaalable Insights`,
      description: article.intro,
      canonical: absoluteUrl(path),
    },
    jsonLd: [
      webPage({
        path,
        title: article.title,
        description: article.intro,
        type: "Article",
      }),
      articleSchema({
        path,
        title: article.title,
        description: article.intro,
        datePublished,
        category: article.category,
      }),
      breadcrumbs([
        { name: "Insights", path: INSIGHTS_PATH },
        { name: article.category, path },
      ]),
    ],
  };
};
