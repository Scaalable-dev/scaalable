import { useEffect, useState, useSyncExternalStore } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Globe,
  Info,
  MapPin,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";

import Container from "../../components/ui/Container";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import JobCard from "../../components/careers/JobCard";
import ApplicationForm from "../../components/careers/ApplicationForm";
import { jobDetailSeo } from "../../data/jobs";
import { applyPageSeo } from "../../lib/pageMeta";
import { getPublicJobById, getPublicJobs } from "../../services/jobsService";
import { formatDate } from "../../utils/formatters";
import "./JobDetailPage.css";

const emptySubscribe = () => () => {};

const pickRelatedJobs = (allJobs, currentJob, limit = 2) => {
  if (!currentJob || !Array.isArray(allJobs)) return [];
  const others = allJobs.filter(
    (item) => item.routeId !== currentJob.routeId && item.isPublished,
  );
  const sameDept = others.filter(
    (item) =>
      item.department === currentJob.department ||
      item.category === currentJob.category,
  );
  if (sameDept.length >= limit) {
    return sameDept.slice(0, limit);
  }
  const rest = others.filter(
    (item) =>
      item.department !== currentJob.department &&
      item.category !== currentJob.category,
  );
  return [...sameDept, ...rest].slice(0, limit);
};

const JobDetailPage = () => {
  const { slug: jobId } = useParams();
  const location = useLocation();
  const [reloadKey, setReloadKey] = useState(0);

  const requestKey = `${jobId || ""}:${reloadKey}`;

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const [detailState, setDetailState] = useState({
    key: null,
    job: null,
    relatedJobs: [],
    notFound: false,
    error: "",
  });

  useEffect(() => {
    if (!isHydrated || !jobId) return undefined;

    const controller = new AbortController();

    getPublicJobById(jobId, controller.signal)
      .then((fetchedJob) => {
        if (controller.signal.aborted) return;

        setDetailState({
          key: requestKey,
          job: fetchedJob,
          relatedJobs: [],
          notFound: false,
          error: "",
        });

        // Fetch related published roles in the background without blocking main content
        getPublicJobs({}, controller.signal)
          .then((result) => {
            if (controller.signal.aborted) return;
            setDetailState((prev) =>
              prev.key === requestKey
                ? {
                    ...prev,
                    relatedJobs: pickRelatedJobs(result.jobs, fetchedJob, 2),
                  }
                : prev,
            );
          })
          .catch(() => {
            // Silently ignore related-jobs failure when primary job loaded
          });
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;

        if (err?.status === 404 || err?.code === "NOT_FOUND") {
          setDetailState({
            key: requestKey,
            job: null,
            relatedJobs: [],
            notFound: true,
            error: "",
          });
        } else {
          setDetailState({
            key: requestKey,
            job: null,
            relatedJobs: [],
            notFound: false,
            error:
              err?.message ||
              "We could not load this job opening right now. Please try again.",
          });
        }
      });

    return () => controller.abort();
  }, [isHydrated, jobId, requestKey]);

  const isLoading = isHydrated && Boolean(jobId) && detailState.key !== requestKey;
  const { job, relatedJobs, notFound, error } = detailState;

  useEffect(() => {
    if (!isLoading) {
      applyPageSeo(jobDetailSeo(job));
    }
  }, [job, isLoading]);

  useEffect(() => {
    if (isLoading || !job) return undefined;
    if (location.hash === "#apply") {
      const timer = setTimeout(() => {
        document.getElementById("apply")?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    return undefined;
  }, [isLoading, job, location.hash, jobId]);

  const scrollToApply = () => {
    document.getElementById("apply")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleRetry = () => {
    setReloadKey((prev) => prev + 1);
  };

  if (isLoading) {
    return (
      <section
        className="job-detail-loading"
        aria-busy="true"
        aria-label="Loading job details"
      >
        <div className="job-detail__banner hero-wash hero-wash--tint">
          <Container>
            <div className="job-detail-skeleton__bar job-detail-skeleton__bar--sm" />
            <div className="job-detail-skeleton__bar job-detail-skeleton__bar--title" />
            <div className="job-detail-skeleton__bar job-detail-skeleton__bar--md" />
          </Container>
        </div>
        <Container>
          <div className="job-detail__grid">
            <div className="job-detail-skeleton__body">
              <div className="job-detail-skeleton__box" />
              <div className="job-detail-skeleton__bar" />
              <div className="job-detail-skeleton__bar job-detail-skeleton__bar--md" />
              <div className="job-detail-skeleton__bar" />
            </div>
            <div className="job-detail-skeleton__sidebar" />
          </div>
        </Container>
      </section>
    );
  }

  if (error) {
    return (
      <section className="job-not-found" aria-labelledby="job-error-title">
        <Container>
          <div className="job-not-found__card">
            <Badge variant="secondary">Careers</Badge>
            <div className="job-not-found__icon job-not-found__icon--error">
              <AlertCircle size={32} />
            </div>
            <h1 id="job-error-title" className="job-not-found__title">
              Unable to Load Role
            </h1>
            <p className="job-not-found__desc">{error}</p>
            <div className="job-not-found__actions">
              <Button
                variant="primary"
                size="lg"
                startIcon={<RefreshCw size={18} />}
                onClick={handleRetry}
              >
                Try Again
              </Button>
              <Button
                as={Link}
                to="/careers#openings"
                variant="outline"
                size="lg"
                startIcon={<ArrowLeft size={18} />}
              >
                Back to All Openings
              </Button>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  if (notFound || !job) {
    return (
      <section className="job-not-found" aria-labelledby="job-not-found-title">
        <Container>
          <div className="job-not-found__card">
            <Badge variant="secondary">Careers</Badge>
            <h1 id="job-not-found-title" className="job-not-found__title">
              Role Not Found
            </h1>
            <p className="job-not-found__desc">
              We couldn&rsquo;t find an opening matching &ldquo;{jobId}&rdquo;.
              It may have been closed or the link may be outdated.
            </p>
            <Button
              as={Link}
              to="/careers#openings"
              variant="primary"
              size="lg"
              startIcon={<ArrowLeft size={18} />}
            >
              Back to All Openings
            </Button>
          </div>
        </Container>
      </section>
    );
  }

  const displayLocation = job.location || job.workMode || "Flexible";
  const isRemote = `${job.location || ""} ${job.workMode || ""}`
    .toLowerCase()
    .includes("remote");
  const employmentType = job.employmentType || "Role";
  const publishedDate = formatDate(job.publishedAt, null);
  const deadlineDate = formatDate(job.applicationDeadline, null);

  const factCards = [
    {
      label: "Location",
      value: displayLocation,
      sub: job.workMode || (isRemote ? "Remote collaboration" : "Work location"),
    },
    {
      label: "Employment Type",
      value: employmentType,
      sub: "Engagement format",
    },
    {
      label: "Department",
      value: job.department || job.category,
      sub: "Team / discipline",
    },
    ...(job.experience
      ? [
          {
            label: "Experience",
            value: job.experience,
            sub: "Recommended level",
          },
        ]
      : []),
  ];

  return (
    <article className="job-detail" aria-labelledby="job-title">
      {/* ================= 1. Top Bar / Breadcrumb ================= */}
      <div className="job-detail__banner hero-wash hero-wash--tint">
        <Container>
          <nav className="job-detail__breadcrumbs" aria-label="Breadcrumb">
            <Link to="/" className="job-detail__breadcrumb-link">
              Home
            </Link>
            <ChevronRight
              size={14}
              className="job-detail__breadcrumb-sep"
              aria-hidden="true"
            />
            <Link to="/careers" className="job-detail__breadcrumb-link">
              Careers
            </Link>
            <ChevronRight
              size={14}
              className="job-detail__breadcrumb-sep"
              aria-hidden="true"
            />
            <span className="job-detail__breadcrumb-current" aria-current="page">
              {job.title}
            </span>
          </nav>

          <div className="job-detail__header-content">
            <div className="job-detail__meta-chips">
              <span className="job-detail__category-chip">
                {job.department || job.category}
              </span>
              {job.employmentType && (
                <span className="job-detail__badge job-detail__badge--type">
                  <Briefcase size={13} strokeWidth={2.4} aria-hidden="true" />
                  <span>{job.employmentType}</span>
                </span>
              )}
              {displayLocation && (
                <span className="job-detail__badge job-detail__badge--remote">
                  {isRemote ? (
                    <Globe size={13} strokeWidth={2.4} aria-hidden="true" />
                  ) : (
                    <MapPin size={13} strokeWidth={2.4} aria-hidden="true" />
                  )}
                  <span>{displayLocation}</span>
                </span>
              )}
            </div>

            <h1 id="job-title" className="job-detail__title">
              {job.title}
            </h1>

            {job.shortDescription && (
              <p className="job-detail__summary">{job.shortDescription}</p>
            )}

            {(publishedDate || deadlineDate) && (
              <div className="job-detail__date-strip">
                {publishedDate && (
                  <span className="job-detail__date-item">
                    <Calendar size={14} aria-hidden="true" />
                    <span>Posted {publishedDate}</span>
                  </span>
                )}
                {deadlineDate && (
                  <span className="job-detail__date-item job-detail__date-item--deadline">
                    <Clock size={14} aria-hidden="true" />
                    <span>Apply by {deadlineDate}</span>
                  </span>
                )}
              </div>
            )}

            <div className="job-detail__header-cta">
              <Button
                variant="primary"
                size="lg"
                onClick={scrollToApply}
                endIcon={<Send size={18} strokeWidth={2.2} />}
              >
                Apply Now
              </Button>

              <Button
                as={Link}
                to="/careers#openings"
                variant="outline"
                size="lg"
                startIcon={<ArrowLeft size={18} />}
              >
                Back to All Openings
              </Button>
            </div>
          </div>
        </Container>
      </div>

      {/* ================= 2. Main Content Grid ================= */}
      <Container>
        <div className="job-detail__grid">
          {/* Main JD Content */}
          <div className="job-detail__content">
            <div className="job-detail__disclosure-box">
              <div className="job-detail__disclosure-header">
                <Info
                  size={18}
                  strokeWidth={2.4}
                  className="job-detail__disclosure-icon"
                />
                <h2 className="job-detail__disclosure-title">
                  Role Overview &amp; Key Details
                </h2>
              </div>
              <div
                className={`job-detail__facts-grid ${
                  factCards.length === 3 ? "job-detail__facts-grid--three" : ""
                }`}
              >
                {factCards.map((fact) => (
                  <div key={fact.label} className="job-detail__fact-card">
                    <span className="job-detail__fact-label">{fact.label}</span>
                    <strong className="job-detail__fact-value">
                      {fact.value}
                    </strong>
                    <span className="job-detail__fact-sub">{fact.sub}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Full Job Description */}
            {job.description && (
              <section
                className="job-detail__section"
                aria-labelledby="section-overview"
              >
                <h2 id="section-overview" className="job-detail__section-title">
                  Job Description
                </h2>
                <p className="job-detail__section-text">{job.description}</p>
              </section>
            )}

            {/* Responsibilities */}
            {job.responsibilities?.length > 0 && (
              <section
                className="job-detail__section"
                aria-labelledby="section-responsibilities"
              >
                <h2
                  id="section-responsibilities"
                  className="job-detail__section-title"
                >
                  Key Responsibilities
                </h2>
                <ul className="job-detail__list">
                  {job.responsibilities.map((item, index) => (
                    <li key={index} className="job-detail__list-item">
                      <CheckCircle2
                        size={18}
                        className="job-detail__list-icon"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Requirements */}
            {job.requirements?.length > 0 && (
              <section
                className="job-detail__section"
                aria-labelledby="section-requirements"
              >
                <h2
                  id="section-requirements"
                  className="job-detail__section-title"
                >
                  Requirements &amp; Qualifications
                </h2>
                <ul className="job-detail__list">
                  {job.requirements.map((item, index) => (
                    <li key={index} className="job-detail__list-item">
                      <CheckCircle2
                        size={18}
                        className="job-detail__list-icon"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Nice to Have */}
            {job.niceToHave?.length > 0 && (
              <section
                className="job-detail__section"
                aria-labelledby="section-nice-to-have"
              >
                <h2
                  id="section-nice-to-have"
                  className="job-detail__section-title"
                >
                  Nice to Have
                </h2>
                <ul className="job-detail__list">
                  {job.niceToHave.map((item, index) => (
                    <li
                      key={index}
                      className="job-detail__list-item job-detail__list-item--plus"
                    >
                      <Sparkles
                        size={16}
                        className="job-detail__list-icon job-detail__list-icon--purple"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Skills & Technologies Tags */}
            {job.skills?.length > 0 && (
              <section
                className="job-detail__section"
                aria-labelledby="section-skills"
              >
                <h2 id="section-skills" className="job-detail__section-title">
                  Required Skills &amp; Tools
                </h2>
                <div className="job-detail__tags">
                  {job.skills.map((skill) => (
                    <span key={skill} className="job-detail__tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Application Section Anchor */}
            <section
              className="job-detail__apply-section"
              id="apply"
              aria-labelledby="apply-heading"
            >
              <div className="job-detail__apply-header">
                <Badge variant="primary">Application</Badge>
                <h2 id="apply-heading" className="job-detail__apply-title">
                  Apply for {job.title}
                </h2>
                <p className="job-detail__apply-desc">
                  Interested in joining Scaalable as a {job.title}? Submit your
                  application below.
                </p>
              </div>

              <ApplicationForm preselectedJob={job} />
            </section>
          </div>

          {/* Sticky Sidebar */}
          <aside
            className="job-detail__sidebar"
            aria-label="Job quick details and navigation"
          >
            <div className="job-detail__sidebar-card">
              <h3 className="job-detail__sidebar-title">Summary at a Glance</h3>

              <div className="job-detail__sidebar-rows">
                <div className="job-detail__sidebar-row">
                  <span className="job-detail__sidebar-label">Department</span>
                  <span className="job-detail__sidebar-val">
                    {job.department || job.category}
                  </span>
                </div>

                <div className="job-detail__sidebar-row">
                  <span className="job-detail__sidebar-label">
                    Employment Type
                  </span>
                  <span className="job-detail__sidebar-val">
                    {employmentType}
                  </span>
                </div>

                <div className="job-detail__sidebar-row">
                  <span className="job-detail__sidebar-label">Location</span>
                  <span className="job-detail__sidebar-val job-detail__sidebar-val--badge">
                    {displayLocation}
                  </span>
                </div>

                {job.experience && (
                  <div className="job-detail__sidebar-row">
                    <span className="job-detail__sidebar-label">Experience</span>
                    <span className="job-detail__sidebar-val">
                      {job.experience}
                    </span>
                  </div>
                )}

                {job.salary && (
                  <div className="job-detail__sidebar-row">
                    <span className="job-detail__sidebar-label">Salary</span>
                    <span className="job-detail__sidebar-val">{job.salary}</span>
                  </div>
                )}

                {publishedDate && (
                  <div className="job-detail__sidebar-row">
                    <span className="job-detail__sidebar-label">Published</span>
                    <span className="job-detail__sidebar-val">
                      {publishedDate}
                    </span>
                  </div>
                )}

                {deadlineDate && (
                  <div className="job-detail__sidebar-row">
                    <span className="job-detail__sidebar-label">
                      Application Deadline
                    </span>
                    <span className="job-detail__sidebar-val">
                      {deadlineDate}
                    </span>
                  </div>
                )}
              </div>

              <div className="job-detail__sidebar-cta">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={scrollToApply}
                  endIcon={<Send size={16} />}
                >
                  Apply Now
                </Button>
              </div>
            </div>

            <div className="job-detail__back-box">
              <Link to="/careers#openings" className="job-detail__back-link">
                <ArrowLeft size={16} />
                <span>Browse All Open Roles</span>
              </Link>
            </div>
          </aside>
        </div>

        {/* ================= 3. Related Job Openings ================= */}
        {relatedJobs.length > 0 && (
          <section
            className="job-detail__related"
            aria-labelledby="related-heading"
          >
            <div className="job-detail__related-header">
              <h2 id="related-heading" className="job-detail__related-title">
                Other Open Positions
              </h2>
              <Link to="/careers#openings" className="job-detail__related-all">
                <span>View all roles</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="job-detail__related-grid">
              {relatedJobs.map((related) => (
                <JobCard key={related.routeId ?? related.id} job={related} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </article>
  );
};

export default JobDetailPage;
