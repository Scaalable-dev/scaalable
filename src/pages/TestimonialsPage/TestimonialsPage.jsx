import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { m } from "framer-motion";
import { ArrowRight } from "lucide-react";

import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Container from "../../components/ui/Container";
import SectionHeading from "../../components/ui/SectionHeading";
import { applyPageSeo } from "../../lib/pageMeta";

import {
  attachDelegatedSpotlight,
  formatStatValue,
  scheduleAfterPaint,
  subscribeSharedScroll,
  testimonialsHero,
  testimonialsSeo,
  trustStats,
} from "./testimonialsHeroData";
import TestimonialsBelowFold from "./TestimonialsBelowFold";
import { TestimonialsErrorBoundary } from "./testimonialsSecurity";

import "./Testimonials.css";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const TestimonialsPageContent = () => {
  const cinemaRef = useRef(null);
  const statsGridRef = useRef(null);

  useEffect(() => {
    applyPageSeo(testimonialsSeo());
  }, []);

  // Defer shared scroll parallax & delegated spotlight until after first paint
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

      if (finePointer && !reduceMotion && statsGridRef.current) {
        detachSpotlight = attachDelegatedSpotlight(
          statsGridRef.current,
          ".tp-spotlight-card",
        );
      }

      if (!reduceMotion && cinemaRef.current) {
        unsubscribeScroll = subscribeSharedScroll((y) => {
          if (cinemaRef.current) {
            const shift = Math.min(y * 0.12, 48);
            cinemaRef.current.style.setProperty(
              "--tp-hero-y",
              `${shift.toFixed(1)}px`,
            );
          }
        });
      }
    });

    return () => {
      cancelIdle();
      unsubscribeScroll();
      detachSpotlight();
    };
  }, []);

  return (
    <div className="testimonials-page">
      {/* ==================== 1. HERO (IMMEDIATELY VISIBLE, ZERO OPACITY-0) ==================== */}
      <section
        className="testimonials-hero hero-wash hero-wash--tint"
        id="testimonials-hero"
        aria-labelledby="testimonials-hero-title"
      >
        <m.div ref={cinemaRef} className="tp-cinema" aria-hidden="true">
          <span className="tp-orb tp-orb--blue" />
          <span className="tp-orb tp-orb--purple" />
          <span className="tp-beam" />
          <span className="tp-grain" />
        </m.div>

        <Container>
          <div className="testimonials-hero__inner">
            <SectionHeading
              badge={testimonialsHero.badge}
              align="center"
              className="testimonials-hero__heading"
            />

            <h1
              className="testimonials-hero__title"
              id="testimonials-hero-title"
            >
              {testimonialsHero.title}{" "}
              <span className="testimonials-hero__title-gradient">
                {testimonialsHero.titleHighlight}
              </span>
            </h1>

            <p className="testimonials-hero__intro">
              {testimonialsHero.description}
            </p>

            <div className="testimonials-hero__actions">
              <div className="tp-btn-wrap">
                <Button
                  as={Link}
                  to={testimonialsHero.primaryCta.to}
                  size="lg"
                  className="tp-btn-shimmer"
                  endIcon={
                    <ArrowRight
                      size={18}
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  }
                >
                  {testimonialsHero.primaryCta.text}
                </Button>
              </div>

              <div className="tp-btn-wrap">
                <Button
                  as={Link}
                  to={testimonialsHero.secondaryCta.to}
                  variant="outline"
                  size="lg"
                >
                  {testimonialsHero.secondaryCta.text}
                </Button>
              </div>
            </div>

            <div
              ref={statsGridRef}
              className="testimonials-hero__stats"
              role="list"
              aria-label="Client trust statistics"
            >
              {trustStats.map((stat) => (
                <Card
                  key={stat.id}
                  padding="md"
                  role="listitem"
                  className="testimonials-hero__stat-card tp-spotlight-card"
                >
                  <p className="testimonials-hero__stat-label">{stat.label}</p>
                  <p className="testimonials-hero__stat-value">
                    {formatStatValue(stat.value, stat.decimals, stat.suffix)}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <div className="tp-divider" aria-hidden="true" />

      {/* ==================== STATICALLY RENDERED BELOW-THE-FOLD SECTIONS ==================== */}
      <TestimonialsBelowFold />
    </div>
  );
};

const TestimonialsPage = () => (
  <TestimonialsErrorBoundary>
    <TestimonialsPageContent />
  </TestimonialsErrorBoundary>
);

export default TestimonialsPage;
