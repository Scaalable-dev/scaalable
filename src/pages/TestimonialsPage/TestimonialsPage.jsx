import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Star,
} from "lucide-react";

import "./Testimonials.css";

import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Container from "../../components/ui/Container";
import CountUp from "../../components/ui/CountUp";
import SectionHeading from "../../components/ui/SectionHeading";
import TiltCard from "../../components/ui/TiltCard";

import TestimonialsSection from "../../components/sections/Testimonials";
import { testimonials } from "../../components/sections/Testimonials/testimonialsData";
import CTA from "../../components/sections/CTA";

import { applyPageSeo } from "../../lib/pageMeta";
import TestimonialsErrorBoundary from "./TestimonialsErrorBoundary";
import {
  featuredTestimonial,
  spotlightSection,
  testimonialsHero,
  testimonialsSeo,
  testimonialTagsById,
  trustStats,
} from "./testimonialsPageData";

const EASE = [0.16, 1, 0.3, 1];

const getInitials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "CL";

const AnimatedStars = ({ rating = 5, className = "" }) => {
  const reduceMotion = useReducedMotion();
  const safeRating = Math.min(5, Math.max(0, Number(rating) || 0));

  return (
    <div
      className={className}
      role="img"
      aria-label={`${safeRating} out of 5 stars`}
    >
      {Array.from({ length: safeRating }).map((_, index) => (
        <m.span
          key={index}
          style={{ display: "inline-flex" }}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.6 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{
            duration: 0.35,
            delay: index * 0.06,
            ease: EASE,
          }}
        >
          <Star
            size={16}
            fill="currentColor"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </m.span>
      ))}
    </div>
  );
};

