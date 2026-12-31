/* ==========================================================================
   PRERENDER

   Runs after both Vite builds. Renders each real route with the SSR bundle
   and writes a complete static HTML file for it, so a crawler that does not
   execute JavaScript sees the page's actual content, title, canonical and
   structured data rather than the empty shell every route used to serve.

   Output is directory-style — dist/about/index.html — because static hosts
   serve a matching file before falling back to the single-page rewrite. The
   rewrite still handles everything else, the 404 route included.

   The app is not hydrated: main.jsx still calls createRoot, which clears the
   container and renders fresh in a single commit. That costs one extra render
   of markup the browser already has, and buys immunity from the hydration
   mismatches that animation-heavy trees are prone to.
   ========================================================================== */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  PROJECTS_PATH,
  SHOW_PROJECTS,
  projects,
  render,
  renderPageJsonLdHtml,
  renderPageMetaHtml,
  routes,
} from "../.prerender/entry-server.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");

/* Which source module backs each route, so the manifest lookup below can find
   the chunk and stylesheet the route needs. These are the exact specifiers
   App.jsx lazy-imports, resolved to manifest keys. */
const ROUTE_MODULES = {
  "/": "src/pages/HomePage/index.js",
  "/services": "src/pages/ServicePage/index.js",
  "/website-development": "src/pages/WebsiteDevelopmentPage/index.js",
  "/ui-ux-design": "src/pages/UiUxDesignPage/index.js",
  "/seo": "src/pages/SeoPage/index.js",
  "/ai-automation": "src/pages/AiAutomationPage/index.js",
  "/it-support-managed-services": "src/pages/ItSupportPage/index.js",
  "/software-engineering": "src/pages/SoftwareEngineeringPage/index.js",
  "/digital-growth": "src/pages/DigitalGrowthPage/index.js",
  "/about": "src/pages/AboutPage/About.jsx",
  "/industries": "src/pages/IndustriesPage/index.js",
  "/projects": "src/pages/ProjectsPage/index.js",
  "/testimonials": "src/pages/TestimonialsPage/index.js",
  "/contact": "src/pages/ContactPage/index.js",
  "/careers": "src/pages/CareersPage/index.js",
  "/insights": "src/pages/BlogPage/index.js",
  "/404": "src/pages/NotFound.jsx",
};
const routeModuleFor = (path) => {
  if (path.startsWith("/insights/")) {
    return "src/pages/BlogPage/ArticlePage.jsx";
  }

  if (path.startsWith("/careers/")) {
    return "src/pages/CareersPage/index.js";
  }

  if (path.startsWith("/industries/")) {
    return "src/pages/IndustriesPage/IndustryDetailPage.jsx";
  }

  if (path.startsWith("/projects/")) {
    return "src/pages/ProjectsPage/ProjectDetailPage.jsx";
  }

  return ROUTE_MODULES[path];
};
/* ==========================================================================
   ASSET RESOLUTION
   ========================================================================== */

/* Walks a manifest entry's import graph collecting stylesheets. A route chunk
   lists only its own CSS; anything it pulls in through a shared chunk hangs
   off that chunk's entry instead, so the graph has to be followed rather than
   read one level deep. */
const collectCss = (manifest, key, seen = new Set()) => {
  if (!key || seen.has(key)) return [];
  seen.add(key);

  const entry = manifest[key];
  if (!entry) return [];

  return [
    ...(entry.css ?? []),
    ...(entry.imports ?? []).flatMap((next) =>
      collectCss(manifest, next, seen),
    ),
  ];
};

/* ==========================================================================
   HEAD REWRITING
   ========================================================================== */

/* Tags the route supplies itself. They are stripped from the template before
   its own are inserted — index.html carries site-level defaults, and leaving
   them in place would put two og:title values on every page, which a scraper
   resolves by picking one arbitrarily. */
const TEMPLATE_TAGS_TO_REPLACE = [
  /\n?\s*<title>[\s\S]*?<\/title>/i,
  /\n?\s*<link[^>]*rel="canonical"[^>]*>/gi,
  /\n?\s*<meta[^>]*name="description"[^>]*>/gi,
  /\n?\s*<meta[^>]*name="robots"[^>]*>/gi,
  /\n?\s*<meta[^>]*property="og:title"[^>]*>/gi,
  /\n?\s*<meta[^>]*property="og:description"[^>]*>/gi,
  /\n?\s*<meta[^>]*property="og:url"[^>]*>/gi,
  /\n?\s*<meta[^>]*name="twitter:title"[^>]*>/gi,
  /\n?\s*<meta[^>]*name="twitter:description"[^>]*>/gi,
];

const stripTemplateTags = (html) =>
  TEMPLATE_TAGS_TO_REPLACE.reduce(
    (current, pattern) => current.replace(pattern, ""),
    html,
  );

/* ==========================================================================
   BODY
   ========================================================================== */

