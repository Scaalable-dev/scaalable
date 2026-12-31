import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { ArrowRight, Calendar, Clock, Search, Sparkles } from "lucide-react";

import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Container from "../../components/ui/Container";
import HomeCTA from "../../components/sections/CTA";
import ArticleVisual from "./ArticleVisual";
import InsightsErrorBoundary from "./InsightsErrorBoundary";
import { MAX_SEARCH_LENGTH, sanitizeSearchQuery } from "./insightsSecurityUtils";

import { applyPageSeo } from "../../lib/pageMeta";
import { blogSeo, INSIGHTS_PATH, insightsArticlesList } from "./blogArticles";

import "./BlogPage.css";

const ALL_CATEGORY = "All";
const PAGE_SIZE = 3;
const EASE = [0.16, 1, 0.3, 1];

const visualSlugFor = (categorySlug) =>
  categorySlug === "about-scaalable" ? "business-growth" : categorySlug;

const BlogPageContent = () => {
  const reduceMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    applyPageSeo(blogSeo());
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(insightsArticlesList.map((article) => article.category)),
    );
    return [ALL_CATEGORY, ...unique];
  }, []);

  const featuredArticle = useMemo(
    () =>
      insightsArticlesList.find(
        (article) => article.slug === "website-design-development",
      ) ?? insightsArticlesList[0],
    [],
  );

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return insightsArticlesList.filter((article) => {
      const matchesCategory =
        activeCategory === ALL_CATEGORY || article.category === activeCategory;

      if (!matchesCategory) return false;
      if (!query) return true;

      return (
        article.title.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query) ||
        article.description.toLowerCase().includes(query)
      );
    });
  }, [activeCategory, searchQuery]);

  const visibleArticles = useMemo(
    () => filteredArticles.slice(0, visibleCount),
    [filteredArticles, visibleCount],
  );

  const hasMore = visibleCount < filteredArticles.length;

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSearchChange = (event) => {
    setSearchQuery(sanitizeSearchQuery(event.target.value));
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="blog-page">
      {/* ================= 1. EXISTING BLOG HERO ================= */}
      <section className="blog-hero insights-hero-polished" aria-label="Scaalable Insights Hero">
        <div className="insights-hero__ambient" aria-hidden="true">
          <span className="insights-hero__orb insights-hero__orb--blue" />
          <span className="insights-hero__orb insights-hero__orb--purple" />
        </div>
        <span className="insights-hero__grain" aria-hidden="true" />
        <Container>
          <div className="blog-hero__grid">
            <div className="blog-hero__content">
              <div className="blog-hero__pill">
                <span className="blog-hero__pill-icon-box" aria-hidden="true">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                  >
                    <path
                      d="M8 1L1 4.5V11.5L8 15L15 11.5V4.5L8 1Z"
                      fillOpacity="0.2"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path d="M8 5L3 7.5L8 10L13 7.5L8 5Z" fill="currentColor" />
                  </svg>
                </span>
                <span>Scaalable Insights</span>
              </div>

              <h1 className="blog-hero__title">
                Insights, Ideas &amp;
                <br />
                Real-World Tech
              </h1>

              <p className="blog-hero__paragraph">
                Explore Scaalable&apos;s insights on technology, fresh ideas, and
                the business decisions that turn digital products into real-world
                impact.
              </p>
            </div>

            <div className="blog-hero__visual-wrap" aria-hidden="true">
              <svg
                viewBox="0 0 460 360"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="blog-hero__illustration"
              >
                <defs>
                  <linearGradient
                    id="cloud-grad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#eaf0fe" />
                    <stop offset="100%" stopColor="#dce6fc" />
                  </linearGradient>
                  <linearGradient
                    id="screen-art-grad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#c084fc" />
                  </linearGradient>
                  <filter
                    id="soft-shadow"
                    x="-10%"
                    y="-10%"
                    width="120%"
                    height="120%"
                  >
                    <feDropShadow
                      dx="0"
                      dy="8"
                      stdDeviation="12"
                      floodColor="#1e1b4b"
                      floodOpacity="0.12"
                    />
                  </filter>
                </defs>
                <path
                  d="M130 110 C 130 65, 170 45, 215 50 C 245 35, 290 35, 325 55 C 365 45, 410 75, 415 125 C 435 155, 435 200, 400 230 C 405 265, 375 295, 330 295 C 295 305, 240 300, 205 285 C 165 295, 125 275, 115 235 C 85 205, 85 150, 130 110 Z"
                  fill="url(#cloud-grad)"
                />
                <g transform="translate(195, 40)">
                  <line x1="16" y1="-8" x2="16" y2="-2" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
                  <line x1="2" y1="-4" x2="6" y2="0" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
                  <line x1="30" y1="-4" x2="26" y2="0" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
                  <line x1="-4" y1="12" x2="2" y2="12" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
                  <line x1="36" y1="12" x2="30" y2="12" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
                  <path d="M16 2 C 8 2, 4 8, 4 14 C 4 19, 8 23, 10 27 L 22 27 C 24 23, 28 19, 28 14 C 28 8, 24 2, 16 2 Z" fill="#fbbf24" />
                  <path d="M13 14 Q 16 9, 19 14" stroke="#f59e0b" strokeWidth="1.5" fill="none" />
                  <rect x="11" y="27" width="10" height="3" rx="1.5" fill="#94a3b8" />
                  <rect x="13" y="30" width="6" height="2" rx="1" fill="#64748b" />
                </g>
                <ellipse cx="265" cy="248" rx="140" ry="14" fill="#94a3b8" fillOpacity="0.28" />
                <g transform="translate(145, 218)">
                  <polygon points="15,16 245,16 260,28 0,28" fill="#4f46e5" />
                  <polygon points="30,0 230,0 245,16 15,16" fill="#c7d2fe" />
                  <polygon points="110,8 150,8 152,14 108,14" fill="#a5b4fc" />
                </g>
                <g transform="translate(170, 78)" filter="url(#soft-shadow)">
                  <rect width="210" height="142" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                  <rect x="8" y="8" width="194" height="126" rx="5" fill="#ffffff" />
                  <rect x="8" y="8" width="194" height="15" rx="5" fill="#f8fafc" />
                  <circle cx="18" cy="15" r="2.5" fill="#f87171" />
                  <circle cx="26" cy="15" r="2.5" fill="#fbbf24" />
                  <circle cx="34" cy="15" r="2.5" fill="#34d399" />
                  <rect x="50" y="12" width="65" height="6" rx="3" fill="#e2e8f0" />
                  <g transform="translate(18, 32)">
                    <rect width="80" height="60" rx="6" fill="#f1f5f9" />
                    <path d="M12 48 L32 26 L52 48 Z" fill="url(#screen-art-grad)" />
                    <path d="M42 48 L56 34 L70 48 Z" fill="url(#screen-art-grad)" fillOpacity="0.7" />
                    <circle cx="26" cy="20" r="5" fill="#fbbf24" />
                    <g transform="translate(90, 4)">
                      <rect width="76" height="8" rx="4" fill="#cbd5e1" />
                      <rect y="14" width="60" height="5" rx="2.5" fill="#e2e8f0" />
                      <rect y="23" width="70" height="5" rx="2.5" fill="#e2e8f0" />
                      <rect y="32" width="45" height="5" rx="2.5" fill="#e2e8f0" />
                      <rect y="44" width="38" height="12" rx="4" fill="#4f46e5" />
                    </g>
                    <g transform="translate(0, 68)">
                      <rect width="52" height="20" rx="4" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="0.8" />
                      <rect x="5" y="5" width="24" height="3" rx="1.5" fill="#cbd5e1" />
                      <rect x="5" y="11" width="36" height="4" rx="2" fill="#e2e8f0" />
                      <rect x="58" y="0" width="52" height="20" rx="4" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="0.8" />
                      <rect x="63" y="5" width="24" height="3" rx="1.5" fill="#cbd5e1" />
                      <rect x="63" y="11" width="36" height="4" rx="2" fill="#e2e8f0" />
                      <rect x="116" y="0" width="54" height="20" rx="4" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="0.8" />
                      <rect x="121" y="5" width="24" height="3" rx="1.5" fill="#cbd5e1" />
                      <rect x="121" y="11" width="36" height="4" rx="2" fill="#e2e8f0" />
                    </g>
                  </g>
                </g>
                <g transform="translate(138, 175)" filter="url(#soft-shadow)">
                  <rect width="42" height="42" rx="12" fill="#3b5bf5" />
                  <text x="21" y="27" fill="#ffffff" fontSize="15" fontWeight="800" textAnchor="middle" fontFamily="monospace">&lt;/&gt;</text>
                </g>
                <g transform="translate(372, 140)" filter="url(#soft-shadow)">
                  <rect width="42" height="42" rx="12" fill="#10b981" />
                  <g transform="translate(12, 12)">
                    <rect x="0" y="8" width="4" height="10" rx="1" fill="#ffffff" />
                    <rect x="6" y="4" width="4" height="14" rx="1" fill="#ffffff" />
                    <rect x="12" y="0" width="4" height="18" rx="1" fill="#ffffff" />
                    <path d="M1 6 L7 2 L13 -2" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                  </g>
                </g>
              </svg>
            </div>
          </div>
        </Container>
      </section>

      {/* ================= 2. FEATURED ARTICLE ================= */}
      {featuredArticle && (
        <section
          className="insights-featured section-wash"
          aria-labelledby="featured-insight-heading"
        >
          <Container>
            <article className="insights-featured__card">
              <div className="insights-featured__media">
                <ArticleVisual
                  categorySlug={visualSlugFor(featuredArticle.categorySlug)}
                />
              </div>

              <div className="insights-featured__body">
                <div className="insights-featured__meta-top">
                  <Badge variant="primary" size="sm">
                    Featured Guide
                  </Badge>
                  <Badge variant="secondary" size="sm" icon={false}>
                    {featuredArticle.category}
                  </Badge>
                </div>

                <h2
                  id="featured-insight-heading"
                  className="insights-featured__title"
                >
                  {featuredArticle.title}
                </h2>

                <p className="insights-featured__excerpt">
                  {featuredArticle.description}
                </p>

                <div className="insights-meta">
                  <span className="insights-meta__item">
                    <Calendar size={14} aria-hidden="true" />
                    <time dateTime={featuredArticle.date}>
                      {featuredArticle.dateLabel}
                    </time>
                  </span>
                  <span className="insights-meta__item">
                    <Clock size={14} aria-hidden="true" />
                    <span>{featuredArticle.readTime} min read</span>
                  </span>
                </div>

                <div className="insights-featured__actions">
                  <Button
                    as={Link}
                    to={featuredArticle.href}
                    endIcon={<ArrowRight size={16} aria-hidden="true" />}
                  >
                    Read Featured Article
                  </Button>
                </div>
              </div>
            </article>
          </Container>
        </section>
      )}

      {/* ================= 3. SEARCH & CATEGORY FILTERS ================= */}
      <div className="blog-search-bar" aria-label="Search and filter articles">
        <Container>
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
                id="insights-search"
                name="search"
                type="search"
                maxLength={MAX_SEARCH_LENGTH}
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search insights by title, topic, or keyword..."
                aria-label="Search insights"
                autoComplete="off"
              />
            </div>
          </form>

          <div
            className="insights-filters"
            role="tablist"
            aria-label="Filter articles by category"
          >
            {categories.map((category) => {
              const isActive = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`insights-filters__chip ${isActive ? "is-active" : ""}`.trim()}
                  onClick={() => handleCategoryChange(category)}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </Container>
      </div>

      {/* ================= 4. ARTICLES GRID & LOAD MORE ================= */}
      <section
        className="blog-featured"
        id="featured-articles"
        aria-labelledby="featured-articles-heading"
      >
        <Container>
          <div className="blog-featured__header">
            <div className="blog-featured__pill">
              <Sparkles
                size={13}
                className="blog-featured__pill-icon"
                aria-hidden="true"
              />
              <span>All Insights</span>
            </div>
            <h2 className="blog-featured__title" id="featured-articles-heading">
              Practical Guides &amp; Perspectives
            </h2>
            <p className="blog-featured__description">
              Showing {visibleArticles.length} of {filteredArticles.length}{" "}
              {filteredArticles.length === 1 ? "article" : "articles"} from
              Scaalable&apos;s editorial library.
            </p>
          </div>

          {visibleArticles.length > 0 ? (
            <>
              <m.div
                className="blog-featured__grid"
                role="tabpanel"
                layout={!reduceMotion}
              >
                <AnimatePresence mode="popLayout">
                  {visibleArticles.map((article, index) => (
                    <m.article
                      className="blog-card insights-card-polished"
                      key={article.id}
                      layout={!reduceMotion}
                      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
                      transition={{
                        duration: 0.35,
                        delay: (index % 3) * 0.05,
                        ease: EASE,
                      }}
                    >
                      <Link
                        to={article.href}
                        className="blog-card__link"
                        aria-label={`Read article: ${article.title}`}
                      >
                        <div className="blog-card__media">
                          <ArticleVisual
                            categorySlug={visualSlugFor(article.categorySlug)}
                          />
                        </div>

                        <div className="blog-card__body">
                          <div className="blog-card__category-wrap insights-card__top">
                            <Badge variant="primary" size="sm" icon={false}>
                              {article.category}
                            </Badge>
                          </div>

                          <h3 className="blog-card__title">{article.title}</h3>

                          <p className="blog-card__description">
                            {article.description}
                          </p>

                          <div className="insights-meta insights-card__meta">
                            <span className="insights-meta__item">
                              <Calendar size={13} aria-hidden="true" />
                              <time dateTime={article.date}>
                                {article.dateLabel}
                              </time>
                            </span>
                            <span className="insights-meta__item">
                              <Clock size={13} aria-hidden="true" />
                              <span>{article.readTime} min read</span>
                            </span>
                          </div>
                        </div>
                      </Link>
                    </m.article>
                  ))}
                </AnimatePresence>
              </m.div>

              {hasMore && (
                <div className="insights-load-more">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  >
                    Load More Articles
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="blog-featured__empty" role="status">
              <p className="blog-featured__empty-text">
                No articles match your search or selected category.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory(ALL_CATEGORY);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                Reset Filters
              </Button>
            </div>
          )}

          <div className="insights-about-link-wrap">
            <Link
              className="blog-about__link"
              to={`${INSIGHTS_PATH}/about-scaalable`}
            >
              Explore About Scaalable <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Container>
      </section>

      <div id="blog-cta" className="blog-page__cta-anchor">
        <HomeCTA />
      </div>
    </div>
  );
};

const BlogPage = () => (
  <InsightsErrorBoundary>
    <BlogPageContent />
  </InsightsErrorBoundary>
);

export default BlogPage;
