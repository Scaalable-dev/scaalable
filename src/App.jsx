import { Suspense, lazy, useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import MainLayout from "./MainLayout/MainLayout";
import ScrollToTop from "./components/ScrollToTop";
import { routeLoaders } from "./routeModules";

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

const Home = lazy(routeLoaders.home);
const About = lazy(routeLoaders.about);
const IndustriesPage = lazy(routeLoaders.industries);
const IndustryDetailPage = lazy(routeLoaders.industryDetail);
const ProjectsPage = lazy(routeLoaders.projects);
const ProjectDetailPage = lazy(routeLoaders.projectDetail);
const TestimonialsPage = lazy(routeLoaders.testimonials);
const Contact = lazy(routeLoaders.contact);
const Services = lazy(routeLoaders.services);
const WebsiteDevelopment = lazy(routeLoaders.websiteDevelopment);
const UiUxDesign = lazy(routeLoaders.uiUxDesign);
const SeoPage = lazy(routeLoaders.seo);
const AiAutomationPage = lazy(routeLoaders.aiAutomation);
const ItSupportPage = lazy(routeLoaders.itSupport);
const SoftwareEngineering = lazy(routeLoaders.softwareEngineering);
const DigitalGrowth = lazy(routeLoaders.digitalGrowth);
const Careers = lazy(routeLoaders.careers);
const JobDetailPage = lazy(routeLoaders.jobDetail);
const InsightsPage = lazy(routeLoaders.insights);
const ArticlePage = lazy(routeLoaders.articleDetail);

const BlogArticleRedirect = () => {
  const { slug } = useParams();
  return <Navigate to={slug ? `/insights/${slug}` : "/insights"} replace />;
};
const AdminRoutes = lazy(routeLoaders.admin);
const NotFound = lazy(routeLoaders.notFound);

function App() {
  return (
    <>
      <ScrollToTop />
      <TrackPageViews />

      {/* Route chunks are preloaded before hydrateRoot; fallback stays null so
          prerendered HTML is never replaced by a fallback box. */}
      <Suspense fallback={null}>
        <Routes>
          {/* Isolated Admin Portal — sits outside MainLayout so public pages,
              navigation, header, and footer are completely unaffected. */}
          <Route path="/admin/*" element={<AdminRoutes />} />

          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/industries" element={<IndustriesPage />} />
            <Route path="/industries/:slug" element={<IndustryDetailPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/services" element={<Services />} />
            <Route path="/website-development" element={<WebsiteDevelopment />} />
            <Route path="/ui-ux-design" element={<UiUxDesign />} />
            <Route path="/seo" element={<SeoPage />} />
            <Route path="/ai-automation" element={<AiAutomationPage />} />
            <Route path="/it-support-managed-services" element={<ItSupportPage />} />
            <Route path="/software-engineering" element={<SoftwareEngineering />} />
            <Route path="/digital-growth" element={<DigitalGrowth />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/careers/:slug" element={<JobDetailPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/insights/:slug" element={<ArticlePage />} />
            <Route path="/blog" element={<Navigate to="/insights" replace />} />
            <Route path="/blog/:slug" element={<BlogArticleRedirect />} />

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
