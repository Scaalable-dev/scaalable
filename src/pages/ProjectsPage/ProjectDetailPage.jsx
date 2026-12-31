import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { m } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Lightbulb,
  Target,
} from "lucide-react";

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
  isSafeExternalHttpsUrl,
  projectDetailSeo,
  resolveProjectBySlug,
  scheduleAfterPaint,
  subscribeSharedScroll,
} from "./projectsData";
import { ProjectsErrorBoundary } from "./ProjectsErrorBoundary";

import "./Projects.css";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const ProjectDetailPageContent = () => {
  const { slug } = useParams();
  const cinemaRef = useRef(null);
  const heroVisualRef = useRef(null);
  const storyGridRef = useRef(null);
  const resultsGridRef = useRef(null);
  const rootRef = useRef(null);

  const project = resolveProjectBySlug(slug);

  useEffect(() => {
    if (project) {
      applyPageSeo(projectDetailSeo(project));
    }
  }, [project]);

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
        [heroVisualRef.current, storyGridRef.current, resultsGridRef.current]
          .filter(Boolean)
          .forEach((grid) => {
            cleanups.push(
              attachDelegatedSpotlight(grid, ".prj-spotlight-card"),
            );
          });
      }

      if (!reduceMotion && cinemaRef.current) {
        unsubscribeScroll = subscribeSharedScroll((y) => {
          if (cinemaRef.current) {
            const shift = Math.min(y * 0.12, 44);
            cinemaRef.current.style.setProperty(
              "--prj-hero-y",
              `${shift.toFixed(1)}px`,
            );
          }
        });
      }
    });

    const container = rootRef.current;
    let observer;
    if (container) {
      const revealNodes = container.querySelectorAll("[data-prj-reveal]");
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
  }, [project]);

  if (!project) {
    return <NotFound />;
  }

  const hasValidLiveUrl = isSafeExternalHttpsUrl(project.liveUrl);

  return (
    <div ref={rootRef} className="projects-page project-detail">
      {/* ==================== 1. DETAIL HERO ==================== */}
      <section
        className="project-detail-hero hero-wash hero-wash--tint"
        aria-labelledby="project-detail-title"
      >
        <m.div ref={cinemaRef} className="prj-cinema" aria-hidden="true">
          <span className="prj-orb prj-orb--blue" />
          <span className="prj-orb prj-orb--purple" />
          <span className="prj-beam" />
          <span className="prj-grain" />
        </m.div>

        <Container>
          <div className="project-detail-hero__grid">
            <div className="project-detail-hero__copy">
              <Link to="/projects" className="project-detail-hero__back">
                <ArrowLeft size={16} strokeWidth={2.1} aria-hidden="true" />
                <span>All Projects</span>
              </Link>

              <div className="project-detail-hero__badges">
                <Badge variant="primary" size="sm">
                  {project.category}
                </Badge>
                <Badge variant="outline" size="sm" icon={false}>
                  {project.industry}
                </Badge>
              </div>

              <h1
                className="project-detail-hero__title"
                id="project-detail-title"
              >
                {project.title}
              </h1>

              <p className="project-detail-hero__summary">{project.summary}</p>

              <div className="project-detail-hero__meta">
                <span>
                  <strong>Client:</strong> {project.client}
                </span>
                <span>
                  <strong>Timeline:</strong> {project.timeline}
                </span>
              </div>

              <div className="project-detail-hero__actions">
                <div className="prj-btn-wrap">
                  <Button
                    as={Link}
                    to="/contact#contact-form"
                    size="lg"
                    className="prj-btn-shimmer"
                    endIcon={
                      <ArrowRight
                        size={18}
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                    }
                  >
                    Build Something Similar
                  </Button>
                </div>

                {hasValidLiveUrl && (
                  <div className="prj-btn-wrap">
                    <Button
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outline"
                      size="lg"
                      endIcon={
                        <ArrowUpRight
                          size={18}
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                      }
                    >
                      Visit Related Solution
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div
              ref={heroVisualRef}
              className="project-detail-hero__visual"
            >
              <Card
                padding="md"
                className="project-detail-hero__media-card prj-spotlight-card"
              >
                <div
                  className="projects-card__media projects-card__preview"
                  style={{
                    "--preview-start": project.image?.bgStart ?? "#eff4fc",
                    "--preview-end": project.image?.bgEnd ?? "#e4eeff",
                    "--preview-accent": project.image?.accent ?? "#0082f9",
                  }}
                  role="img"
                  aria-label={project.imageAlt}
                >
                  <div className="projects-card__preview-frame" aria-hidden="true">
                    <div className="projects-card__preview-top">
                      <span className="projects-card__preview-dots">
                        <span />
                        <span />
                        <span />
                      </span>
                      <span className="projects-card__preview-badge">
                        {project.image?.badge ?? project.category}
                      </span>
                    </div>
                    <div className="projects-card__preview-body">
                      <div className="projects-card__preview-kpi">
                        <span className="projects-card__preview-kpi-val">
                          {project.outcomes[0]?.value ?? "99%"}
                        </span>
                        <span className="projects-card__preview-kpi-lbl">
                          {project.outcomes[0]?.label ?? "Verified Outcome"}
                        </span>
                      </div>
                      <div className="projects-card__preview-bars">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </Container>
      </section>

      <div className="prj-divider" aria-hidden="true" />

      {/* ==================== 2. PROBLEM & SOLUTION ==================== */}
      <section
        className="project-detail-story section-wash section-wash--out prj-below-fold"
        aria-labelledby="project-story-heading"
      >
        <Container>
          <div
            data-prj-reveal
            className="prj-reveal"
            id="project-story-heading"
          >
            <SectionHeading
              badge="Architecture & Execution"
              title="From Bottleneck to Production"
              description="How we framed the core challenge and engineered a scalable solution."
              align="center"
              className="project-detail-story__heading"
            />
          </div>

          <div
            ref={storyGridRef}
            className="project-detail-story__grid"
          >
            <div
              data-prj-reveal
              className="project-detail-story__item prj-reveal"
              style={{ "--reveal-delay": "40ms" }}
            >
              <Card
                padding="lg"
                className="project-detail-story__card prj-spotlight-card"
              >
                <div className="project-detail-story__head">
                  <span
                    className="project-detail-story__icon"
                    aria-hidden="true"
                  >
                    <Target size={20} strokeWidth={1.9} />
                  </span>
                  <h3 className="project-detail-story__title">The Problem</h3>
                </div>
                <p className="project-detail-story__text">{project.problem}</p>
              </Card>
            </div>

            <div
              data-prj-reveal
              className="project-detail-story__item prj-reveal"
              style={{ "--reveal-delay": "110ms" }}
            >
              <Card
                padding="lg"
                className="project-detail-story__card prj-spotlight-card"
              >
                <div className="project-detail-story__head">
                  <span
                    className="project-detail-story__icon"
                    aria-hidden="true"
                  >
                    <Lightbulb size={20} strokeWidth={1.9} />
                  </span>
                  <h3 className="project-detail-story__title">The Solution</h3>
                </div>
                <p className="project-detail-story__text">{project.solution}</p>
              </Card>
            </div>
          </div>
        </Container>
      </section>

      <div className="prj-divider" aria-hidden="true" />

      {/* ==================== 3. TECH STACK & RESULTS ==================== */}
      <section
        className="project-detail-results section-wash prj-below-fold"
        aria-labelledby="project-results-title"
      >
        <Container>
          <div
            ref={resultsGridRef}
            className="project-detail-results__grid"
          >
            <div
              data-prj-reveal
              className="project-detail-results__item-wrap prj-reveal"
            >
              <Card
                padding="lg"
                className="project-detail-results__stack-card prj-spotlight-card"
              >
                <div className="project-detail-story__head">
                  <span
                    className="project-detail-story__icon"
                    aria-hidden="true"
                  >
                    <Layers size={20} strokeWidth={1.9} />
                  </span>
                  <h2
                    className="project-detail-results__heading"
                    id="project-results-title"
                  >
                    Tech Stack
                  </h2>
                </div>

                <p className="project-detail-results__subtext">
                  Core technologies selected for maintainability, speed, and
                  long-term team handoff.
                </p>

                <ul className="project-detail-results__stack-list">
                  {project.stack.map((tech) => (
                    <li key={tech}>
                      <Badge variant="primary" size="md" icon={false}>
                        {tech}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            <div
              data-prj-reveal
              className="project-detail-results__item-wrap prj-reveal"
              style={{ "--reveal-delay": "70ms" }}
            >
              <Card
                padding="lg"
                className="project-detail-results__outcomes-card prj-spotlight-card"
              >
                <h2 className="project-detail-results__heading">
                  Verified Results
                </h2>

                <dl className="project-detail-results__metrics">
                  {project.outcomes.map((outcome) => (
                    <div
                      key={outcome.label}
                      className="project-detail-results__metric"
                    >
                      <dt className="project-detail-results__metric-label">
                        {outcome.label}
                      </dt>
                      <dd className="project-detail-results__metric-value">
                        {outcome.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <ul className="project-detail-results__list">
                  {project.results.map((result) => (
                    <li key={result} className="project-detail-results__item">
                      <CheckCircle2
                        className="project-detail-results__check"
                        size={17}
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                      <span>{result}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>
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

const ProjectDetailPage = () => (
  <ProjectsErrorBoundary>
    <ProjectDetailPageContent />
  </ProjectsErrorBoundary>
);

export default ProjectDetailPage;
