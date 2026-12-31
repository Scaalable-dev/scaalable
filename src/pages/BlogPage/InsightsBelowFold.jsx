import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { ArrowRight, Calendar, Clock, Search, Sparkles } from "lucide-react";

import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Container from "../../components/ui/Container";
import HomeCTA from "../../components/sections/CTA";

import ArticleVisual from "./ArticleVisual";
import {
  INSIGHTS_PATH,
  MAX_SEARCH_LENGTH,
  articleCategories,
  attachDelegatedSpotlight,
  featuredArticlesList,
  sanitizeSearchQuery,
  scheduleAfterPaint,
} from "./blogArticles";

const PAGE_SIZE = 3;
const EASE = [0.16, 1, 0.3, 1];
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

const escapeRegExp = (string) =>
  string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const InsightsBelowFold = () => {
  const rootRef = useRef(null);
  const aboutGridRef = useRef(null);
  const spotlightWrapRef = useRef(null);
  const articlesGridRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    const cleanups = [];

    const cancelIdle = scheduleAfterPaint(() => {
      const finePointer =
        typeof window.matchMedia === "function" &&
        window.matchMedia(FINE_POINTER_QUERY).matches;
      if (!finePointer || reduceMotion) return;

      [
        aboutGridRef.current,
        spotlightWrapRef.current,
        articlesGridRef.current,
      ]
        .filter(Boolean)
        .forEach((grid) => {
          cleanups.push(attachDelegatedSpotlight(grid, ".ins-spotlight-card"));
        });
    });

    const container = rootRef.current;
    if (!container) {
      return () => {
        cancelIdle();
        cleanups.forEach((fn) => fn());
      };
    }

    const revealNodes = container.querySelectorAll("[data-ins-reveal]");
    if (reduceMotion || typeof IntersectionObserver !== "function") {
      revealNodes.forEach((node) => node.classList.add("is-revealed"));
      return () => {
        cancelIdle();
        cleanups.forEach((fn) => fn());
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    revealNodes.forEach((node) => observer.observe(node));

    return () => {
      cancelIdle();
      cleanups.forEach((fn) => fn());
      observer.disconnect();
    };
  }, [reduceMotion]);

  const safeArticles = useMemo(
    () => (Array.isArray(featuredArticlesList) ? featuredArticlesList : []),
    [],
  );

  const featuredArticle = useMemo(
    () => safeArticles.find((item) => item.featured) ?? safeArticles[0],
    [safeArticles],
  );

  const filteredArticles = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return safeArticles.filter((article) => {
      if (
        selectedCategory !== "All" &&
        article.category !== selectedCategory
      ) {
        return false;
      }

      if (!normalizedQuery) return true;

      const title = article.title.toLowerCase();
      const category = article.category.toLowerCase();
      const description = article.description.toLowerCase();

      if (normalizedQuery.length <= 2) {
        const wordBoundaryRegex = new RegExp(
          `\\b${escapeRegExp(normalizedQuery)}\\b`,
          "i",
        );
        return (
          wordBoundaryRegex.test(title) ||
          wordBoundaryRegex.test(category) ||
          wordBoundaryRegex.test(description)
        );
      }

      return (
        title.includes(normalizedQuery) ||
        category.includes(normalizedQuery) ||
        description.includes(normalizedQuery)
      );
    });
  }, [safeArticles, searchQuery, selectedCategory]);

  const visibleArticles = useMemo(
    () => filteredArticles.slice(0, visibleCount),
    [filteredArticles, visibleCount],
  );

  const hasMore = visibleCount < filteredArticles.length;
  const remainingCount = filteredArticles.length - visibleArticles.length;

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSearchChange = (rawValue) => {
    setSearchQuery(sanitizeSearchQuery(rawValue));
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div ref={rootRef}>
      {/* ================= 2. ABOUT SCAALABLE ================= */}
      <section
        className="blog-about ins-below-fold"
        id="about-scaalable"
        aria-labelledby="blog-about-heading"
      >
        <Container>
          <div ref={aboutGridRef} className="blog-about__grid">
            <div data-ins-reveal className="blog-about__content ins-reveal">
              <div className="blog-featured__pill">
                <Sparkles size={13} aria-hidden="true" />
                <span>Meet Scaalable</span>
              </div>
              <h2 id="blog-about-heading">
                About Scaalable: Building, Scaling &amp; Growing Companies with
                Tech
              </h2>
              <p>
                Scaalable is an IT Services, Software Development, AI,
                Automation, Digital Growth company that provides business
                solutions to help companies build, scale and grow.
              </p>
              <p>
                Headquartered in Kolkata, India, Scaalable develops digital
                products for startups, established companies, e-commerce
                businesses and corporates—helping them increase online
                visibility, automate processes and build technology products
                around their business needs.
              </p>
              <p>
                From website and software development to UI/UX, AI automation,
                SEO and IT support, the focus is on practical solutions that
                connect technology decisions with long-term business goals.
              </p>
              <Link
                className="blog-about__link"
                to={`${INSIGHTS_PATH}/about-scaalable`}
              >
                Explore About Scaalable <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
            <div
              data-ins-reveal
              className="blog-about__panel ins-spotlight-card ins-reveal"
              style={{ "--reveal-delay": "80ms" }}
              aria-label="Scaalable service areas"
            >
              <span>Website &amp; Web Development</span>
              <span>UI/UX Design</span>
              <span>Software Development</span>
              <span>AI &amp; Business Automation</span>
              <span>SEO &amp; Search Optimization</span>
              <span>Digital Growth &amp; IT Support</span>
            </div>
          </div>
        </Container>
      </section>

      <div className="ins-divider" aria-hidden="true" />

      {/* ================= 3. FEATURED ARTICLE SPOTLIGHT ================= */}
      {featuredArticle && (
        <section
          className="insights-spotlight ins-below-fold"
          id="featured-spotlight"
          aria-labelledby="insights-spotlight-heading"
        >
          <Container>
            <div
              ref={spotlightWrapRef}
              data-ins-reveal
              className="ins-reveal"
            >
              <article className="insights-spotlight__card ins-spotlight-card">
                <div className="insights-spotlight__media">
                  <ArticleVisual
                    categorySlug={featuredArticle.categorySlug}
                    className="insights-spotlight__visual"
                  />
                </div>

                <div className="insights-spotlight__body">
                  <div className="insights-spotlight__top">
                    <Badge variant="primary" size="sm">
                      Featured Guide
                    </Badge>
                    <Badge variant="outline" size="sm" icon={false}>
                      {featuredArticle.category}
                    </Badge>
                  </div>

                  <h2
                    className="insights-spotlight__title"
                    id="insights-spotlight-heading"
                  >
                    <Link
                      to={featuredArticle.href}
                      className="insights-spotlight__title-link"
                    >
                      {featuredArticle.title}
                    </Link>
                  </h2>

                  <p className="insights-spotlight__description">
                    {featuredArticle.description}
                  </p>

                  <div className="insights-spotlight__meta">
                    <span className="blog-card__meta-item">
                      <Calendar
                        size={14}
                        className="blog-card__meta-icon"
                        aria-hidden="true"
                      />
                      <time dateTime={featuredArticle.publishedAt}>
                        {featuredArticle.publishedLabel}
                      </time>
                    </span>

                    <span className="blog-card__meta-item">
                      <Clock
                        size={14}
                        className="blog-card__meta-icon"
                        aria-hidden="true"
                      />
                      <span>{featuredArticle.readTime} min read</span>
                    </span>
                  </div>

                  <div className="insights-spotlight__actions">
                    <div className="ins-btn-wrap">
                      <Button
                        as={Link}
                        to={featuredArticle.href}
                        size="md"
                        className="ins-btn-shimmer"
                        endIcon={
                          <ArrowRight
                            size={16}
                            strokeWidth={2.2}
                            aria-hidden="true"
                          />
                        }
                      >
                        Read Featured Article
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </Container>
        </section>
      )}

      {/* ================= 4. ARTICLE SEARCH & CATEGORY FILTERS ================= */}
      <div
        className="blog-search-bar ins-below-fold"
        aria-label="Article search and filters"
      >
        <Container>
          <div className="blog-controls">
            <form
              className="blog-search-bar__form blog-hero__search"
              onSubmit={(e) => e.preventDefault()}
            >
              <div className="blog-search-bar__box blog-hero__search-box">
                <Search
                  className="blog-search-bar__icon blog-hero__search-icon"
                  size={17}
                  aria-hidden="true"
                />
                <input
                  id="blog-search"
                  name="search"
                  type="search"
                  maxLength={MAX_SEARCH_LENGTH}
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onInput={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search articles..."
                  aria-label="Search articles"
                  autoComplete="off"
                />
              </div>
            </form>

            <div
              className="blog-filters"
              role="tablist"
              aria-label="Filter articles by category"
            >
              {articleCategories.map((category) => {
                const isActive = category === selectedCategory;

                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`blog-filter-chip ${
                      isActive ? "is-active" : ""
                    }`.trim()}
                    onClick={() => handleCategoryChange(category)}
                  >
                    {isActive && (
                      <m.span
                        layoutId="ins-filter-pill"
                        className="blog-filter-chip__pill"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 360, damping: 32 }
                        }
                        aria-hidden="true"
                      />
                    )}
                    <span className="blog-filter-chip__label">{category}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Container>
      </div>

      {/* ================= 5. FEATURED ARTICLES DIRECTORY ================= */}
      <section
        className="blog-featured ins-below-fold"
        id="featured-articles"
        aria-labelledby="featured-articles-heading"
      >
        <Container>
          <div data-ins-reveal className="blog-featured__header ins-reveal">
            <div className="blog-featured__pill">
              <Sparkles
                size={13}
                className="blog-featured__pill-icon"
                aria-hidden="true"
              />
              <span>Handpicked for You</span>
            </div>
            <h2 className="blog-featured__title" id="featured-articles-heading">
              Latest Insights &amp; Guides
            </h2>
            <p className="blog-featured__description">
              Our most valuable and in-depth articles, selected to help you
              stay ahead in technology, business and digital growth.
            </p>
          </div>

          {visibleArticles.length > 0 ? (
            <>
              <div
                ref={articlesGridRef}
                className="blog-featured__grid"
                aria-live="polite"
              >
                <AnimatePresence mode="popLayout">
                  {visibleArticles.map((article, index) => (
                    <m.article
                      className="blog-card ins-spotlight-card"
                      key={article.id}
                      layout={!reduceMotion}
                      initial={
                        reduceMotion
                          ? false
                          : { opacity: 0, y: 16, scale: 0.98 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        reduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.96 }
                      }
                      transition={{
                        duration: reduceMotion ? 0 : 0.32,
                        delay: reduceMotion ? 0 : Math.min(index, 5) * 0.04,
                        ease: EASE,
                      }}
                    >
                      <Link to={article.href} className="blog-card__link">
                        <div className="blog-card__media">
                          <ArticleVisual categorySlug={article.categorySlug} />
                        </div>

                        <div className="blog-card__body">
                          <div className="blog-card__category-wrap">
                            <Badge
                              variant="outline"
                              size="sm"
                              icon={false}
                              className={`blog-card__category blog-card__category--${article.categorySlug}`}
                            >
                              {article.category}
                            </Badge>
                          </div>

                          <h3 className="blog-card__title">{article.title}</h3>

                          <p className="blog-card__description">
                            {article.description}
                          </p>

                          <div className="blog-card__footer">
                            <span className="blog-card__meta-item">
                              <Calendar
                                size={14}
                                className="blog-card__meta-icon"
                                aria-hidden="true"
                              />
                              <time dateTime={article.publishedAt}>
                                {article.publishedLabel}
                              </time>
                            </span>

                            <span className="blog-card__meta-item">
                              <Clock
                                size={14}
                                className="blog-card__meta-icon"
                                aria-hidden="true"
                              />
                              <span>{article.readTime} min read</span>
                            </span>
                          </div>
                        </div>
                      </Link>
                    </m.article>
                  ))}
                </AnimatePresence>
              </div>

              {(hasMore || visibleArticles.length > PAGE_SIZE) && (
                <div className="blog-pagination">
                  <p className="blog-pagination__status">
                    Showing {visibleArticles.length} of{" "}
                    {filteredArticles.length} articles
                  </p>

                  <div className="ins-btn-wrap">
                    {hasMore ? (
                      <Button
                        variant="outline"
                        size="md"
                        onClick={() =>
                          setVisibleCount((prev) => prev + PAGE_SIZE)
                        }
                      >
                        Load More Articles ({remainingCount} more)
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="md"
                        onClick={() => setVisibleCount(PAGE_SIZE)}
                      >
                        Show Fewer Articles
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="blog-featured__empty" role="status">
              <p className="blog-featured__empty-text">
                No articles match your current filter.
              </p>
            </div>
          )}
        </Container>
      </section>

      <div className="ins-divider" aria-hidden="true" />

      <div id="blog-cta" className="blog-page__cta-anchor ins-below-fold">
        <HomeCTA />
      </div>
    </div>
  );
};

export default InsightsBelowFold;
