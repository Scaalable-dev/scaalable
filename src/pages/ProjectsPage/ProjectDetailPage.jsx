import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { m, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";

import "./Projects.css";

import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Container from "../../components/ui/Container";
import SectionHeading from "../../components/ui/SectionHeading";
import CTA from "../../components/sections/CTA";
import NotFound from "../NotFound";

import { applyPageSeo } from "../../lib/pageMeta";
import ProjectsErrorBoundary from "./ProjectsErrorBoundary";
import { sanitizeHttpsUrl } from "./projectUrlUtils";
import {
  PROJECTS_PATH,
  getProjectBySlug,
  projectDetailSeo,
} from "./projectsData";

const EASE = [0.16, 1, 0.3, 1];

const ProjectDetailContent = () => {
  const { slug } = useParams();
  const heroRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const project = getProjectBySlug(slug);
  const safeLiveUrl = sanitizeHttpsUrl(project?.liveUrl);

  useEffect(() => {
    if (project) {
      applyPageSeo(projectDetailSeo(slug));
    }
  }, [project, slug]);

  if (!project) {
    return <NotFound />;
  }

  return (
    <>
      <section
        className="project-detail-hero hero-wash hero-wash--tint"
        ref={heroRef}
        aria-labelledby="project-detail-title"
      >
        <div className="projects-hero__ambient" aria-hidden="true">
          <span className="projects-hero__orb projects-hero__orb--blue" />
          <span className="projects-hero__orb projects-hero__orb--purple" />
        </div>
        <span className="projects-hero__grain" aria-hidden="true" />

        <Container>
          <Link to={PROJECTS_PATH} className="project-detail__back">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Projects</span>
          </Link>

          <div className="project-detail-hero__grid">
            <m.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              <div className="project-detail-hero__badges">
                <Badge size="sm">{project.category}</Badge>
                <Badge variant="secondary" size="sm" icon={false}>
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

              <div className="project-detail-hero__actions">
                <Button
                  as={Link}
                  to="/contact#contact-form"
                  size="lg"
                  className="projects-btn-primary"
                  endIcon={<ArrowRight size={18} aria-hidden="true" />}
                >
                  Build Something Similar
                </Button>

                {safeLiveUrl && (
                  <Button
                    href={safeLiveUrl}
                    variant="outline"
                    size="lg"
                    target="_blank"
                    rel="noopener noreferrer"
                    endIcon={<ExternalLink size={16} aria-hidden="true" />}
                  >
                    Visit Live Demo
                  </Button>
                )}
              </div>
            </m.div>

            <m.div
              className="project-detail-hero__media prj-spotlight-card"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            >
              <img
                src={project.image}
                alt={project.imageAlt}
                width="480"
                height="330"
                className="project-detail-hero__image"
              />
            </m.div>
          </div>
        </Container>
      </section>

      <section
        className="section-wash section-wash--out"
        aria-label="Project challenge and solution"
      >
        <Container>
          <div className="project-detail__grid">
            <m.div
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <Card
                padding="lg"
                className="project-detail__card prj-spotlight-card"
              >
                <h2 className="project-detail__card-title">The Problem</h2>
                <p className="project-detail__card-text">{project.problem}</p>
              </Card>
            </m.div>

            <m.div
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE }}
            >
              <Card
                padding="lg"
                className="project-detail__card prj-spotlight-card"
              >
                <h2 className="project-detail__card-title">Our Solution</h2>
                <p className="project-detail__card-text">{project.solution}</p>
              </Card>
            </m.div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="project-results-heading">
        <Container>
          <SectionHeading
            badge="Impact & Stack"
            title="Measurable results"
            description="Key outcomes and core technologies powering this case study."
          />

          <div
            className="project-detail__results"
            id="project-results-heading"
          >
            {project.outcomes.map((outcome, index) => (
              <m.div
                key={outcome.label}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: index * 0.06, ease: EASE }}
              >
                <div className="project-detail__result prj-spotlight-card">
                  <span className="project-detail__result-value">
                    {outcome.value}
                  </span>
                  <span className="project-detail__result-label">
                    {outcome.label}
                  </span>
                </div>
              </m.div>
            ))}
          </div>

          <div className="project-detail__stack-box prj-spotlight-card">
            <h3 className="project-detail__stack-title">Technology Stack</h3>
            <ul className="project-detail__stack-list">
              {project.stack.map((tech) => (
                <li key={tech}>
                  <Badge size="md" icon={false}>
                    {tech}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <CTA />
    </>
  );
};

const ProjectDetailPage = () => (
  <ProjectsErrorBoundary>
    <ProjectDetailContent />
  </ProjectsErrorBoundary>
);

export default ProjectDetailPage;
