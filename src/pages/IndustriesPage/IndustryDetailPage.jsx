import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { m } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Container from "../../components/ui/Container";
import SectionHeading from "../../components/ui/SectionHeading";
import CTA from "../../components/sections/CTA";
import NotFound from "../NotFound";

import { applyPageSeo } from "../../lib/pageMeta";
import {
  attachDelegatedSpotlight,
  formatStepTitle,
  getServicesForIndustry,
  industryDetailSeo,
  isSafeRouteOrUrl,
  resolveIndustryBySlug,
  scheduleAfterPaint,
  subscribeSharedScroll,
} from "./industriesPageData";
import { IndustriesErrorBoundary } from "./IndustriesErrorBoundary";

import "./Industries.css";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const IndustryDetailPageContent = () => {
  const { slug } = useParams();
  const cinemaRef = useRef(null);
  const stepsGridRef = useRef(null);
  const servicesGridRef = useRef(null);
  const rootRef = useRef(null);

  const industry = resolveIndustryBySlug(slug);

  useEffect(() => {
    if (industry) {
      applyPageSeo(industryDetailSeo(industry));
    }
  }, [industry]);

  useEffect(() => {
    let unsubscribeScroll = () => {};
    const cleanups = [];

    const cancelIdle = scheduleAfterPaint(() => {
      const reduceMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia(REDUCED_MOTION_QUERY).matches;
      const finePointer =
        typeof window.matchMedia === "function" &&
        window.matchMedia(FINE_POINTER_QUERY).matches;

      if (finePointer && !reduceMotion) {
        [stepsGridRef.current, servicesGridRef.current]
          .filter(Boolean)
          .forEach((grid) => {
            cleanups.push(
              attachDelegatedSpotlight(grid, ".ind-spotlight-card"),
            );
          });
      }

      if (!reduceMotion && cinemaRef.current) {
        unsubscribeScroll = subscribeSharedScroll((y) => {
          if (cinemaRef.current) {
            const shift = Math.min(y * 0.12, 44);
            cinemaRef.current.style.setProperty(
              "--ind-hero-y",
              `${shift.toFixed(1)}px`,
            );
          }
        });
      }
    });

    const container = rootRef.current;
    let observer;
    if (container) {
      const revealNodes = container.querySelectorAll("[data-ind-reveal]");
      const reduceMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia(REDUCED_MOTION_QUERY).matches;

      if (reduceMotion || typeof IntersectionObserver !== "function") {
        revealNodes.forEach((node) => node.classList.add("is-revealed"));
      } else {
        observer = new IntersectionObserver(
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
      }
    }

    return () => {
      cancelIdle();
      unsubscribeScroll();
      cleanups.forEach((fn) => fn());
      if (observer) observer.disconnect();
    };
  }, [industry]);

  if (!industry) {
    return <NotFound />;
  }

  const Icon = industry.icon;
  const mappedServices = getServicesForIndustry(industry.id);
  const steps = Array.isArray(industry.blueprintSteps)
    ? industry.blueprintSteps
    : [];

  return (
    <div
      ref={rootRef}
      className="industries-page industries-detail"
      style={{ "--industry-accent": industry.accent }}
    >
      {/* ==================== 1. DETAIL HERO ==================== */}
      <section
        className="industries-detail-hero hero-wash hero-wash--tint"
        aria-labelledby="industry-detail-title"
      >
        <m.div ref={cinemaRef} className="ind-cinema" aria-hidden="true">
          <span className="ind-orb ind-orb--blue" />
          <span className="ind-orb ind-orb--purple" />
          <span className="ind-beam" />
          <span className="ind-grain" />
        </m.div>

        <Container>
          <div className="industries-detail-hero__inner">
            <Link to="/industries" className="industries-detail-hero__back">
              <ArrowLeft size={16} strokeWidth={2.1} aria-hidden="true" />
              <span>All Industries</span>
            </Link>

            <div className="industries-detail-hero__badge-row">
              <span
                className="industries-detail-hero__icon"
                aria-hidden="true"
              >
                <Icon size={24} strokeWidth={1.9} />
              </span>

              <Badge variant="primary" size="md">
                Industry Blueprint
              </Badge>
            </div>

            <h1
              className="industries-detail-hero__title"
              id="industry-detail-title"
            >
              {industry.name}{" "}
              <span className="industries-hero__title-gradient">
                Solutions &amp; Engineering
              </span>
            </h1>

            <p className="industries-detail-hero__desc">
              {industry.description.trim()}
            </p>

            <div className="industries-detail-hero__actions">
              <div className="ind-btn-wrap">
                <Button
                  as={Link}
                  to="/contact#contact-form"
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
                  Discuss Your {industry.name} Project
                </Button>
              </div>

              <div className="ind-btn-wrap">
                <Button as={Link} to="/services" variant="outline" size="lg">
                  Explore All Services
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <div className="ind-divider" aria-hidden="true" />

      {/* ==================== 2. HOW WE HELP BLUEPRINT ==================== */}
      <section
        className="industries-detail-steps section-wash section-wash--out ind-below-fold"
        aria-labelledby="industry-detail-steps-heading"
      >
        <Container>
          <div
            data-ind-reveal
            className="ind-reveal"
            id="industry-detail-steps-heading"
          >
            <SectionHeading
              badge="How We Help"
              title={`Solution Blueprint for ${industry.name}`}
              description="Three focused engineering and growth tracks tailored to the realities of this sector."
              align="center"
              className="industries-detail-steps__heading"
            />
          </div>

          <div
            ref={stepsGridRef}
            className="industries-detail-steps__grid"
          >
            {steps.map((step, index) => {
              const StepIcon = step.icon;

              return (
                <div
                  key={step.number}
                  data-ind-reveal
                  className="industries-detail-steps__item ind-reveal"
                  style={{ "--reveal-delay": `${index * 70}ms` }}
                >
                  <Card
                    hover
                    padding="lg"
                    className="industries-detail-steps__card ind-spotlight-card"
                  >
                    <div className="industries-detail-steps__top">
                      <span
                        className="industries-detail-steps__icon"
                        aria-hidden="true"
                      >
                        <StepIcon size={20} strokeWidth={1.9} />
                      </span>

                      <Badge variant="outline" size="sm" icon={false}>
                        Step {step.number}
                      </Badge>
                    </div>

                    <h3 className="industries-detail-steps__title">
                      {formatStepTitle(step.title)}
                    </h3>

                    <p className="industries-detail-steps__desc">
                      {step.description}
                    </p>
                  </Card>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <div className="ind-divider" aria-hidden="true" />

      {/* ==================== 3. ALIGNED SERVICES ==================== */}
      <section
        className="industries-detail-services section-wash ind-below-fold"
        aria-labelledby="industry-detail-services-heading"
      >
        <Container>
          <div
            data-ind-reveal
            className="ind-reveal"
            id="industry-detail-services-heading"
          >
            <SectionHeading
              badge="Recommended Capabilities"
              title={`Services Built for ${industry.name}`}
              description="Select a capability to inspect deliverables, technical scope, and implementation workflow."
              align="center"
              className="industries-detail-services__heading"
            />
          </div>

          <div
            ref={servicesGridRef}
            className="industries-detail-services__grid"
          >
            {mappedServices.map((service, index) => {
              const ServiceIcon = service.icon;
              const safeTarget = isSafeRouteOrUrl(service.to)
                ? service.to
                : "/services";

              return (
                <div
                  key={service.id}
                  data-ind-reveal
                  className="industries-detail-services__item ind-reveal"
                  style={{ "--reveal-delay": `${index * 60}ms` }}
                >
                  <Card
                    hover
                    padding="lg"
                    className="industries-detail-services__card ind-spotlight-card"
                  >
                    <div className="industries-detail-services__top">
                      <span
                        className="industries-detail-services__icon"
                        aria-hidden="true"
                      >
                        <ServiceIcon size={20} strokeWidth={1.9} />
                      </span>

                      <Badge variant="outline" size="sm" icon={false}>
                        {service.eyebrow}
                      </Badge>
                    </div>

                    <h3 className="industries-detail-services__title">
                      {service.name}
                    </h3>

                    <div className="industries-detail-services__action">
                      <div className="ind-btn-wrap">
                        <Button
                          as={Link}
                          to={safeTarget}
                          variant="outline"
                          size="sm"
                          endIcon={
                            <ArrowRight
                              size={15}
                              strokeWidth={2.2}
                              aria-hidden="true"
                            />
                          }
                        >
                          View Service Details
                        </Button>
                      </div>
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <div className="ind-divider" aria-hidden="true" />

      {/* ==================== 4. CLOSING CTA ==================== */}
      <div className="ind-below-fold">
        <CTA />
      </div>
    </div>
  );
};

const IndustryDetailPage = () => (
  <IndustriesErrorBoundary>
    <IndustryDetailPageContent />
  </IndustriesErrorBoundary>
);

export default IndustryDetailPage;