/* SVG geometry stays intact in prerendered HTML so client hydrateRoot()
   matches the server DOM cleanly without hydration mismatches. */

/* ==========================================================================
   MAIN
   ========================================================================== */

const template = await readFile(join(DIST, "index.html"), "utf8");

const manifest = JSON.parse(
  await readFile(join(DIST, ".vite", "manifest.json"), "utf8"),
);

/* The entry chunk's own CSS is linked in the template; inline both the
   base stylesheet and each route's CSS directly into the prerendered <head>
   so initial paint has zero render-blocking stylesheet round-trips and zero
   FOUC. Client-side navigations still inject destination CSS on demand via
   Vite's module loader. */
const baseCssFiles = collectCss(manifest, "index.html");
const baseCss = new Set(baseCssFiles);
const inlineCssCache = new Map();

const readInlineCss = async (file) => {
  if (!inlineCssCache.has(file)) {
    const raw = await readFile(join(DIST, file), "utf8");
    inlineCssCache.set(file, raw.replace(/<\/style/gi, "<\\/style"));
  }
  return inlineCssCache.get(file);
};

const baseCssBundle = (await Promise.all(baseCssFiles.map(readInlineCss))).join("\n");

let htmlWithInlinedBase = template;
for (const file of baseCssFiles) {
  const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  htmlWithInlinedBase = htmlWithInlinedBase.replace(
    new RegExp(`\\n?\\s*<link[^>]*href="/${escaped}"[^>]*>`, "gi"),
    "",
  );
}
if (baseCssBundle) {
  htmlWithInlinedBase = htmlWithInlinedBase.replace(
    "</head>",
    `  <style data-ssr-css="base">${baseCssBundle}</style>\n  </head>`,
  );
}

for (const route of routes) {
  const seo = route.seo();

  const body = await render(route.path);

  const routeCss = collectCss(manifest, routeModuleFor(route.path)).filter(
    (file) => !baseCss.has(file),
  );
  const routeCssBundle = (await Promise.all(routeCss.map(readInlineCss))).join("\n");

  const head = [
    renderPageMetaHtml(seo.meta),
    renderPageJsonLdHtml(seo.jsonLd),
    routeCssBundle ? `<style data-ssr-css="route">${routeCssBundle}</style>` : "",
  ]
    .filter(Boolean)
    .join("\n    ");

  const html = stripTemplateTags(htmlWithInlinedBase)
    .replace("</head>", `  ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);

  const outPath = join(DIST, route.out);

  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, html, "utf8");

  /* Also emit a sibling flat .html file for non-root directory routes so hosts
     and `vite preview` serve prerendered HTML for both `/route` and `/route/`. */
  if (route.out.endsWith("/index.html") && route.out !== "index.html") {
    const cleanOutPath = join(
      DIST,
      route.out.replace(/\/index\.html$/, ".html"),
    );
    await writeFile(cleanOutPath, html, "utf8");
  }

  const kb = (Buffer.byteLength(html) / 1024).toFixed(1);
  console.log(`prerendered ${route.path.padEnd(10)} -> ${route.out.padEnd(20)} ${kb} kB`);
}

/* Sync dist/sitemap.xml with SHOW_PROJECTS so flipping the single flag in
   src/pages/ProjectsPage/projectsData.js automatically adds or removes
   /projects and its case-study slugs without editing sitemap.xml by hand. */
const sitemapPath = join(DIST, "sitemap.xml");
const sitemapRaw = await readFile(sitemapPath, "utf8");
const withoutProjects = sitemapRaw.replace(
  /\n\s*<!-- Projects -->[\s\S]*?(?=\n\s*<url>[\s\S]*?<loc>https:\/\/www\.scaalable\.com\/testimonials<\/loc>)/,
  "",
);

if (SHOW_PROJECTS) {
  const projectUrls = [
    `  <!-- Projects -->`,
    `  <url>`,
    `    <loc>https://www.scaalable.com${PROJECTS_PATH}</loc>`,
    `    <changefreq>monthly</changefreq>`,
    `    <priority>0.8</priority>`,
    `  </url>`,
    ...projects.map(
      (project) =>
        `  <url>\n    <loc>https://www.scaalable.com${PROJECTS_PATH}/${project.slug}</loc>\n  </url>`,
    ),
  ].join("\n");

  const updatedSitemap = withoutProjects.replace(
    /(\n\s*<url>\s*\n\s*<loc>https:\/\/www\.scaalable\.com\/testimonials<\/loc>)/,
    `\n\n${projectUrls}$1`,
  );
  await writeFile(sitemapPath, updatedSitemap, "utf8");
  console.log(`sitemap.xml updated: included ${projects.length + 1} project URLs`);
} else {
  await writeFile(sitemapPath, withoutProjects, "utf8");
  console.log("sitemap.xml updated: Projects URLs hidden (SHOW_PROJECTS = false)");
}