const TestimonialsPageContent = () => {
  const heroRef = useRef(null);
  const carouselRef = useRef(null);
  const spotlightFrameRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const safeTestimonials = Array.isArray(testimonials) ? testimonials : [];
  const [activeSlide, setActiveSlide] = useState(0);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);

  useEffect(() => {
    applyPageSeo(testimonialsSeo());
  }, []);

  useEffect(
    () => () => {
      if (spotlightFrameRef.current) {
        cancelAnimationFrame(spotlightFrameRef.current);
      }
    },
    [],
  );

  const handleSpotlightMove = useCallback(
    (event) => {
      if (reduceMotion || event.pointerType !== "mouse") return;
      const target = event.currentTarget;
      const rect = target.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;

      if (spotlightFrameRef.current) {
        cancelAnimationFrame(spotlightFrameRef.current);
      }

      spotlightFrameRef.current = requestAnimationFrame(() => {
        target.style.setProperty("--mx", `${x.toFixed(2)}%`);
        target.style.setProperty("--my", `${y.toFixed(2)}%`);
      });
    },
    [reduceMotion],
  );

  const scrollToSlide = useCallback(
    (index) => {
      const container = carouselRef.current;
      if (!container || safeTestimonials.length === 0) return;

      const bounded =
        ((index % safeTestimonials.length) + safeTestimonials.length) %
        safeTestimonials.length;
      const slideEl = container.children[bounded];
      if (!slideEl) return;

      slideEl.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        inline: "start",
        block: "nearest",
      });
      setActiveSlide(bounded);
    },
    [reduceMotion, safeTestimonials.length],
  );

  const handleCarouselScroll = useCallback(() => {
    const container = carouselRef.current;
    if (!container || !container.children.length) return;

    const slideWidth = container.children[0].getBoundingClientRect().width;
    if (slideWidth <= 0) return;

    const index = Math.round(container.scrollLeft / slideWidth);
    const clamped = Math.min(safeTestimonials.length - 1, Math.max(0, index));
    setActiveSlide(clamped);
  }, [safeTestimonials.length]);

  const revealProps = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24, filter: "blur(6px)" },
        whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
        viewport: { once: true, amount: 0.2 },
      };

  const heroEnter = (delay) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.65, delay, ease: EASE },
        };

  return (
    <>
      {/* ------------------------ 1. Hero & Trust Stats ------------------------ */}
      <section
        className="testimonials-hero hero-wash hero-wash--tint"
        id="testimonials-hero"
        ref={heroRef}
        aria-labelledby="testimonials-page-title"
      >
        <m.div
          className="testimonials-hero__ambient"
          style={reduceMotion ? undefined : { y: parallaxY }}
          aria-hidden="true"
        >
          <span className="testimonials-hero__orb testimonials-hero__orb--blue" />
          <span className="testimonials-hero__orb testimonials-hero__orb--purple" />
          <span className="testimonials-hero__orb testimonials-hero__orb--cyan" />
        </m.div>
        <span className="testimonials-hero__grain" aria-hidden="true" />

        <Container>
          <header className="testimonials-hero__header">
            <span className="testimonials-hero__beam" aria-hidden="true" />

            <m.div {...heroEnter(0)}>
              <SectionHeading
                badge={testimonialsHero.badge}
                className="testimonials-hero__heading"
                maxWidth="760px"
              />
            </m.div>

            <m.h1
              className="testimonials-hero__title"
              id="testimonials-page-title"
              {...heroEnter(0.08)}
            >
              {testimonialsHero.title}
            </m.h1>

            <m.p className="testimonials-hero__intro" {...heroEnter(0.16)}>
              {testimonialsHero.description}
            </m.p>

            <m.div className="testimonials-hero__actions" {...heroEnter(0.24)}>
              <Button
                as={Link}
                to={testimonialsHero.primaryCta.to}
                size="lg"
                className="testimonials-hero__btn-primary"
                endIcon={<ArrowRight size={18} aria-hidden="true" />}
              >
                {testimonialsHero.primaryCta.text}
              </Button>

              <Button
                as={Link}
                to={testimonialsHero.secondaryCta.to}
                variant="outline"
                size="lg"
              >
                {testimonialsHero.secondaryCta.text}
              </Button>
            </m.div>
          </header>

          <dl className="testimonials-stats" aria-label="Client trust statistics">
            {trustStats.map((stat, index) => (
              <m.div
                key={stat.id}
                {...revealProps}
                transition={{ duration: 0.6, delay: index * 0.08, ease: EASE }}
              >
                <div
                  className="testimonials-stats__item tp-spotlight-card"
                  onPointerMove={handleSpotlightMove}
                >
                  <dd className="testimonials-stats__value">
                    <CountUp
                      value={stat.value}
                      decimals={stat.decimals}
                      suffix={stat.suffix}
                    />
                  </dd>
                  <dt className="testimonials-stats__label">{stat.label}</dt>
                </div>
              </m.div>
            ))}
          </dl>
        </Container>
      </section>

      <div className="testimonials-divider" aria-hidden="true" />

      {/* ------------------------ 2. Featured Testimonial ------------------------ */}
      {featuredTestimonial?.quote && (
        <section
          className="testimonials-featured section-wash section-wash--out"
          aria-labelledby="featured-testimonial-heading"
        >
          <Container>
            <SectionHeading
              badge={featuredTestimonial.badge}
              title={featuredTestimonial.heading}
              description={featuredTestimonial.description}
            />

            <m.div {...revealProps} transition={{ duration: 0.7, ease: EASE }}>
              <Card
                padding="lg"
                className="testimonials-featured__card tp-spotlight-card"
                onPointerMove={handleSpotlightMove}
              >
                <div className="testimonials-featured__layout">
                  <div className="testimonials-featured__content">
                    <span
                      className="testimonials-featured__quote-mark"
                      aria-hidden="true"
                    >
                      &ldquo;
                    </span>

                    <div className="testimonials-featured__meta">
                      <Badge variant="primary" size="sm">
                        {featuredTestimonial.quote.company}
                      </Badge>
                      <AnimatedStars
                        rating={featuredTestimonial.quote.rating}
                        className="testimonials-featured__stars"
                      />
                    </div>

                    <blockquote
                      className="testimonials-featured__quote"
                      id="featured-testimonial-heading"
                    >
                      &ldquo;{featuredTestimonial.quote.review}&rdquo;
                    </blockquote>

                    <div className="testimonials-featured__author-row">
                      <span
                        className="testimonials-featured__avatar"
                        aria-hidden="true"
                      >
                        {getInitials(featuredTestimonial.quote.company)}
                      </span>
                      <div>
                        <p className="testimonials-featured__author">
                          {featuredTestimonial.quote.company}
                        </p>
                        <p className="testimonials-featured__role">
                          Verified Client Partner
                        </p>
                      </div>
                    </div>
                  </div>

                  <aside
                    className="testimonials-featured__aside"
                    aria-label="Engagement highlights"
                  >
                    <h3 className="testimonials-featured__aside-title">
                      What stood out
                    </h3>
                    <ul className="testimonials-featured__highlights">
                      {featuredTestimonial.highlights.map((item) => (
                        <li
                          key={item}
                          className="testimonials-featured__highlight"
                        >
                          <CheckCircle2
                            size={18}
                            className="testimonials-featured__highlight-icon"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </aside>
                </div>
              </Card>
            </m.div>
          </Container>
        </section>
      )}

      {/* ------------------------ 3. Swipeable Carousel ------------------------ */}
      {safeTestimonials.length > 0 && (
        <section
          className="testimonials-carousel-section"
          aria-roledescription="carousel"
          aria-label="Client stories carousel"
        >
          <Container>
            <SectionHeading
              badge="Quick Browse"
              title="Voices from our partners"
              description="Swipe or use the controls below to step through verified client feedback."
            />

            <div className="testimonials-carousel">
              <div
                ref={carouselRef}
                className="testimonials-carousel__viewport"
                onScroll={handleCarouselScroll}
              >
                {safeTestimonials.map((item) => (
                  <div
                    key={`slide-${item.id}`}
                    className="testimonials-carousel__slide"
                    role="group"
                    aria-roledescription="slide"
                    aria-label={item.company}
                  >
                    <article
                      className="testimonials-carousel__card tp-spotlight-card"
                      onPointerMove={handleSpotlightMove}
                    >
                      <AnimatedStars
                        rating={item.rating}
                        className="testimonials-carousel__stars"
                      />
                      <p className="testimonials-carousel__quote">
                        &ldquo;{item.review}&rdquo;
                      </p>
                      <p className="testimonials-carousel__company">
                        {item.company}
                      </p>
                    </article>
                  </div>
                ))}
              </div>

              <div className="testimonials-carousel__controls">
                <button
                  type="button"
                  className="testimonials-carousel__btn"
                  aria-label="Previous testimonial"
                  onClick={() => scrollToSlide(activeSlide - 1)}
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>

                <div
                  className="testimonials-carousel__dots"
                  role="tablist"
                  aria-label="Select testimonial slide"
                >
                  {safeTestimonials.map((item, idx) => (
                    <button
                      key={`dot-${item.id}`}
                      type="button"
                      role="tab"
                      aria-selected={activeSlide === idx}
                      aria-label={`Show testimonial from ${item.company}`}
                      className={`testimonials-carousel__dot ${activeSlide === idx ? "is-active" : ""}`.trim()}
                      onClick={() => scrollToSlide(idx)}
                    >
                      <span className="testimonials-carousel__dot-indicator" />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="testimonials-carousel__btn"
                  aria-label="Next testimonial"
                  onClick={() => scrollToSlide(activeSlide + 1)}
                >
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              </div>
            </div>
          </Container>
        </section>
      )}

      <div className="testimonials-divider" aria-hidden="true" />

      {/* ------------------------ 4. Reused Testimonials Section ------------------------ */}
      <TestimonialsSection />

      {/* ------------------------ 5. Staggered Spotlight Cards Grid ------------------------ */}
      <section
        className="testimonials-spotlights section-wash"
        aria-labelledby="testimonials-spotlights-heading"
      >
        <Container>
          <SectionHeading
            badge={spotlightSection.badge}
            title={spotlightSection.title}
            description={spotlightSection.description}
          />

          <div
            className="testimonials-spotlights__grid"
            id="testimonials-spotlights-heading"
          >
            {safeTestimonials.map((item, index) => {
              const meta = testimonialTagsById[item.id] ?? {
                category: "Client Feedback",
                metric: "5-star rating",
              };
              const isMiddleCol = index % 3 === 1;

              return (
                <m.div
                  key={item.id}
                  {...revealProps}
                  transition={{
                    duration: 0.65,
                    delay: (index % 3) * 0.08,
                    ease: EASE,
                  }}
                  className={`testimonials-spotlights__reveal ${isMiddleCol ? "testimonials-spotlights__reveal--offset" : ""}`.trim()}
                >
                  <TiltCard
                    as="div"
                    className="testimonials-spotlights__tilt"
                    max={4}
                  >
                    <Card
                      padding="lg"
                      hover
                      className="testimonials-spotlights__card tp-spotlight-card"
                      onPointerMove={handleSpotlightMove}
                    >
                      <div className="testimonials-spotlights__header">
                        <Badge size="sm" icon={false}>
                          {meta.category}
                        </Badge>
                        <AnimatedStars
                          rating={item.rating}
                          className="testimonials-spotlights__stars"
                        />
                      </div>

                      <p className="testimonials-spotlights__review">
                        &ldquo;{item.review}&rdquo;
                      </p>

                      <footer className="testimonials-spotlights__footer">
                        <p className="testimonials-spotlights__company">
                          {item.company}
                        </p>
                        <p className="testimonials-spotlights__metric">
                          {meta.metric}
                        </p>
                      </footer>
                    </Card>
                  </TiltCard>
                </m.div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ------------------------ 6. Closing CTA ------------------------ */}
      <CTA />
    </>
  );
};

const TestimonialsPage = () => (
  <TestimonialsErrorBoundary>
    <TestimonialsPageContent />
  </TestimonialsErrorBoundary>
);

export default TestimonialsPage;
