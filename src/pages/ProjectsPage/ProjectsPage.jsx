import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, ExternalLink } from "lucide-react";

import "./Projects.css";

import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Container from "../../components/ui/Container";
import CountUp from "../../components/ui/CountUp";
import SectionHeading from "../../components/ui/SectionHeading";
import TiltCard from "../../components/ui/TiltCard";
import CTA from "../../components/sections/CTA";

import { applyPageSeo } from "../../lib/pageMeta";
import ProjectsErrorBoundary from "./ProjectsErrorBoundary";
import { sanitizeHttpsUrl } from "./projectUrlUtils";
import {
  PROJECTS_PATH,
  projects,
  projectsHero,
  projectsOutcomesMetrics,
  projectsSeo,
} from "./projectsData";

const ALL_CATEGORY = "All";
const EASE = [0.16, 1, 0.3, 1];
const safeProjects = Array.isArray(projects) ? projects : [];

const ProjectsPageContent = () => {
  const heroRef = useRef(null);
  const spotlightFrameRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);

  useEffect(() => {
    applyPageSeo(projectsSeo());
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

  const categories = useMemo(() => {
    const unique = Array.from(new Set(safeProjects.map((p) => p.category)));
    return [ALL_CATEGORY, ...unique];
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === ALL_CATEGORY) return safeProjects;
    return safeProjects.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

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
        className="projects-hero hero-wash hero-wash--tint"
        id="projects-hero"
        ref={heroRef}
        aria-labelledby="projects-page-title"
      >
        <m.div
          className="projects-hero__ambient"
          style={reduceMotion ? undefined : { y: parallaxY }}
          aria-hidden="true"
        >
          <span className="projects-hero__orb projects-hero__orb--blue" />
          <span className="projects-hero__orb projects-hero__orb--purple" />
          <span className="projects-hero__orb projects-hero__orb--cyan" />
        </m.div>
        <span className="projects-hero__grain" aria-hidden="true" />

        <Container>
          <header className="projects-hero__header">
            <span className="projects-hero__beam" aria-hidden="true" />

            <m.div {...heroEnter(0)}>
              <SectionHeading
                badge={projectsHero.badge}
                className="projects-hero__heading"
                maxWidth="780px"
              />
            </m.div>

            <m.h1
              className="projects-hero__title"
              id="projects-page-title"
              {...heroEnter(0.08)}
            >
              {projectsHero.title}
            </m.h1>

            <m.p className="projects-hero__intro" {...heroEnter(0.16)}>
              {projectsHero.description}
            </m.p>

            <m.div className="projects-hero__actions" {...heroEnter(0.24)}>
              <Button
                as={Link}
                to={projectsHero.primaryCta.to}
                size="lg"
                className="projects-btn-primary"
                endIcon={<ArrowRight size={18} aria-hidden="true" />}
              >
                {projectsHero.primaryCta.text}
              </Button>

              <Button
                as={Link}
                to={projectsHero.secondaryCta.to}
                variant="outline"
                size="lg"
              >
                {projectsHero.secondaryCta.text}
              </Button>
            </m.div>
          </header>
        </Container>
      </section>

      <div className="projects-divider" aria-hidden="true" />

      {/* ------------------------ 2. Outcomes Metrics Band ------------------------ */}
      <section
        className="projects-metrics section-wash section-wash--out"
        aria-label="Project outcomes summary"
      >
        <Container>
          <dl className="projects-metrics__grid">
            {projectsOutcomesMetrics.map((metric, index) => (
              <m.div
                key={metric.id}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 24, filter: "blur(6px)" }
                }
                whileInView={
                  reduceMotion
                    ? undefined
                    : { opacity: 1, y: 0, filter: "blur(0px)" }
                }
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: index * 0.08, ease: EASE }}
              >
                <div
                  className="projects-metrics__card prj-spotlight-card"
                  onPointerMove={handleSpotlightMove}
                >
                  <dd className="projects-metrics__value">
                    <CountUp
                      value={metric.value}
                      decimals={metric.decimals ?? 0}
                      suffix={metric.suffix}
                    />
                  </dd>
                  <dt className="projects-metrics__label">{metric.label}</dt>
                </div>
              </m.div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ------------------------ 3. Filterable Projects Grid ------------------------ */}
      <section
        className="projects-catalog"
        aria-labelledby="projects-catalog-heading"
      >
        <Container>
          <SectionHeading
            badge="Case Studies"
            title="Filter by discipline"
            description="Browse sample builds across SaaS, e-commerce, AI automation, web development, and custom software."
          />

          <div
            className="projects-filters"
            role="tablist"
            aria-label="Filter projects by category"
            id="projects-catalog-heading"
          >
            {categories.map((category) => {
              const isActive = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`projects-filters__tab ${isActive ? "is-active" : ""}`.trim()}
                  onClick={() => setActiveCategory(category)}
                >
                  {isActive && (
                    <m.span
                      layoutId="projects-filter-indicator"
                      className="projects-filters__indicator"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                    />
                  )}
                  <span className="projects-filters__label">{category}</span>
                </button>
              );
            })}
          </div>

          {filteredProjects.length === 0 ? (
            <p className="projects-empty">
              No projects match the selected category yet.
            </p>
          ) : (
            <m.div
              className="projects-grid"
              role="tabpanel"
              layout={!reduceMotion}
            >
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project, index) => {
                  const safeLiveUrl = sanitizeHttpsUrl(project.liveUrl);

                  return (
                    <m.div
                      key={project.slug}
                      layout={!reduceMotion}
                      initial={
                        reduceMotion
                          ? false
                          : { opacity: 0, y: 20, scale: 0.98 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        reduceMotion
                          ? undefined
                          : { opacity: 0, scale: 0.96 }
                      }
                      transition={{
                        duration: 0.4,
                        delay: (index % 3) * 0.05,
                        ease: EASE,
                      }}
                      className="projects-grid__reveal"
                    >
                      <TiltCard
                        as="div"
                        className="projects-grid__tilt"
                        max={4}
                      >
                        <Card
                          padding="none"
                          hover
                          className="project-card prj-spotlight-card"
                          onPointerMove={handleSpotlightMove}
                        >
                          <div className="project-card__media">
                            <img
                              src={project.image}
                              alt={project.imageAlt}
                              width="400"
                              height="250"
                              className="project-card__image"
                              loading="lazy"
                            />
                            <div
                              className="project-card__overlay"
                              aria-hidden="true"
                            >
                              {project.stack.slice(0, 4).map((tech) => (
                                <Badge
                                  key={`${project.slug}-ov-${tech}`}
                                  size="sm"
                                  icon={false}
                                >
                                  {tech}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="project-card__body">
                            <div className="project-card__meta">
                              <Badge size="sm" icon={false}>
                                {project.category}
                              </Badge>
                              <span className="project-card__industry">
                                {project.industry}
                              </span>
                            </div>

                            <h3 className="project-card__title">
                              {project.title}
                            </h3>
                            <p className="project-card__summary">
                              {project.summary}
                            </p>

                            <div
                              className="project-card__outcomes"
                              aria-label={`${project.title} key outcomes`}
                            >
                              {project.outcomes.map((outcome) => (
                                <div
                                  key={`${project.slug}-${outcome.label}`}
                                  className="project-card__outcome"
                                >
                                  <span className="project-card__outcome-value">
                                    {outcome.value}
                                  </span>
                                  <span className="project-card__outcome-label">
                                    {outcome.label}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <ul
                              className="project-card__stack"
                              aria-label="Technology stack"
                            >
                              {project.stack.map((tech) => (
                                <li key={`${project.slug}-${tech}`}>
                                  <Badge
                                    variant="secondary"
                                    size="sm"
                                    icon={false}
                                  >
                                    {tech}
                                  </Badge>
                                </li>
                              ))}
                            </ul>

                            <div className="project-card__actions">
                              <Button
                                as={Link}
                                to={`${PROJECTS_PATH}/${project.slug}`}
                                size="sm"
                                className="projects-btn-primary"
                                endIcon={
                                  <ArrowRight size={15} aria-hidden="true" />
                                }
                              >
                                View Case Study
                              </Button>

                              {safeLiveUrl && (
                                <Button
                                  href={safeLiveUrl}
                                  variant="outline"
                                  size="sm"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  endIcon={
                                    <ExternalLink
                                      size={14}
                                      aria-hidden="true"
                                    />
                                  }
                                >
                                  Live Demo
                                </Button>
                              )}
                            </div>
                          </div>
                        </Card>
                      </TiltCard>
                    </m.div>
                  );
                })}
              </AnimatePresence>
            </m.div>
          )}
        </Container>
      </section>

      {/* ------------------------ 4. Closing CTA ------------------------ */}
      <CTA />
    </>
  );
};

const ProjectsPage = () => (
  <ProjectsErrorBoundary>
    <ProjectsPageContent />
  </ProjectsErrorBoundary>
);

export default ProjectsPage;
