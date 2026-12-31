import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { m } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lightbulb,
  ListOrdered,
  Mail,
  Share2,
  Sparkles,
} from "lucide-react";
import { FaLinkedin, FaXTwitter } from "react-icons/fa6";

import Container from "../../components/ui/Container";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import NotFound from "../NotFound";

import {
  INSIGHTS_PATH,
  articleSeo,
  attachDelegatedSpotlight,
  blogArticles,
  calculateReadTime,
  featuredArticlesList,
  formatArticleDate,
  isSafeShareHref,
  resolveArticleSlug,
  scheduleAfterPaint,
  subscribeSharedScroll,
} from "./blogArticles";
import ArticleVisual from "./ArticleVisual";
import AboutScaalablePage from "./AboutScaalablePage";
import { InsightsErrorBoundary } from "./InsightsErrorBoundary";

import { applyPageSeo } from "../../lib/pageMeta";
import { absoluteUrl } from "../../lib/site";

import "./ArticlePage.css";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const ArticlePageContent = () => {
  const { slug } = useParams();
  const location = useLocation();
  const cinemaRef = useRef(null);
  const relatedGridRef = useRef(null);
  const rootRef = useRef(null);

  // Resolve target article against whitelist; unknown slug renders NotFound
  const resolvedSlug = useMemo(
    () => resolveArticleSlug(slug, location.pathname),
    [slug, location.pathname],
  );

  const article = resolvedSlug ? blogArticles[resolvedSlug] : null;

  // State management
  const [readingProgress, setReadingProgress] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState("section-0");
  const [copiedLink, setCopiedLink] = useState(false);
  const [isTocOpen, setIsTocOpen] = useState(false);

  // SEO metadata application
  useEffect(() => {
    if (!article) return;
    const seo = articleSeo(resolvedSlug);
    if (seo) applyPageSeo(seo);
  }, [article, resolvedSlug]);

  // Single shared scroll listener (deferred via requestIdleCallback for hero parallax & reading progress)
  useEffect(() => {
    let unsubscribeScroll = () => {};
    let detachSpotlight = () => {};

    const cancelIdle = scheduleAfterPaint(() => {
      const reduceMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia(REDUCED_MOTION_QUERY).matches;
      const finePointer =
        typeof window.matchMedia === "function" &&
        window.matchMedia(FINE_POINTER_QUERY).matches;

      if (finePointer && !reduceMotion && relatedGridRef.current) {
        detachSpotlight = attachDelegatedSpotlight(
          relatedGridRef.current,
          ".art-spotlight-card",
        );
      }

      unsubscribeScroll = subscribeSharedScroll((y) => {
        if (!reduceMotion && cinemaRef.current) {
          const shift = Math.min(y * 0.12, 42);
          cinemaRef.current.style.setProperty(
            "--art-hero-y",
            `${shift.toFixed(1)}px`,
          );
        }
        const articleEl = document.getElementById("article-main-body");
        if (articleEl) {
          const rect = articleEl.getBoundingClientRect();
          const viewportHeight = window.innerHeight;
          const totalDist = rect.height;
          if (totalDist > 0) {
            const currentDist = viewportHeight - rect.top;
            const progress = Math.min(
              100,
              Math.max(0, (currentDist / totalDist) * 100),
            );
            setReadingProgress(progress);
          }
        }
      });
    });

    const container = rootRef.current;
    let revealObserver;
    if (container) {
      const revealNodes = container.querySelectorAll("[data-art-reveal]");
      const reduceMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia(REDUCED_MOTION_QUERY).matches;

      if (reduceMotion || typeof IntersectionObserver !== "function") {
        revealNodes.forEach((node) => node.classList.add("is-revealed"));
      } else {
        revealObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-revealed");
                revealObserver.unobserve(entry.target);
              }
            });
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
        );
        revealNodes.forEach((node) => revealObserver.observe(node));
      }
    }

    return () => {
      cancelIdle();
      unsubscribeScroll();
      detachSpotlight();
      if (revealObserver) revealObserver.disconnect();
    };
  }, [article]);

  // Table of contents active section observer
  useEffect(() => {
    if (!article?.sections) return;

    const sectionIds = article.sections.map((_, i) => `section-${i}`);
    if (article.faqs?.length > 0) {
      sectionIds.push("section-faqs");
    }

    const observedElements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (observedElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries.filter((e) => e.isIntersecting);
        if (intersecting.length > 0) {
          intersecting.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActiveSectionId(intersecting[0].target.id);
        }
      },
      { rootMargin: "-100px 0px -60% 0px", threshold: 0 }
    );

    observedElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [article]);

  // Copy link handler
  const handleCopyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2400);
    }
  };

  // Compute Previous and Next articles for navigation
  const currentIndex = featuredArticlesList.findIndex((item) => item.id === resolvedSlug);
  const prevArticle =
    currentIndex > 0
      ? featuredArticlesList[currentIndex - 1]
      : featuredArticlesList[featuredArticlesList.length - 1];
  const nextArticle =
    currentIndex !== -1 && currentIndex < featuredArticlesList.length - 1
      ? featuredArticlesList[currentIndex + 1]
      : featuredArticlesList[0];

  // Related articles (excluding current article)
  const relatedArticles = featuredArticlesList
    .filter((item) => item.id !== resolvedSlug)
    .slice(0, 3);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveSectionId("section-0");
  };

  // If the user visited About Scaalable via insights route, render the dedicated experience
  if (resolvedSlug === "about-scaalable") {
    return <AboutScaalablePage />;
  }

  // If article not found in whitelist, render NotFound page
  if (!article) {
    return <NotFound />;
  }

  const readTime = calculateReadTime(article);
  const shareUrl = absoluteUrl(`${INSIGHTS_PATH}/${resolvedSlug}`);
  const shareTitle = encodeURIComponent(article.title);
  const encodedShareUrl = encodeURIComponent(shareUrl);
  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedShareUrl}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${shareTitle}&url=${encodedShareUrl}`;
  const mailShareUrl = `mailto:?subject=${shareTitle}&body=${encodedShareUrl}`;

  return (
    <div ref={rootRef} className="art-page">
      {/* 1. Reading Progress Bar */}
      <div
        className="art-progress-bar"
        style={{ width: `${readingProgress}%` }}
        role="progressbar"
        aria-valuenow={Math.round(readingProgress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Reading progress"
      />

      {/* 2. Hero Section */}
      <header className="art-hero" aria-labelledby="art-title">
        <m.div
          ref={cinemaRef}
          className="art-cinema"
          aria-hidden="true"
        >
          <span className="art-orb art-orb--blue" />
          <span className="art-orb art-orb--purple" />
          <span className="art-beam" />
          <span className="art-grain" />
        </m.div>
        <div className="art-hero__ambient" aria-hidden="true" />
        <Container>
          {/* Breadcrumb Navigation */}
          <nav className="art-breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link to={INSIGHTS_PATH} className="art-breadcrumb__link">
                  Insights
                </Link>
              </li>
              <li aria-hidden="true" className="art-breadcrumb__sep">/</li>
              <li>
                <Link
                  to={`${INSIGHTS_PATH}#featured-articles`}
                  className="art-breadcrumb__link"
                >
                  Articles
                </Link>
              </li>
              <li aria-hidden="true" className="art-breadcrumb__sep">/</li>
              <li aria-current="page" className="art-breadcrumb__current">
                {article.category}
              </li>
            </ol>
          </nav>

          <div className="art-hero__grid">
            {/* Left Content Column */}
            <div className="art-hero__content">
              <div className="art-hero__category-row">
                <Badge variant="primary" className="art-hero__badge">
                  {article.category}
                </Badge>
                {article.publishedAt && (
                  <span className="art-hero__meta-pill">
                    <Calendar size={13} aria-hidden="true" />
                    <time dateTime={article.publishedAt}>
                      {formatArticleDate(article.publishedAt)}
                    </time>
                  </span>
                )}
                <span className="art-hero__meta-pill">
                  <Clock size={13} aria-hidden="true" />
                  <span>{readTime} min read</span>
                </span>
              </div>

              <h1 id="art-title" className="art-hero__title">
                {article.title}
              </h1>

              <p className="art-hero__intro">{article.intro}</p>

              <div className="art-hero__byline">
                <div className="art-hero__author-chip">
                  <span className="art-hero__author-avatar" aria-hidden="true">
                    <Sparkles size={14} />
                  </span>
                  <div className="art-hero__author-info">
                    <span className="art-hero__author-name">Scaalable Technology Editorial</span>
                    <span className="art-hero__author-role">Engineering, AI &amp; Digital Growth</span>
                  </div>
                </div>

                <div className="art-share-actions" role="group" aria-label="Share article">
                  {isSafeShareHref(linkedInShareUrl) && (
                    <a
                      href={linkedInShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="art-share-btn"
                      aria-label="Share on LinkedIn"
                    >
                      <FaLinkedin size={14} className="art-share-btn__icon" aria-hidden="true" />
                      <span>LinkedIn</span>
                    </a>
                  )}

                  {isSafeShareHref(xShareUrl) && (
                    <a
                      href={xShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="art-share-btn"
                      aria-label="Post on X"
                    >
                      <FaXTwitter size={14} className="art-share-btn__icon" aria-hidden="true" />
                      <span>Post</span>
                    </a>
                  )}

                  {isSafeShareHref(mailShareUrl) && (
                    <a
                      href={mailShareUrl}
                      className="art-share-btn"
                      aria-label="Share via email"
                    >
                      <Mail size={14} className="art-share-btn__icon" aria-hidden="true" />
                      <span>Email</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="art-share-btn"
                    aria-label="Copy article link"
                  >
                    {copiedLink ? (
                      <>
                        <Check size={14} className="art-share-btn__icon art-share-btn__icon--check" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 size={14} className="art-share-btn__icon" aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Topic Visual Graphic */}
            <div className="art-hero__visual-wrap">
              <div className="art-hero__frame">
                <div className="art-hero__visual-ambient" aria-hidden="true" />
                <ArticleVisual categorySlug={article.categorySlug} className="art-hero__visual" />
              </div>
            </div>
          </div>
        </Container>
      </header>

      {/* 3. Main Reading Area (2-Column Grid: Sticky TOC + Article Body) */}
      <div className="art-body-wrap" id="article-main-body">
        <Container>
          <div className="art-layout-grid">
            {/* Sidebar / Sticky Table of Contents */}
            <aside className="art-sidebar" aria-label="Table of contents">
              <div className="art-toc">
                <div className="art-toc__header">
                  <div className="art-toc__title-wrap">
                    <ListOrdered size={16} className="art-toc__icon" aria-hidden="true" />
                    <span className="art-toc__title">In this article</span>
                  </div>
                  {/* Mobile toggle button */}
                  <button
                    type="button"
                    className="art-toc__mobile-toggle"
                    onClick={() => setIsTocOpen(!isTocOpen)}
                    aria-expanded={isTocOpen}
                    aria-controls="art-toc-nav"
                  >
                    {isTocOpen ? "Collapse" : "Expand"}
                  </button>
                </div>

                <nav
                  id="art-toc-nav"
                  className={`art-toc__nav ${isTocOpen ? "art-toc__nav--open" : ""}`}
                  aria-label="Article outline"
                >
                  <ol className="art-toc__list">
                    {article.sections.map(([heading], index) => {
                      const isActive = activeSectionId === `section-${index}`;
                      return (
                        <li key={heading} className="art-toc__item">
                          <a
                            href={`#section-${index}`}
                            className={`art-toc__link ${isActive ? "art-toc__link--active" : ""}`}
                            onClick={(e) => {
                              e.preventDefault();
                              const target = document.getElementById(`section-${index}`);
                              if (target) {
                                target.scrollIntoView({ behavior: "smooth", block: "start" });
                                setActiveSectionId(`section-${index}`);
                                setIsTocOpen(false);
                              }
                            }}
                          >
                            <span className="art-toc__number">{index + 1}</span>
                            <span className="art-toc__text">{heading}</span>
                          </a>
                        </li>
                      );
                    })}

                    {article.faqs?.length > 0 && (
                      <li className="art-toc__item">
                        <a
                          href="#section-faqs"
                          className={`art-toc__link ${activeSectionId === "section-faqs" ? "art-toc__link--active" : ""}`}
                          onClick={(e) => {
                            e.preventDefault();
                            const target = document.getElementById("section-faqs");
                            if (target) {
                              target.scrollIntoView({ behavior: "smooth", block: "start" });
                              setActiveSectionId("section-faqs");
                              setIsTocOpen(false);
                            }
                          }}
                        >
                          <span className="art-toc__number">?</span>
                          <span className="art-toc__text">Frequently Asked Questions</span>
                        </a>
                      </li>
                    )}
                  </ol>
                </nav>

                <div className="art-toc__footer">
                  <button
                    type="button"
                    className="art-toc__top-btn"
                    onClick={handleScrollToTop}
                  >
                    <ArrowUp size={14} aria-hidden="true" />
                    <span>Back to Top</span>
                  </button>

                  <Link to={`${INSIGHTS_PATH}#featured-articles`} className="art-toc__back-link">
                    ← All Articles
                  </Link>
                </div>
              </div>
            </aside>

            {/* Main Article Content */}
            <article className="art-content" id="article-main-content">
              {/* Introduction Callout Card */}
              <div className="art-lead-callout">
                <div className="art-lead-callout__icon-box" aria-hidden="true">
                  <Lightbulb size={20} />
                </div>
                <div className="art-lead-callout__body">
                  <span className="art-lead-callout__title">Executive Summary</span>
                  <p className="art-lead-callout__text">{article.intro}</p>
                </div>
              </div>

              {/* Numbered Sections */}
              <div className="art-sections-list">
                {article.sections.map(([heading, body], index) => (
                  <section
                    key={heading}
                    id={`section-${index}`}
                    className="art-section"
                    aria-labelledby={`heading-${index}`}
                  >
                    <div className="art-section__header">
                      <span className="art-section__num">0{index + 1}</span>
                      <h2 id={`heading-${index}`} className="art-section__title">
                        {heading}
                      </h2>
                    </div>

                    <div className="art-section__body">
                      <p>{body}</p>
                    </div>

                    {/* Styled Key Insight Card for important context */}
                    <div className="art-insight-box">
                      <div className="art-insight-box__tag">
                        <Sparkles size={13} aria-hidden="true" />
                        <span>Core Takeaway</span>
                      </div>
                      <p className="art-insight-box__text">
                        Connecting {article.category} decisions directly with customer experience and business goals delivers predictable, scalable returns.
                      </p>
                    </div>
                  </section>
                ))}
              </div>
            </article>
          </div>

          {/* Post-Article Reading Sections (FAQ Boundary & Nav) */}
          <div className="art-post-sections">
            {/* FAQs Section (if present) */}
            {article.faqs?.length > 0 && (
              <section
                id="section-faqs"
                className="art-faqs-section"
                aria-labelledby="faqs-heading"
              >
                <div className="art-faqs-header">
                  <div className="art-faqs-header__pill">
                    <HelpCircle size={14} aria-hidden="true" />
                    <span>Got Questions?</span>
                  </div>
                  <h2 id="faqs-heading" className="art-faqs-header__title">
                    Frequently Asked Questions
                  </h2>
                </div>

                <div className="art-faqs-list">
                  {article.faqs.map(([q, a]) => (
                    <div key={q} className="art-faq-card">
                      <h3 className="art-faq-card__question">
                        <CheckCircle2 size={18} className="art-faq-card__icon" aria-hidden="true" />
                        <span>{q}</span>
                      </h3>
                      <p className="art-faq-card__answer">{a}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Prev / Next Article Navigation Bar */}
            <nav className="art-prev-next-nav" aria-label="Previous and next articles">
              {prevArticle && (
                <Link
                  to={prevArticle.href}
                  className="art-prev-next-card art-prev-next-card--prev"
                >
                  <span className="art-prev-next-card__direction">
                    <ArrowLeft size={14} aria-hidden="true" /> Previous Article
                  </span>
                  <span className="art-prev-next-card__category">{prevArticle.category}</span>
                  <p className="art-prev-next-card__title">{prevArticle.title}</p>
                </Link>
              )}

              {nextArticle && (
                <Link
                  to={nextArticle.href}
                  className="art-prev-next-card art-prev-next-card--next"
                >
                  <span className="art-prev-next-card__direction">
                    Next Article <ArrowRight size={14} aria-hidden="true" />
                  </span>
                  <span className="art-prev-next-card__category">{nextArticle.category}</span>
                  <p className="art-prev-next-card__title">{nextArticle.title}</p>
                </Link>
              )}
            </nav>
          </div>
        </Container>
      </div>

      {/* 4. Related Articles Section */}
      <section className="art-related-section art-below-fold" aria-labelledby="related-heading">
        <Container>
          <div data-art-reveal className="art-related-header art-reveal">
            <Badge variant="primary">Continue Reading</Badge>
            <h2 id="related-heading" className="art-related-header__title">
              Related Articles &amp; Insights
            </h2>
            <p className="art-related-header__subtitle">
              Explore more guides on technology, software engineering, and strategic business growth.
            </p>
          </div>

          <div ref={relatedGridRef} className="art-related-grid">
            {relatedArticles.map((rel, idx) => (
              <div
                key={rel.id}
                data-art-reveal
                className="art-related-item art-reveal"
                style={{ "--reveal-delay": `${idx * 70}ms` }}
              >
                <article className="art-related-card art-spotlight-card">
                  <Link to={rel.href} className="art-related-card__link">
                    <div className="art-related-card__media">
                      <ArticleVisual categorySlug={rel.categorySlug} />
                    </div>
                    <div className="art-related-card__body">
                      <span className={`art-related-card__tag art-related-card__tag--${rel.categorySlug}`}>
                        {rel.category}
                      </span>
                      <h3 className="art-related-card__title">{rel.title}</h3>
                      <p className="art-related-card__desc">{rel.description}</p>
                      <div className="art-related-card__footer">
                        <span>Read Guide</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </div>
                    </div>
                  </Link>
                </article>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 5. Closing CTA Section */}
      <section className="art-cta-section art-below-fold" aria-labelledby="art-cta-title">
        <Container>
          <div data-art-reveal className="art-cta-card art-reveal">
            <div className="art-cta-card__ambient" aria-hidden="true" />
            <div className="art-cta-card__content">
              <span className="art-cta-card__badge">
                <Sparkles size={13} aria-hidden="true" />
                <span>Let&apos;s Build Together</span>
              </span>

              <h2 id="art-cta-title" className="art-cta-card__title">
                Looking to Implement Practical Tech for Your Business?
              </h2>

              <p className="art-cta-card__description">
                Whether you need custom software engineering, modern web applications, AI automation, or high-intent SEO, Scaalable is your dependable technical partner.
              </p>

              <div className="art-cta-card__buttons">
                <div className="art-btn-wrap">
                  <Button
                    as={Link}
                    to="/contact#contact-form"
                    size="lg"
                    className="art-btn-shimmer"
                    endIcon={<ArrowRight size={18} aria-hidden="true" />}
                  >
                    Start a Conversation
                  </Button>
                </div>
                <div className="art-btn-wrap">
                  <Button
                    as={Link}
                    to="/services"
                    variant="outline"
                    size="lg"
                  >
                    Explore Our Services
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};

const ArticlePage = () => (
  <InsightsErrorBoundary>
    <ArticlePageContent />
  </InsightsErrorBoundary>
);

export default ArticlePage;
