import { Suspense, lazy, useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import Home from "./pages/HomePage";
import MainLayout from "./MainLayout/MainLayout";
import ScrollToTop from "./components/ScrollToTop";

/* Reports client-side navigations to Google Analytics. The gtag config in
   index.html sends the initial page_view; after that a single-page app
   changes routes without any signal GA can see, so every navigation after
   the first is sent here. The first render is skipped precisely so that
   initial view is never counted twice. Admin routes are excluded. */
const TrackPageViews = () => {
  const { pathname, search } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return undefined;
    }

    if (pathname.startsWith("/admin")) {
      return undefined;
    }

    /* Deferred a tick so the incoming page's own effect has set
       document.title before GA reads it. */
    const timer = setTimeout(() => {
      if (typeof window.gtag !== "function") return;

      window.gtag("event", "page_view", {
        page_path: pathname + search,
        page_location: window.location.href,
        page_title: document.title,
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [pathname, search]);

  return null;
};

/* Home stays eager — it is the landing page, and lazy-loading it would put a
   network round-trip in front of the first paint. The other routes load on
   navigation, which moves their code (About's Swiper carousel most of all)
   out of the initial bundle. */
const About = lazy(() => import("./pages/AboutPage/About"));
const Contact = lazy(() => import("./pages/ContactPage"));
const Services = lazy(() => import("./pages/ServicePage"));
const WebsiteDevelopment = lazy(() => import("./pages/WebsiteDevelopmentPage"));
const UiUxDesign = lazy(() => import("./pages/UiUxDesignPage"));
const SeoPage = lazy(() => import("./pages/SeoPage"));
const AiAutomationPage = lazy(() => import("./pages/AiAutomationPage"));
const ItSupportPage = lazy(() => import("./pages/ItSupportPage"));
const SoftwareEngineering = lazy(() => import("./pages/SoftwareEngineeringPage"));
const DigitalGrowth = lazy(() => import("./pages/DigitalGrowthPage"));
const TestimonialsPage = lazy(() => import("./pages/TestimonialsPage"));
const IndustriesPage = lazy(() => import("./pages/IndustriesPage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const ProjectDetailPage = lazy(() =>
  import("./pages/ProjectsPage").then((module) => ({
    default: module.ProjectDetailPage,
  }))
);
const Careers = lazy(() => import("./pages/CareersPage"));
const JobDetailPage = lazy(() =>
  import("./pages/CareersPage").then((module) => ({
    default: module.JobDetailPage,
  }))
);
const Blog = lazy(() => import("./pages/BlogPage"));
const ArticlePage = lazy(() =>
  import("./pages/BlogPage").then((module) => ({
    default: module.ArticlePage,
  }))
);

/* Redirects legacy /blog/:slug URLs to their canonical /insights/:slug route
   so existing links and bookmarks keep working. */
const LegacyBlogArticleRedirect = () => {
  const { slug } = useParams();
  return <Navigate to={slug ? `/insights/${slug}` : "/insights"} replace />;
};
const AdminRoutes = lazy(() => import("./pages/AdminPage/AdminRoutes"));
const NotFound = lazy(() => import("./pages/NotFound"));

function App() {
  return (
    <>
      <ScrollToTop />
      <TrackPageViews />

      {/* A viewport-height spacer, not a spinner: route chunks are small and
          cached after first load, so a loader would flash more often than it
          would help — but a null fallback collapsed the page to header +
          footer for a frame, which read as a blank flash and shifted layout.
          The spacer holds the ground until the chunk lands. */}
      <Suspense fallback={<div style={{ minHeight: "100svh" }} aria-hidden="true" />}>
        <Routes>
          {/* Isolated Admin Portal — sits outside MainLayout so public pages,
              navigation, header, and footer are completely unaffected. */}
          <Route path="/admin/*" element={<AdminRoutes />} />

          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/services" element={<Services />} />
            <Route path="/website-development" element={<WebsiteDevelopment />} />
            <Route path="/ui-ux-design" element={<UiUxDesign />} />
            <Route path="/seo" element={<SeoPage />} />
            <Route path="/ai-automation" element={<AiAutomationPage />} />
            <Route path="/it-support-managed-services" element={<ItSupportPage />} />
            <Route path="/software-engineering" element={<SoftwareEngineering />} />
            <Route path="/digital-growth" element={<DigitalGrowth />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/industries" element={<IndustriesPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/careers/:slug" element={<JobDetailPage />} />
            <Route path="/insights" element={<Blog />} />
            <Route path="/insights/:slug" element={<ArticlePage />} />
            <Route path="/blog" element={<Navigate to="/insights" replace />} />
            <Route path="/blog/:slug" element={<LegacyBlogArticleRedirect />} />

            {/* Inside MainLayout on purpose: a dead link should still land
                on a page with the site's own header and footer, so the way
                back is always in reach. */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
