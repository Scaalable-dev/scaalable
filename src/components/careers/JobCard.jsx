import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  Globe,
  MapPin,
  Send,
} from "lucide-react";
import Button from "../ui/Button";
import { formatDate } from "../../utils/formatters";
import "./JobCard.css";

const JobCard = ({ job }) => {
  const {
    routeId,
    title,
    department,
    category,
    location,
    workMode,
    employmentType,
    shortDescription,
    skills = [],
    publishedAt,
  } = job;

  const displayLocation = location || workMode || "";
  const isRemote = `${location || ""} ${workMode || ""}`
    .toLowerCase()
    .includes("remote");
  const formattedDate = formatDate(publishedAt, null);
  const detailPath = `/careers/${routeId}`;
  const visibleSkills = skills.slice(0, 4);
  const extraSkillsCount = Math.max(0, skills.length - visibleSkills.length);

  return (
    <article className="job-card" id={`job-card-${routeId}`}>
      <div className="job-card__header">
        <div className="job-card__meta-top">
          <span className="job-card__department">
            <Building2 size={12} strokeWidth={2.4} aria-hidden="true" />
            <span>{department || category}</span>
          </span>

          <div className="job-card__badges">
            {employmentType && (
              <span className="job-card__badge job-card__badge--type">
                <Briefcase size={11} strokeWidth={2.4} aria-hidden="true" />
                <span>{employmentType}</span>
              </span>
            )}
            {displayLocation && (
              <span
                className={`job-card__badge ${
                  isRemote ? "job-card__badge--remote" : "job-card__badge--location"
                }`}
              >
                {isRemote ? (
                  <Globe size={12} strokeWidth={2.4} aria-hidden="true" />
                ) : (
                  <MapPin size={12} strokeWidth={2.4} aria-hidden="true" />
                )}
                <span>{displayLocation}</span>
              </span>
            )}
          </div>
        </div>

        <h3 className="job-card__title">
          <Link to={detailPath} className="job-card__title-link">
            {title}
          </Link>
        </h3>
      </div>

      {shortDescription && (
        <p className="job-card__summary">{shortDescription}</p>
      )}

      {visibleSkills.length > 0 && (
        <div className="job-card__skills" aria-label="Required skills">
          {visibleSkills.map((skill) => (
            <span key={skill} className="job-card__skill-tag">
              {skill}
            </span>
          ))}
          {extraSkillsCount > 0 && (
            <span className="job-card__skill-tag job-card__skill-tag--more">
              +{extraSkillsCount} more
            </span>
          )}
        </div>
      )}

      {formattedDate && (
        <div className="job-card__published">
          <Calendar size={13} aria-hidden="true" />
          <span>Posted {formattedDate}</span>
        </div>
      )}

      <div className="job-card__actions">
        <Button
          as={Link}
          to={detailPath}
          variant="outline"
          size="sm"
          className="job-card__btn-view"
          endIcon={<ArrowRight size={15} strokeWidth={2.2} />}
        >
          View Details
        </Button>

        <Button
          as={Link}
          to={`${detailPath}#apply`}
          variant="primary"
          size="sm"
          className="job-card__btn-apply"
          endIcon={<Send size={14} strokeWidth={2} />}
        >
          Apply Now
        </Button>
      </div>
    </article>
  );
};

export default JobCard;
