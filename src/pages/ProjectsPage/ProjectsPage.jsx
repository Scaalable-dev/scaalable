import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { m } from "framer-motion";
import { ArrowRight } from "lucide-react";

import Button from "../../components/ui/Button";
import Container from "../../components/ui/Container";
import SectionHeading from "../../components/ui/SectionHeading";
import { applyPageSeo } from "../../lib/pageMeta";

import {
  projectsHero,
  projectsSeo,
  scheduleAfterPaint,
  subscribeSharedScroll,
} from "./projectsHeroData";
import ProjectsBelowFold from "./ProjectsBelowFold";
import { ProjectsErrorBoundary } from "./ProjectsErrorBoundary";

import "./Projects.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const ProjectsPageContent = () => {
  const cinemaRef = useRef(null);

  useEffect(() => {
    applyPageSeo(projectsSeo());
  }, []);

  useEffect(() => {
    let unsubscribeScroll = () => {};

    const cancelIdle = scheduleAfterPaint(() => {
      const reduceMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia(REDUCED_MOTION_QUERY).matches;

      if (!reduceMotion && cinemaRef.current) {
        unsubscribeScroll = subscribeSharedScroll((y) => {
          if (cinemaRef.current) {
            const shift = Math.min(y * 0.12, 48);
            cinemaRef.current.style.setProperty(
              "--prj-hero-y",
              `${shift.toFixed(1)}px`,
            );
          }
        });
      }
    });

    return () => {
      cancelIdle();
      unsubscribeScroll();
    };
  }, []);

  return (
    <div className="projects-page">
      {/* ==================== 1. HERO (IMMEDIATELY VISIBLE, ZERO OPACITY-0) ==================== */}
      <section
        className="projects-hero hero-wash hero-wash--tint"
        id="projects-hero"
        aria-labelledby="projects-hero-title"
      >
        <m.div ref={cinemaRef} className="prj-cinema" aria-hidden="true">
          <span className="prj-orb prj-orb--blue" />
          <span className="prj-orb prj-orb--purple" />
          <span className="prj-beam" />
          <span className="prj-grain" />
        </m.div>

        <Container>
          <div className="projects-hero__inner">
            <SectionHeading
              badge={projectsHero.badge}
              align="center"
              className="projects-hero__heading"
            />

            <h1 className="projects-hero__title" id="projects-hero-title">
              {projectsHero.title}{" "}
              <span className="projects-hero__title-gradient">
                {projectsHero.titleHighlight}
              </span>
            </h1>

            <p className="projects-hero__intro">{projectsHero.description}</p>

            <div className="projects-hero__actions">
              <div className="prj-btn-wrap">
                <Button
                  as={Link}
                  to={projectsHero.primaryCta.to}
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
                  {projectsHero.primaryCta.text}
                </Button>
              </div>

              <div className="prj-btn-wrap">
                <Button
                  href={projectsHero.secondaryCta.href}
                  variant="outline"
                  size="lg"
                >
                  {projectsHero.secondaryCta.text}
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <div className="prj-divider" aria-hidden="true" />

      {/* ==================== STATICALLY RENDERED BELOW-THE-FOLD SECTIONS ==================== */}
      <ProjectsBelowFold />
    </div>
  );
};

const ProjectsPage = () => (
  <ProjectsErrorBoundary>
    <ProjectsPageContent />
  </ProjectsErrorBoundary>
);

export default ProjectsPage;
