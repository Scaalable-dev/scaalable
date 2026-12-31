import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";

import "./Industries.css";

import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Container from "../../components/ui/Container";
import CountUp from "../../components/ui/CountUp";
import SectionHeading from "../../components/ui/SectionHeading";
import TiltCard from "../../components/ui/TiltCard";

import IndustriesBlueprintSection from "../ServicePage/Industries";
import { industries } from "../ServicePage/Industries/industriesData";
import CTA from "../../components/sections/CTA";

import { applyPageSeo } from "../../lib/pageMeta";
import IndustriesErrorBoundary from "./IndustriesErrorBoundary";
import {
  industriesHero,
  industriesSeo,
  industriesStats,
  industryCardsIntro,
  industryServiceKeys,
  serviceMappingIntro,
  serviceRoutes,
} from "./industriesPageData";

const EASE = [0.16, 1, 0.3, 1];

const formatStepTitle = (title) => {
  const trimmed = String(title ?? "").trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
};

const IndustriesPageContent = () => {
  const heroRef = useRef(null);
  const spotlightFrameRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const safeIndustries = Array.isArray(industries) ? industries : [];

  const [expandedIds, setExpandedIds] = useState(
    () => new Set(safeIndustries.slice(0, 3).map((item) => item.id)),
  );

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);

  useEffect(() => {
    applyPageSeo(industriesSeo());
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

  const toggleIndustry = useCallback((id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const revealProps = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24, filter: "blur(6px)" },
        whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
        viewport: { once: true, amount: 0.15 },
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
      {/* ------------------------ 1. Hero ------------------------ */}
      <section
        className="industries-hero hero-wash hero-wash--tint"
        id="industries-hero"
        ref={heroRef}
        aria-labelledby="industries-page-title"
      >
        <m.div
          className="industries-hero__ambient"
          style={reduceMotion ? undefined : { y: parallaxY }}
          aria-hidden="true"
        >
          <span className="industries-hero__orb industries-hero__orb--blue" />
          <span className="industries-hero__orb industries-hero__orb--purple" />
          <span className="industries-hero__orb industries-hero__orb--cyan" />
        </m.div>
        <span className="industries-hero__grain" aria-hidden="true" />

        <Container>
          <header className="industries-hero__header">
            <span className="industries-hero__beam" aria-hidden="true" />

            <m.div {...heroEnter(0)}>
              <SectionHeading
                badge={industriesHero.badge}
                className="industries-hero__heading"
                maxWidth="780px"
              />
            </m.div>

            <m.h1
              className="industries-hero__title"
              id="industries-page-title"
              {...heroEnter(0.08)}
            >
              {industriesHero.title}
            </m.h1>

            <m.p className="industries-hero__intro" {...heroEnter(0.16)}>
              {industriesHero.description}
            </m.p>

            <m.div className="industries-hero__actions" {...heroEnter(0.24)}>
              <Button
                as={Link}
                to={industriesHero.primaryCta.to}
                size="lg"
                className="industries-btn-primary"
                endIcon={<ArrowRight size={18} aria-hidden="true" />}
              >
                {industriesHero.primaryCta.text}
              </Button>

              <Button
                as={Link}
                to={industriesHero.secondaryCta.to}
                variant="outline"
                size="lg"
              >
                {industriesHero.secondaryCta.text}
              </Button>
            </m.div>
          </header>

          <dl
            className="industries-hero__stats"
            aria-label="Industry coverage summary"
          >
            {industriesStats.map((stat, index) => (
              <m.div
                key={stat.id}
                {...revealProps}
                transition={{ duration: 0.6, delay: index * 0.08, ease: EASE }}
              >
                <div
                  className="industries-hero__stat ip-spotlight-card"
                  onPointerMove={handleSpotlightMove}
                >
                  <dd className="industries-hero__stat-value">
                    <CountUp value={stat.value} suffix={stat.suffix} />
                  </dd>
                  <dt className="industries-hero__stat-label">{stat.label}</dt>
                </div>
              </m.div>
            ))}
          </dl>
        </Container>
      </section>

      <div className="industries-divider" aria-hidden="true" />

      {/* ------------------------ 2. Interactive Industry Cards ------------------------ */}
      <section
        className="industries-grid-section section-wash section-wash--out"
        aria-labelledby="industries-grid-heading"
      >
        <Container>
          <SectionHeading
            badge={industryCardsIntro.badge}
            title={industryCardsIntro.title}
            description={industryCardsIntro.description}
          />

          <div className="industries-grid" id="industries-grid-heading">
            {safeIndustries.map((industry, index) => {
              const Icon = industry.icon;
              const isExpanded = expandedIds.has(industry.id);
              const panelId = `industry-help-${industry.id}`;
              const steps = Array.isArray(industry.blueprintSteps)
                ? industry.blueprintSteps
                : [];

              return (
                <m.div
                  key={industry.id}
                  {...revealProps}
                  transition={{
                    duration: 0.6,
                    delay: (index % 3) * 0.07,
                    ease: EASE,
                  }}
                  className="industries-grid__reveal"
                >
                  <TiltCard
                    as="div"
                    className="industries-grid__tilt"
                    max={4}
                  >
                    <Card
                      padding="lg"
                      hover
                      className="industries-card ip-spotlight-card"
                      onPointerMove={handleSpotlightMove}
                    >
                      <div className="industries-card__top">
                        <span
                          className="industries-card__icon-wrap"
                          aria-hidden="true"
                        >
                          <Icon size={22} strokeWidth={1.9} />
                        </span>
                        <h3 className="industries-card__name">
                          {industry.name}
                        </h3>
                      </div>

                      <p className="industries-card__description">
                        {String(industry.description ?? "").trim()}
                      </p>

                      {steps.length > 0 && (
                        <div className="industries-card__help">
                          <button
                            type="button"
                            className="industries-card__toggle"
                            aria-expanded={isExpanded}
                            aria-controls={panelId}
                            onClick={() => toggleIndustry(industry.id)}
                          >
                            <span>How we help</span>
                            <ChevronDown
                              size={16}
                              className={`industries-card__chevron ${isExpanded ? "is-open" : ""}`.trim()}
                              aria-hidden="true"
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <m.div
                                id={panelId}
                                className="industries-card__panel"
                                initial={
                                  reduceMotion
                                    ? false
                                    : { opacity: 0, height: 0 }
                                }
                                animate={{ opacity: 1, height: "auto" }}
                                exit={
                                  reduceMotion
                                    ? undefined
                                    : { opacity: 0, height: 0 }
                                }
                                transition={{ duration: 0.28, ease: EASE }}
                              >
                                <ul className="industries-card__list">
                                  {steps.map((step) => (
                                    <li
                                      key={`${industry.id}-${step.number}`}
                                      className="industries-card__list-item"
                                    >
                                      <CheckCircle2
                                        size={16}
                                        className="industries-card__list-icon"
                                        aria-hidden="true"
                                      />
                                      <span>{formatStepTitle(step.title)}</span>
                                    </li>
                                  ))}
                                </ul>
                              </m.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </Card>
                  </TiltCard>
                </m.div>
              );
            })}
          </div>
        </Container>
      </section>

      <div className="industries-divider" aria-hidden="true" />

      {/* ------------------------ 3. Reused Blueprint Section ------------------------ */}
      <IndustriesBlueprintSection />

      {/* ------------------------ 4. Services Mapped to Industries ------------------------ */}
      <section
        className="industries-services section-wash"
        aria-labelledby="industries-services-heading"
      >
        <Container>
          <SectionHeading
            badge={serviceMappingIntro.badge}
            title={serviceMappingIntro.title}
            description={serviceMappingIntro.description}
          />

          <div
            className="industries-services__grid"
            id="industries-services-heading"
          >
            {safeIndustries.map((industry, index) => {
              const Icon = industry.icon;
              const serviceKeys = industryServiceKeys[industry.id] ?? [
                "web",
                "software",
                "ai",
              ];

              return (
                <m.div
                  key={`${industry.id}-services`}
                  {...revealProps}
                  transition={{
                    duration: 0.55,
                    delay: (index % 3) * 0.06,
                    ease: EASE,
                  }}
                >
                  <Card
                    padding="md"
                    hover
                    className="industries-services__card ip-spotlight-card"
                    onPointerMove={handleSpotlightMove}
                  >
                    <div className="industries-services__header">
                      <span
                        className="industries-services__icon"
                        aria-hidden="true"
                      >
                        <Icon size={18} strokeWidth={2} />
                      </span>
                      <h3 className="industries-services__title">
                        {industry.name}
                      </h3>
                    </div>

                    <div
                      className="industries-services__connector"
                      aria-hidden="true"
                    />

                    <ul
                      className="industries-services__links"
                      aria-label={`Recommended services for ${industry.name}`}
                    >
                      {serviceKeys.map((key) => {
                        const service = serviceRoutes[key];
                        if (!service) return null;

                        return (
                          <li key={`${industry.id}-${key}`}>
                            <Link
                              to={service.to}
                              className="industries-services__link"
                            >
                              <span>{service.label}</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </Card>
                </m.div>
              );
            })}
          </div>

          <div className="industries-services__footer">
            <Button
              as={Link}
              to="/services"
              size="lg"
              className="industries-btn-primary"
              endIcon={<ArrowRight size={18} aria-hidden="true" />}
            >
              View All Services
            </Button>
          </div>
        </Container>
      </section>

      {/* ------------------------ 5. Closing CTA ------------------------ */}
      <CTA />
    </>
  );
};

const IndustriesPage = () => (
  <IndustriesErrorBoundary>
    <IndustriesPageContent />
  </IndustriesErrorBoundary>
);

export default IndustriesPage;
