import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { m, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Container from "../../components/ui/Container";
import CountUp from "../../components/ui/CountUp";
import SectionHeading from "../../components/ui/SectionHeading";
import CTA from "../../components/sections/CTA";

import {
  attachDelegatedSpotlight,
  isSafeExternalHttpsUrl,
  projectCategories,
  projectMetrics,
  projects,
  projectsMetricsIntro,
  projectsShowcaseIntro,
  scheduleAfterPaint,
} from "./projectsData";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

const ProjectPreview = ({ preview, label, stack = [], outcomes = [] }) => {
  const leadOutcome = outcomes[0];

  return (
    <div
      className="projects-card__media projects-card__preview"
      style={{
        "--preview-start": preview?.bgStart ?? "#eff4fc",
        "--preview-end": preview?.bgEnd ?? "#e4eeff",
        "--preview-accent": preview?.accent ?? "#0082f9",
      }}
      role="img"
      aria-label={label}
    >
      <div className="projects-card__preview-frame" aria-hidden="true">
        <div className="projects-card__preview-top">
          <span className="projects-card__preview-dots">
            <span />
            <span />
            <span />
          </span>
          <span className="projects-card__preview-badge">
            {preview?.badge ?? "CASE STUDY"}
          </span>
        </div>

        <div className="projects-card__preview-body">
          <div className="projects-card__preview-kpi">
            <span className="projects-card__preview-kpi-val">
              {leadOutcome?.value ?? "99%"}
            </span>
            <span className="projects-card__preview-kpi-lbl">
              {leadOutcome?.label ?? "Production Ready"}
            </span>
          </div>
          <div className="projects-card__preview-bars">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>

      {stack.length > 0 && (
        <div className="projects-card__overlay" aria-hidden="true">
          <div className="projects-card__overlay-tags">
            {stack.slice(0, 3).map((tech) => (
              <Badge key={tech} variant="secondary" size="sm" icon={false}>
                {tech}
              </Badge>
            ))}
          </div>
          <span className="projects-card__overlay-cta">
            View Case Study <ArrowRight size={14} strokeWidth={2.2} />
          </span>
        </div>
      )}
    </div>
  );
};

const ProjectsBelowFold = () => {
  const rootRef = useRef(null);
  const projectsGridRef = useRef(null);
  const metricsGridRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const safeProjects = useMemo(
    () => (Array.isArray(projects) ? projects : []),
    [],
  );

  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const cleanups = [];

    const cancelIdle = scheduleAfterPaint(() => {
      const finePointer =
        typeof window.matchMedia === "function" &&
        window.matchMedia(FINE_POINTER_QUERY).matches;
      if (!finePointer || reduceMotion) return;

      [projectsGridRef.current, metricsGridRef.current]
        .filter(Boolean)
        .forEach((grid) => {
          cleanups.push(attachDelegatedSpotlight(grid, ".prj-spotlight-card"));
        });
    });

    const container = rootRef.current;
    if (!container) {
      return () => {
        cancelIdle();
        cleanups.forEach((fn) => fn());
      };
    }

    const revealNodes = container.querySelectorAll("[data-prj-reveal]");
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

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return safeProjects;
    return safeProjects.filter(
      (project) => project.category === activeCategory,
    );
  }, [safeProjects, activeCategory]);

  return (
    <div ref={rootRef}>
      {/* ==================== 2. FILTER & PROJECT GRID ==================== */}
      <section
        className="projects-showcase section-wash section-wash--out prj-below-fold"
        id="projects-showcase"
        aria-labelledby="projects-showcase-heading"
      >
        <Container>
          <div
            data-prj-reveal
            className="prj-reveal"
            id="projects-showcase-heading"
          >
            <SectionHeading
              badge={projectsShowcaseIntro.badge}
              title={projectsShowcaseIntro.title}
              description={projectsShowcaseIntro.description}
              align="center"
              className="projects-showcase__heading"
            />
          </div>

          <div data-prj-reveal className="prj-reveal">
            <div
              className="projects-filters"
              role="tablist"
              aria-label="Filter projects by category"
            >
              {projectCategories.map((category) => {
                const isActive = category === activeCategory;

                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`projects-filters__tab ${
                      isActive ? "is-active" : ""
                    }`.trim()}
                    onClick={() => setActiveCategory(category)}
                  >
                    {isActive && (
                      <m.span
                        layoutId="prj-filter-pill"
                        className="projects-filters__tab-pill"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 360, damping: 32 }
                        }
                        aria-hidden="true"
                      />
                    )}
                    <span className="projects-filters__tab-label">
                      {category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            ref={projectsGridRef}
            className="projects-grid"
            aria-live="polite"
          >
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project, index) => {
                const hasValidLiveUrl = isSafeExternalHttpsUrl(project.liveUrl);

                return (
                  <div
                    key={project.slug}
                    className="projects-grid__item"
                    style={{ "--reveal-delay": `${Math.min(index, 5) * 40}ms` }}
                  >
                    <Card
                      hover
                      padding="md"
                      className="projects-card prj-spotlight-card"
                    >
                      <ProjectPreview
                        preview={project.image}
                        label={project.imageAlt}
                        stack={project.stack}
                        outcomes={project.outcomes}
                      />

                      <div className="projects-card__meta-row">
                        <Badge variant="primary" size="sm" icon={false}>
                          {project.category}
                        </Badge>

                        <span className="projects-card__industry">
                          {project.industry}
                        </span>
                      </div>

                      <h3 className="projects-card__title">
                        <Link
                          to={`/projects/${project.slug}`}
                          className="projects-card__title-link"
                        >
                          {project.title}
                        </Link>
                      </h3>

                      <p className="projects-card__summary">
                        {project.summary}
                      </p>

                      <ul
                        className="projects-card__stack"
                        aria-label={`Technology stack for ${project.title}`}
                      >
                        {project.stack.map((tech) => (
                          <li key={tech}>
                            <Badge variant="outline" size="sm" icon={false}>
                              {tech}
                            </Badge>
                          </li>
                        ))}
                      </ul>

                      <dl className="projects-card__outcomes">
                        {project.outcomes.slice(0, 2).map((outcome) => (
                          <div
                            key={outcome.label}
                            className="projects-card__outcome"
                          >
                            <dt className="projects-card__outcome-label">
                              {outcome.label}
                            </dt>
                            <dd className="projects-card__outcome-value">
                              {outcome.value}
                            </dd>
                          </div>
                        ))}
                      </dl>

                      <div className="projects-card__actions">
                        <div className="prj-btn-wrap prj-btn-wrap--grow">
                          <Button
                            as={Link}
                            to={`/projects/${project.slug}`}
                            variant="primary"
                            size="sm"
                            fullWidth
                            className="prj-btn-shimmer"
                            endIcon={
                              <ArrowRight
                                size={15}
                                strokeWidth={2.2}
                                aria-hidden="true"
                              />
                            }
                          >
                            Case Study
                          </Button>
                        </div>

                        {hasValidLiveUrl && (
                          <div className="prj-btn-wrap prj-btn-wrap--grow">
                            <Button
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              variant="outline"
                              size="sm"
                              fullWidth
                              endIcon={
                                <ArrowUpRight
                                  size={15}
                                  strokeWidth={2.2}
                                  aria-hidden="true"
                                />
                              }
                            >
                              Preview
                            </Button>
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>
                );
              })
            ) : (
              <div className="projects-grid__empty" role="status">
                <p>No projects match this category right now.</p>
              </div>
            )}
          </div>
        </Container>
      </section>

      <div className="prj-divider" aria-hidden="true" />

      {/* ==================== 3. OUTCOMES & METRICS BAND ==================== */}
      <section
        className="projects-metrics section-wash prj-below-fold"
        id="project-outcomes"
        aria-labelledby="projects-metrics-heading"
      >
        <Container>
          <div
            data-prj-reveal
            className="prj-reveal"
            id="projects-metrics-heading"
          >
            <SectionHeading
              badge={projectsMetricsIntro.badge}
              title={projectsMetricsIntro.title}
              description={projectsMetricsIntro.description}
              align="center"
              className="projects-metrics__heading"
            />
          </div>

          <ul ref={metricsGridRef} className="projects-metrics__grid">
            {projectMetrics.map((metric, index) => (
              <li
                key={metric.id}
                data-prj-reveal
                className="projects-metrics__item prj-reveal"
                style={{ "--reveal-delay": `${index * 60}ms` }}
              >
                <Card
                  hover
                  padding="lg"
                  className="projects-metrics__card prj-spotlight-card"
                >
                  <p className="projects-metrics__label">{metric.label}</p>
                  <p className="projects-metrics__value">
                    <CountUp
                      value={metric.value}
                      decimals={metric.decimals}
                      suffix={metric.suffix}
                    />
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <div className="prj-divider" aria-hidden="true" />

      {/* ==================== 4. CLOSING CTA ==================== */}
      <div className="prj-below-fold">
        <CTA />
      </div>
    </div>
  );
};

export default ProjectsBelowFold;
