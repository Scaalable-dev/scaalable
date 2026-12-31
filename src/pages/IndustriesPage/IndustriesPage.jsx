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
  formatIndustryStat,
  industriesHero,
  industriesSeo,
  industriesStats,
  scheduleAfterPaint,
  subscribeSharedScroll,
} from "./industriesHeroData";
import IndustriesBelowFold from "./IndustriesBelowFold";
import { IndustriesErrorBoundary } from "./IndustriesErrorBoundary";

import "./Industries.css";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const IndustriesPageContent = () => {
  const cinemaRef = useRef(null);
  const statsGridRef = useRef(null);

  useEffect(() => {
    applyPageSeo(industriesSeo());
  }, []);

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
          ".ind-spotlight-card",
        );
      }

      if (!reduceMotion && cinemaRef.current) {
        unsubscribeScroll = subscribeSharedScroll((y) => {
          if (cinemaRef.current) {
            const shift = Math.min(y * 0.12, 48);
            cinemaRef.current.style.setProperty(
              "--ind-hero-y",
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
    <div className="industries-page">
      {/* ==================== 1. HERO (IMMEDIATELY VISIBLE, ZERO OPACITY-0) ==================== */}
      <section
        className="industries-hero hero-wash hero-wash--tint"
        id="industries-hero"
        aria-labelledby="industries-hero-title"
      >
        <m.div ref={cinemaRef} className="ind-cinema" aria-hidden="true">
          <span className="ind-orb ind-orb--blue" />
          <span className="ind-orb ind-orb--purple" />
          <span className="ind-beam" />
          <span className="ind-grain" />
        </m.div>

        <Container>
          <div className="industries-hero__inner">
            <SectionHeading
              badge={industriesHero.badge}
              align="center"
              className="industries-hero__heading"
            />

            <h1 className="industries-hero__title" id="industries-hero-title">
              {industriesHero.title}{" "}
              <span className="industries-hero__title-gradient">
                {industriesHero.titleHighlight}
              </span>
            </h1>

            <p className="industries-hero__intro">
              {industriesHero.description}
            </p>

            <div className="industries-hero__actions">
              <div className="ind-btn-wrap">
                <Button
                  as={Link}
                  to={industriesHero.primaryCta.to}
                  size="lg"
                  className="ind-btn-shimmer"
                  endIcon={
                    <ArrowRight
                      size={18}
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  }
                >
                  {industriesHero.primaryCta.text}
                </Button>
              </div>

              <div className="ind-btn-wrap">
                <Button
                  href={industriesHero.secondaryCta.href}
                  variant="outline"
                  size="lg"
                >
                  {industriesHero.secondaryCta.text}
                </Button>
              </div>
            </div>

            <div
              ref={statsGridRef}
              className="industries-hero__stats"
              role="list"
              aria-label="Industries coverage highlights"
            >
              {industriesStats.map((stat) => (
                <Card
                  key={stat.id}
                  padding="md"
                  role="listitem"
                  className="industries-hero__stat-card ind-spotlight-card"
                >
                  <p className="industries-hero__stat-label">{stat.label}</p>
                  <p className="industries-hero__stat-value">
                    {formatIndustryStat(stat.value, stat.decimals, stat.suffix)}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <div className="ind-divider" aria-hidden="true" />

      {/* ==================== STATICALLY RENDERED BELOW-THE-FOLD SECTIONS ==================== */}
      <IndustriesBelowFold />
    </div>
  );
};

const IndustriesPage = () => (
  <IndustriesErrorBoundary>
    <IndustriesPageContent />
  </IndustriesErrorBoundary>
);

export default IndustriesPage;
