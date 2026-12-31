export const routeLoaders = {
  home: () => import("./pages/HomePage"),
  about: () => import("./pages/AboutPage/About"),
  services: () => import("./pages/ServicePage"),
  websiteDevelopment: () => import("./pages/WebsiteDevelopmentPage"),
  uiUxDesign: () => import("./pages/UiUxDesignPage"),
  seo: () => import("./pages/SeoPage"),
  aiAutomation: () => import("./pages/AiAutomationPage"),
  itSupport: () => import("./pages/ItSupportPage"),
  softwareEngineering: () => import("./pages/SoftwareEngineeringPage"),
  digitalGrowth: () => import("./pages/DigitalGrowthPage"),
  industries: () => import("./pages/IndustriesPage"),
  industryDetail: () => import("./pages/IndustriesPage/IndustryDetailPage.jsx"),
  projects: () => import("./pages/ProjectsPage"),
  projectDetail: () => import("./pages/ProjectsPage/ProjectDetailPage.jsx"),
  testimonials: () => import("./pages/TestimonialsPage"),
  contact: () => import("./pages/ContactPage"),
  careers: () => import("./pages/CareersPage"),
  jobDetail: () =>
    import("./pages/CareersPage").then((mod) => ({
      default: mod.JobDetailPage,
    })),
  insights: () => import("./pages/BlogPage"),
  articleDetail: () => import("./pages/BlogPage/ArticlePage.jsx"),
  admin: () => import("./pages/AdminPage/AdminRoutes"),
  notFound: () => import("./pages/NotFound"),
};

const STATIC_ROUTE_LOADERS = {
  "/": routeLoaders.home,
  "/about": routeLoaders.about,
  "/services": routeLoaders.services,
  "/website-development": routeLoaders.websiteDevelopment,
  "/ui-ux-design": routeLoaders.uiUxDesign,
  "/seo": routeLoaders.seo,
  "/ai-automation": routeLoaders.aiAutomation,
  "/it-support-managed-services": routeLoaders.itSupport,
  "/software-engineering": routeLoaders.softwareEngineering,
  "/digital-growth": routeLoaders.digitalGrowth,
  "/industries": routeLoaders.industries,
  "/projects": routeLoaders.projects,
  "/testimonials": routeLoaders.testimonials,
  "/contact": routeLoaders.contact,
  "/careers": routeLoaders.careers,
  "/insights": routeLoaders.insights,
};

export const preloadCurrentRoute = async (pathname = "/") => {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname || "/";

  let loader = STATIC_ROUTE_LOADERS[normalized];

  if (!loader) {
    if (normalized.startsWith("/industries/")) {
      loader = routeLoaders.industryDetail;
    } else if (normalized.startsWith("/projects/")) {
      loader = routeLoaders.projectDetail;
    } else if (
      normalized.startsWith("/insights/") ||
      normalized.startsWith("/blog/")
    ) {
      loader = routeLoaders.articleDetail;
    } else if (normalized === "/blog") {
      loader = routeLoaders.insights;
    } else if (normalized.startsWith("/careers/")) {
      loader = routeLoaders.jobDetail;
    } else if (normalized.startsWith("/admin")) {
      loader = routeLoaders.admin;
    } else {
      loader = routeLoaders.notFound;
    }
  }

  try {
    await loader();
  } catch {
    // Allow Suspense/ErrorBoundary to handle any transient fetch error cleanly
  }
};
