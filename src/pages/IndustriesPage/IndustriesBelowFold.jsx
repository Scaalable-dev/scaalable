import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { m, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, ChevronDown } from "lucide-react";

import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Container from "../../components/ui/Container";
import SectionHeading from "../../components/ui/SectionHeading";
import CTA from "../../components/sections/CTA";
import IndustriesBlueprintSection from "../ServicePage/Industries";
import { industries } from "../ServicePage/Industries/industriesData";

import {
  attachDelegatedSpotlight,
  formatStepTitle,
  getServicesForIndustry,
  industryGridIntro,
  isSafeRouteOrUrl,
  scheduleAfterPaint,
  serviceFilterOptions,
  serviceMappingIntro,
} from "./industriesPageData";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

const IndustriesBelowFold = () => {
  const rootRef = useRef(null);
  const industriesGridRef = useRef(null);
  const mappingGridRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const safeIndustries = useMemo(
    () => (Array.isArray(industries) ? industries : []),
    [],
  );

  // Panels start collapsed visually via CSS grid-template-rows: 0fr, while remaining in the HTML for crawlers
  const [expandedIds, setExpandedIds] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState("all");

  useEffect(() => {
    const cleanups = [];

    const cancelIdle = scheduleAfterPaint(() => {
      const finePointer =
        typeof window.matchMedia === "function" &&
        window.matchMedia(FINE_POINTER_QUERY).matches;
      if (!finePointer || reduceMotion) return;

      [industriesGridRef.current, mappingGridRef.current]
        .filter(Boolean)
        .forEach((grid) => {
          cleanups.push(attachDelegatedSpotlight(grid, ".ind-spotlight-card"));
        });
    });

    const container = rootRef.current;
    if (!container) {
      return () => {
        cancelIdle();
        cleanups.forEach((fn) => fn());
      };
    }

    const revealNodes = container.querySelectorAll("[data-ind-reveal]");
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

  const filteredIndustries = useMemo(() => {
    if (selectedServiceId === "all") return safeIndustries;
    return safeIndustries.filter((industry) =>
      getServicesForIndustry(industry.id).some(
        (service) => service.id === selectedServiceId,
      ),
    );
  }, [safeIndustries, selectedServiceId]);

  const activeFilterOption = useMemo(
    () =>
      serviceFilterOptions.find((opt) => opt.id === selectedServiceId) ??
      serviceFilterOptions[0],
    [selectedServiceId],
  );

  const toggleExpanded = (id) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const allExpanded =
    safeIndustries.length > 0 && expandedIds.length === safeIndustries.length;

  const handleToggleAll = () => {
    setExpandedIds(allExpanded ? [] : safeIndustries.map((item) => item.id));
  };

  return (
    <div ref={rootRef}>
      {/* ==================== 2. INTERACTIVE INDUSTRY CARDS GRID (ALL 15 CARDS IN HTML) ==================== */}
      <section
        className="industries-grid-section section-wash section-wash--out ind-below-fold"
        id="industry-grid"
        aria-labelledby="industries-grid-heading"
      >
        <Container>
          <div
            data-ind-reveal
            className="ind-reveal"
            id="industries-grid-heading"
          >
            <SectionHeading
              badge={industryGridIntro.badge}
              title={industryGridIntro.title}
              description={industryGridIntro.description}
              align="center"
              maxWidth="820px"
              className="industries-grid-section__heading"
            />
          </div>

          {safeIndustries.length > 0 && (
            <div data-ind-reveal className="industries-grid-toolbar ind-reveal">
              <p className="industries-grid-toolbar__meta">
                Showing {safeIndustries.length} industries — expand any card to
                inspect how we help
              </p>
              <button
                type="button"
                className="industries-grid-toolbar__toggle"
                onClick={handleToggleAll}
                aria-pressed={allExpanded}
              >
                {allExpanded ? "Collapse All Panels" : "Expand All Panels"}
              </button>
            </div>
          )}

          <div ref={industriesGridRef} className="industries-grid">
            {safeIndustries.map((industry, index) => {
              const Icon = industry.icon;
              const isExpanded = expandedIds.includes(industry.id);
              const panelId = `ind-help-panel-${industry.id}`;
              const steps = Array.isArray(industry.blueprintSteps)
                ? industry.blueprintSteps
                : [];

              return (
                <div
                  key={industry.id}
                  data-ind-reveal
                  className="industries-grid__item ind-reveal"
                  style={{ "--reveal-delay": `${(index % 3) * 60}ms` }}
                >
                  <Card
                    hover
                    padding="lg"
                    className="industries-card ind-spotlight-card"
                    style={{ "--industry-accent": industry.accent }}
                  >
                    <div className="industries-card__top">
                      <span
                        className="industries-card__icon"
                        aria-hidden="true"
                      >
                        <Icon size={22} strokeWidth={1.9} />
                      </span>

                      <Badge variant="outline" size="sm" icon={false}>
                        {String(index + 1).padStart(2, "0")}
                      </Badge>
                    </div>

                    <h3 className="industries-card__title">{industry.name}</h3>

                    <p className="industries-card__desc">
                      {industry.description.trim()}
                    </p>

                    <div className="industries-card__help">
                      <button
                        type="button"
                        className="industries-card__help-toggle"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        onClick={() => toggleExpanded(industry.id)}
                      >
                        <span className="industries-card__help-label">
                          How we help ({steps.length})
                        </span>
                        <ChevronDown
                          size={18}
                          strokeWidth={2}
                          aria-hidden="true"
                          className={`industries-card__help-chevron ${
                            isExpanded ? "is-open" : ""
                          }`.trim()}
                        />
                      </button>

                      <div
                        id={panelId}
                        className={`industries-card__help-panel ${
                          isExpanded ? "is-open" : ""
                        }`.trim()}
                        aria-hidden={!isExpanded}
                      >
                        <div className="industries-card__help-inner">
                          <ul className="industries-card__help-list">
                            {steps.map((step) => (
                              <li
                                key={step.number}
                                className="industries-card__help-item"
                              >
                                <CheckCircle2
                                  className="industries-card__help-check"
                                  size={16}
                                  strokeWidth={2.2}
                                  aria-hidden="true"
                                />
                                <span>{formatStepTitle(step.title)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="industries-card__footer">
                      <div className="ind-btn-wrap ind-btn-wrap--full">
                        <Button
                          as={Link}
                          to={`/industries/${industry.id}`}
                          variant="outline"
                          size="sm"
                          fullWidth
                          endIcon={
                            <ArrowRight
                              size={15}
                              strokeWidth={2.2}
                              aria-hidden="true"
                            />
                          }
                        >
                          Explore {industry.name}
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

      {/* ==================== 3. REUSED INTERACTIVE BLUEPRINT ==================== */}
      <div className="ind-below-fold">
        <IndustriesBlueprintSection />
      </div>

      <div className="ind-divider" aria-hidden="true" />

      {/* ==================== 4. SERVICES-TO-INDUSTRY MAPPING & BLUEPRINT BRIDGE ==================== */}
      <section
        className="industries-mapping section-wash ind-below-fold"
        id="services-mapping"
        aria-labelledby="industries-mapping-heading"
      >
        <Container>
          <div
            data-ind-reveal
            className="ind-reveal"
            id="industries-mapping-heading"
          >
            <SectionHeading
              badge={serviceMappingIntro.badge}
              title={serviceMappingIntro.title}
              description={serviceMappingIntro.description}
              align="center"
              maxWidth="820px"
              className="industries-mapping__heading"
            />
          </div>

          <div data-ind-reveal className="ind-reveal">
            <div
              className="industries-mapping__filters"
              role="tablist"
              aria-label="Filter industries by service capability"
            >
              {serviceFilterOptions.map((option) => {
                const isActive = option.id === selectedServiceId;

                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`industries-mapping__filter ${
                      isActive ? "is-active" : ""
                    }`.trim()}
                    onClick={() => setSelectedServiceId(option.id)}
                  >
                    {isActive && (
                      <m.span
                        layoutId="ind-filter-pill"
                        className="industries-mapping__filter-pill"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 360, damping: 32 }
                        }
                        aria-hidden="true"
                      />
                    )}
                    <span className="industries-mapping__filter-label">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div data-ind-reveal className="ind-bridge ind-reveal">
            <div className="ind-bridge__node ind-bridge__node--source">
              <span className="ind-bridge__eyebrow">Selected Practice</span>
              <strong className="ind-bridge__title">
                {activeFilterOption?.label ?? "All Capabilities"}
              </strong>
            </div>

            <div className="ind-bridge__wires" aria-hidden="true">
              <svg
                className="ind-bridge__svg"
                viewBox="0 0 360 72"
                preserveAspectRatio="none"
                focusable="false"
              >
                <path
                  className="ind-bridge__path-base"
                  d="M 0 36 C 120 36, 240 12, 360 12"
                  pathLength="1"
                />
                <path
                  className="ind-bridge__path-pulse"
                  d="M 0 36 C 120 36, 240 12, 360 12"
                  pathLength="1"
                />
                <path
                  className="ind-bridge__path-base"
                  d="M 0 36 L 360 36"
                  pathLength="1"
                />
                <path
                  className="ind-bridge__path-pulse ind-bridge__path-pulse--mid"
                  d="M 0 36 L 360 36"
                  pathLength="1"
                />
                <path
                  className="ind-bridge__path-base"
                  d="M 0 36 C 120 36, 240 60, 360 60"
                  pathLength="1"
                />
                <path
                  className="ind-bridge__path-pulse ind-bridge__path-pulse--low"
                  d="M 0 36 C 120 36, 240 60, 360 60"
                  pathLength="1"
                />
              </svg>
            </div>

            <div className="ind-bridge__node ind-bridge__node--target">
              <span className="ind-bridge__eyebrow">Aligned Sectors</span>
              <strong className="ind-bridge__title">
                {filteredIndustries.length}{" "}
                {filteredIndustries.length === 1 ? "Industry" : "Industries"}
              </strong>
            </div>
          </div>

          <div
            ref={mappingGridRef}
            className="industries-mapping__grid"
            aria-live="polite"
          >
            {filteredIndustries.length > 0 ? (
              filteredIndustries.map((industry) => {
                const Icon = industry.icon;
                const mappedServices = getServicesForIndustry(industry.id);

                return (
                  <Card
                    key={industry.id}
                    padding="md"
                    className="industries-mapping__card ind-spotlight-card"
                    style={{ "--industry-accent": industry.accent }}
                  >
                    <div className="industries-mapping__card-head">
                      <span
                        className="industries-mapping__icon"
                        aria-hidden="true"
                      >
                        <Icon size={18} strokeWidth={1.9} />
                      </span>

                      <div className="industries-mapping__title-wrap">
                        <h3 className="industries-mapping__card-title">
                          <Link
                            to={`/industries/${industry.id}`}
                            className="industries-mapping__card-link"
                          >
                            {industry.name}
                          </Link>
                        </h3>
                        <p className="industries-mapping__card-count">
                          {mappedServices.length} core practices aligned
                        </p>
                      </div>
                    </div>

                    <ul
                      className="industries-mapping__services"
                      aria-label={`Recommended services for ${industry.name}`}
                    >
                      {mappedServices.map((service) => {
                        const ServiceIcon = service.icon;
                        const isHighlighted =
                          service.id === selectedServiceId;
                        const safeTarget = isSafeRouteOrUrl(service.to)
                          ? service.to
                          : "/services";

                        return (
                          <li key={service.id}>
                            <Link
                              to={safeTarget}
                              className={`industries-mapping__service-chip ${
                                isHighlighted ? "is-highlighted" : ""
                              }`.trim()}
                            >
                              <ServiceIcon
                                size={14}
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                              <span>{service.name}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </Card>
                );
              })
            ) : (
              <div className="industries-mapping__empty" role="status">
                <p>No industries match this capability filter.</p>
              </div>
            )}
          </div>
        </Container>
      </section>

      <div className="ind-divider" aria-hidden="true" />

      {/* ==================== 5. CLOSING CTA ==================== */}
      <div className="ind-below-fold">
        <CTA />
      </div>
    </div>
  );
};

export default IndustriesBelowFold;
