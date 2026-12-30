import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  FileText,
  GraduationCap,
  Loader2,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";

import Button from "../ui/Button";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Textarea from "../ui/Textarea";
import FileUpload from "../ui/FileUpload";
import LegalModal from "../ui/modal/LegalModal/LegalModal";
import {
  EMPLOYMENT_STATUS_OPTIONS,
  NOTICE_PERIOD_OPTIONS,
  submitJobApplication,
} from "../../services/applicationsService";
import { notifyError, notifySuccess } from "../../utils/notify";
import {
  CURRENT_YEAR,
  MAX_GRADUATION_YEAR,
  MIN_GRADUATION_YEAR,
  isNonNegativeNumber,
  isValidEmail,
  isValidGraduationYear,
  isValidHttpUrl,
  isValidPhone,
} from "../../utils/validation";
import "./ApplicationForm.css";

const MAX_COVER_LETTER_LENGTH = 5000;

const QUALIFICATION_SUGGESTIONS = [
  "B.Tech / B.E.",
  "B.Sc.",
  "BCA",
  "B.Com",
  "BBA",
  "B.A.",
  "M.Tech / M.E.",
  "MCA",
  "MBA",
  "M.Sc.",
  "Diploma",
  "Ph.D.",
];

const INITIAL_FORM = {
  // Section A: Personal Information
  full_name: "",
  email: "",
  phone: "",
  current_location: "",
  linkedin_url: "",
  github_url: "",
  portfolio_url: "",

  // Section B: Professional Information
  current_employment_status: "",
  total_experience: "",
  relevant_experience: "",
  current_company: "",
  current_designation: "",
  current_ctc: "",
  expected_ctc: "",
  notice_period: "",

  // Section C: Educational Information
  highest_qualification: "",
  specialization: "",
  college_name: "",
  graduation_year: "",
  cgpa_or_percentage: "",

  // Section E: Documents (optional cover letter)
  cover_letter: "",

  // Section F: Privacy Consent
  privacy_consent: false,
};

const FIELD_ORDER = [
  "full_name",
  "email",
  "phone",
  "current_location",
  "linkedin_url",
  "github_url",
  "portfolio_url",
  "current_employment_status",
  "total_experience",
  "relevant_experience",
  "expected_ctc",
  "notice_period",
  "current_company",
  "current_designation",
  "current_ctc",
  "highest_qualification",
  "specialization",
  "college_name",
  "graduation_year",
  "cgpa_or_percentage",
  "skills",
  "resume",
  "additional_document",
  "cover_letter",
  "privacy_consent",
];

const ApplicationForm = ({ preselectedJob = null }) => {
  const jobId = preselectedJob?.id ?? preselectedJob?.routeId ?? "";
  const isGeneralApplication = !jobId;
  const jobTitle = preselectedJob?.title || "General Application";
  const suggestedSkills = Array.isArray(preselectedJob?.skills)
    ? preselectedJob.skills
    : [];

  const [form, setForm] = useState(INITIAL_FORM);
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [resume, setResume] = useState(null);
  const [additionalDocument, setAdditionalDocument] = useState(null);

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  // Synchronous ref lock prevents rapid double-clicks from firing duplicate requests
  const submittingLockRef = useRef(false);

  const isStudentOrFresher =
    form.current_employment_status === "STUDENT" ||
    (form.total_experience !== "" && Number(form.total_experience) === 0);

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFieldChange = (field) => (event) => {
    const value =
      event.target.type === "checkbox"
        ? event.target.checked
        : event.target.value;

    setForm((prev) => {
      const next = { ...prev, [field]: value };

      // Fresher / Student convenience: auto-populate 0 experience & IMMEDIATE if blank
      if (field === "current_employment_status" && value === "STUDENT") {
        if (next.total_experience === "") next.total_experience = "0";
        if (next.relevant_experience === "") next.relevant_experience = "0";
        if (next.notice_period === "") next.notice_period = "IMMEDIATE";
      }

      return next;
    });

    clearFieldError(field);
    if (field === "current_employment_status" && value === "STUDENT") {
      clearFieldError("total_experience");
      clearFieldError("relevant_experience");
      clearFieldError("notice_period");
    }
    if (submitError) setSubmitError("");
  };

  const handleApplyFresherDefaults = () => {
    setForm((prev) => ({
      ...prev,
      current_employment_status: prev.current_employment_status || "STUDENT",
      total_experience: "0",
      relevant_experience: "0",
      current_company: "",
      current_designation: "",
      current_ctc: "",
      notice_period: prev.notice_period || "IMMEDIATE",
    }));
    clearFieldError("current_employment_status");
    clearFieldError("total_experience");
    clearFieldError("relevant_experience");
    clearFieldError("notice_period");
  };

  const addSkillsFromString = (rawValue) => {
    const incoming = String(rawValue || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (incoming.length === 0) return;

    setSkills((prev) => {
      const existingLower = new Set(prev.map((s) => s.toLowerCase()));
      const merged = [...prev];
      incoming.forEach((item) => {
        if (!existingLower.has(item.toLowerCase())) {
          merged.push(item);
          existingLower.add(item.toLowerCase());
        }
      });
      return merged;
    });

    clearFieldError("skills");
    setSkillInput("");
  };

  const handleSkillKeyDown = (event) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addSkillsFromString(skillInput);
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((item) => item !== skillToRemove));
  };

  const scrollToFirstError = (validationErrors) => {
    const firstKey = FIELD_ORDER.find((key) => validationErrors[key]);
    if (!firstKey) return;
    const el =
      document.getElementById(`app-${firstKey}`) ||
      document.getElementById(`app-section-${firstKey}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      if (typeof el.focus === "function") {
        setTimeout(() => el.focus({ preventScroll: true }), 250);
      }
    }
  };

  const validate = () => {
    const nextErrors = {};

    // Section A: Personal Information
    const trimmedName = form.full_name.trim();
    if (!trimmedName || trimmedName.length < 2) {
      nextErrors.full_name =
        "Please enter your full name (at least 2 characters).";
    } else if (trimmedName.length > 120) {
      nextErrors.full_name = "Full name must be 120 characters or fewer.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!form.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (!isValidPhone(form.phone)) {
      nextErrors.phone = "Please enter a valid phone number (10 to 15 digits).";
    }

    const trimmedLoc = form.current_location.trim();
    if (!trimmedLoc || trimmedLoc.length < 2) {
      nextErrors.current_location =
        "Current location (city and state) is required.";
    } else if (trimmedLoc.length > 150) {
      nextErrors.current_location =
        "Current location must be 150 characters or fewer.";
    }

    if (form.linkedin_url.trim() && !isValidHttpUrl(form.linkedin_url)) {
      nextErrors.linkedin_url =
        "Please enter a valid LinkedIn URL starting with https://";
    }

    if (form.github_url.trim() && !isValidHttpUrl(form.github_url)) {
      nextErrors.github_url =
        "Please enter a valid GitHub URL starting with https://";
    }

    if (form.portfolio_url.trim() && !isValidHttpUrl(form.portfolio_url)) {
      nextErrors.portfolio_url =
        "Please enter a valid portfolio URL starting with https://";
    }

    // Section B: Professional Information
    if (!form.current_employment_status) {
      nextErrors.current_employment_status =
        "Please select your current employment status.";
    }

    const totalExpRaw = String(form.total_experience).trim();
    const totalExpNum = Number(totalExpRaw);
    if (totalExpRaw === "") {
      nextErrors.total_experience =
        "Total experience is required (enter 0 if fresher/student).";
    } else if (!isNonNegativeNumber(totalExpRaw)) {
      nextErrors.total_experience = "Total experience cannot be negative.";
    } else if (totalExpNum > 60) {
      nextErrors.total_experience = "Please enter a valid number of years.";
    }

    const relExpRaw = String(form.relevant_experience).trim();
    const relExpNum = Number(relExpRaw);
    if (relExpRaw === "") {
      nextErrors.relevant_experience =
        "Relevant experience is required (enter 0 if fresher/student).";
    } else if (!isNonNegativeNumber(relExpRaw)) {
      nextErrors.relevant_experience = "Relevant experience cannot be negative.";
    } else if (isNonNegativeNumber(totalExpRaw) && relExpNum > totalExpNum) {
      nextErrors.relevant_experience =
        "Relevant experience cannot exceed total experience.";
    }

    const expectedCtcRaw = String(form.expected_ctc).trim();
    if (expectedCtcRaw === "") {
      nextErrors.expected_ctc =
        "Expected CTC is required (enter a numeric amount, or 0 if unpaid/negotiable).";
    } else if (!isNonNegativeNumber(expectedCtcRaw)) {
      nextErrors.expected_ctc =
        "Expected CTC must be a valid non-negative number.";
    }

    const currentCtcRaw = String(form.current_ctc).trim();
    if (currentCtcRaw !== "" && !isNonNegativeNumber(currentCtcRaw)) {
      nextErrors.current_ctc =
        "Current CTC must be a valid non-negative number.";
    }

    if (!form.notice_period) {
      nextErrors.notice_period = "Please select your notice period.";
    }

    // Section C: Educational Information
    if (!form.highest_qualification.trim()) {
      nextErrors.highest_qualification = "Highest qualification is required.";
    }

    if (!form.specialization.trim()) {
      nextErrors.specialization = "Specialization / Branch is required.";
    }

    if (!form.college_name.trim()) {
      nextErrors.college_name = "College / University name is required.";
    }

    const gradYearRaw = String(form.graduation_year).trim();
    if (!gradYearRaw) {
      nextErrors.graduation_year = "Graduation year is required.";
    } else if (!isValidGraduationYear(gradYearRaw)) {
      nextErrors.graduation_year = `Enter a valid 4-digit year between ${MIN_GRADUATION_YEAR} and ${MAX_GRADUATION_YEAR}.`;
    }

    // Section D: Skills
    if (skills.length === 0) {
      nextErrors.skills =
        "Please add at least one technical or professional skill.";
    }

    // Section E: Documents
    if (!resume) {
      nextErrors.resume =
        "Please upload your resume (PDF, DOC, or DOCX, max 5 MB).";
    }

    if (form.cover_letter.length > MAX_COVER_LETTER_LENGTH) {
      nextErrors.cover_letter = `Cover letter must be ${MAX_COVER_LETTER_LENGTH} characters or fewer.`;
    }

    // Section F: Privacy Consent
    if (!form.privacy_consent) {
      nextErrors.privacy_consent =
        "You must agree to the privacy policy to submit your application.";
    }

    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingLockRef.current) return;

    setSubmitError("");

    // Include any un-submitted skill text left in the skill input
    let finalSkills = skills;
    if (skillInput.trim()) {
      const extra = skillInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const existingLower = new Set(skills.map((s) => s.toLowerCase()));
      finalSkills = [...skills];
      extra.forEach((item) => {
        if (!existingLower.has(item.toLowerCase())) {
          finalSkills.push(item);
          existingLower.add(item.toLowerCase());
        }
      });
      setSkills(finalSkills);
      setSkillInput("");
    }

    const validationErrors = validate();
    if (finalSkills.length > 0 && validationErrors.skills) {
      delete validationErrors.skills;
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      scrollToFirstError(validationErrors);
      notifyError(
        "Please Check the Form",
        "Fix the highlighted fields before submitting your application.",
      );
      return;
    }

    submittingLockRef.current = true;
    setIsSubmitting(true);
    setUploadProgress(5);

    try {
      const result = await submitJobApplication(
        {
          ...(isGeneralApplication ? {} : { job_id: jobId }),
          ...form,
          skills: finalSkills,
          resume,
          additional_document: additionalDocument,
        },
        {
          onProgress: (percent) => {
            setUploadProgress(Math.max(5, percent));
          },
        },
      );

      setSubmittedResult({
        referenceId: result.referenceId,
        message: result.message,
        applicantName: form.full_name.trim(),
        applicantEmail: form.email.trim(),
        jobTitle,
      });

      setErrors({});
      setSubmitError("");
      setUploadProgress(100);

      notifySuccess(
        "Application Submitted",
        `Your application for ${jobTitle} has been received.`,
      );

      document
        .getElementById("apply")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      // Preserve all entered form data on failure and surface backend field errors clearly
      if (err?.errors && typeof err.errors === "object") {
        setErrors((prev) => ({ ...prev, ...err.errors }));
        scrollToFirstError(err.errors);
      }

      const errorMsg =
        err?.message ||
        "We could not submit your application right now. Your entered information has been preserved — please try again.";
      setSubmitError(errorMsg);
      notifyError("Submission Failed", errorMsg);
    } finally {
      submittingLockRef.current = false;
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  if (submittedResult) {
    return (
      <div
        className="application-form-success"
        role="status"
        aria-live="polite"
      >
        <div className="application-form-success__icon" aria-hidden="true">
          <CheckCircle2 size={38} strokeWidth={2} />
        </div>

        <h3 className="application-form-success__title">
          Application Submitted Successfully
        </h3>

        <p className="application-form-success__message">
          Thank you, <strong>{submittedResult.applicantName}</strong>.{" "}
          {submittedResult.message}
        </p>

        <div className="application-form-success__summary">
          <div className="application-form-success__summary-item">
            <span>Position Applied</span>
            <strong>{submittedResult.jobTitle}</strong>
          </div>

          <div className="application-form-success__summary-item">
            <span>Confirmation Email</span>
            <strong>{submittedResult.applicantEmail}</strong>
          </div>

          {submittedResult.referenceId && (
            <div className="application-form-success__summary-item">
              <span>Application Reference ID</span>
              <strong className="application-form-success__ref-code">
                {submittedResult.referenceId}
              </strong>
            </div>
          )}
        </div>

        <div className="application-form-success__actions">
          <Button
            as={Link}
            to="/careers#openings"
            variant="primary"
            size="md"
            startIcon={<ArrowLeft size={16} />}
          >
            Browse Other Openings
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <form
        className="application-form"
        onSubmit={handleSubmit}
        noValidate
        aria-label={`Online job application for ${jobTitle}`}
      >
        {/* Selected Role Context Strip */}
        <div className="application-form__job-banner">
          <div className="application-form__job-banner-info">
            <span className="application-form__job-banner-label">
              Applying For
            </span>
            <strong className="application-form__job-banner-title">
              {jobTitle}
            </strong>
            <span className="application-form__job-banner-meta">
              {[
                preselectedJob?.department || preselectedJob?.category,
                preselectedJob?.employmentType,
                preselectedJob?.location || preselectedJob?.workMode,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </div>
          {jobId && (
            <span className="application-form__job-id-pill">
              Job ID: {jobId}
            </span>
          )}
        </div>

        <p className="application-form__required-legend">
          Fields marked with <span className="application-form__req-star">*</span>{" "}
          are required.
        </p>

        {submitError && (
          <div className="application-form__alert" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <div>
              <strong>Could not submit application</strong>
              <p>{submitError}</p>
            </div>
          </div>
        )}

        {/* ================= SECTION A: PERSONAL INFORMATION ================= */}
        <fieldset className="application-form__section">
          <legend className="application-form__section-legend">
            <span className="application-form__section-badge" aria-hidden="true">
              <User size={16} />
            </span>
            <span>A. Personal Information</span>
          </legend>

          <div className="application-form__grid">
            <Input
              id="app-full_name"
              name="full_name"
              label="Full Name *"
              type="text"
              placeholder="e.g. Aarav Sharma"
              autoComplete="name"
              value={form.full_name}
              onChange={handleFieldChange("full_name")}
              error={errors.full_name}
              disabled={isSubmitting}
              required
            />

            <Input
              id="app-email"
              name="email"
              label="Email Address *"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={handleFieldChange("email")}
              error={errors.email}
              disabled={isSubmitting}
              required
            />

            <Input
              id="app-phone"
              name="phone"
              label="Phone Number *"
              type="tel"
              placeholder="+91 98765 43210"
              autoComplete="tel"
              value={form.phone}
              onChange={handleFieldChange("phone")}
              error={errors.phone}
              disabled={isSubmitting}
              required
            />

            <Input
              id="app-current_location"
              name="current_location"
              label="Current Location (City & State) *"
              type="text"
              placeholder="e.g. Kolkata, West Bengal"
              autoComplete="address-level2"
              value={form.current_location}
              onChange={handleFieldChange("current_location")}
              error={errors.current_location}
              disabled={isSubmitting}
              required
            />

            <Input
              id="app-linkedin_url"
              name="linkedin_url"
              label="LinkedIn Profile URL (Optional)"
              type="url"
              placeholder="https://linkedin.com/in/your-profile"
              value={form.linkedin_url}
              onChange={handleFieldChange("linkedin_url")}
              error={errors.linkedin_url}
              disabled={isSubmitting}
            />

            <Input
              id="app-github_url"
              name="github_url"
              label="GitHub Profile URL (Optional)"
              type="url"
              placeholder="https://github.com/username"
              value={form.github_url}
              onChange={handleFieldChange("github_url")}
              error={errors.github_url}
              disabled={isSubmitting}
            />

            <Input
              id="app-portfolio_url"
              name="portfolio_url"
              label="Portfolio / Personal Website URL (Optional)"
              type="url"
              placeholder="https://yourportfolio.com"
              value={form.portfolio_url}
              onChange={handleFieldChange("portfolio_url")}
              error={errors.portfolio_url}
              disabled={isSubmitting}
              className="application-form__full"
            />
          </div>
        </fieldset>

        {/* ================= SECTION B: PROFESSIONAL INFORMATION ================= */}
        <fieldset className="application-form__section">
          <div className="application-form__section-head-row">
            <legend className="application-form__section-legend">
              <span className="application-form__section-badge" aria-hidden="true">
                <Briefcase size={16} />
              </span>
              <span>B. Professional Information</span>
            </legend>

            <button
              type="button"
              className="application-form__fresher-btn"
              onClick={handleApplyFresherDefaults}
              disabled={isSubmitting}
            >
              Student / Fresher? Fill 0 yrs experience
            </button>
          </div>

          <div className="application-form__grid">
            <Input
              id="app-job_position"
              label="Job Position *"
              type="text"
              value={jobTitle}
              readOnly
              disabled
            />

            <Select
              id="app-current_employment_status"
              name="current_employment_status"
              label="Current Employment Status *"
              placeholder="Select employment status"
              options={EMPLOYMENT_STATUS_OPTIONS}
              value={form.current_employment_status}
              onChange={handleFieldChange("current_employment_status")}
              error={errors.current_employment_status}
              disabled={isSubmitting}
              required
            />

            <Input
              id="app-total_experience"
              name="total_experience"
              label="Total Experience (Years) *"
              type="number"
              min="0"
              max="60"
              step="0.5"
              placeholder="e.g. 0, 1.5, 3"
              value={form.total_experience}
              onChange={handleFieldChange("total_experience")}
              error={errors.total_experience}
              disabled={isSubmitting}
              required
            />

            <Input
              id="app-relevant_experience"
              name="relevant_experience"
              label="Relevant Experience (Years) *"
              type="number"
              min="0"
              max="60"
              step="0.5"
              placeholder="e.g. 0, 1, 2.5"
              value={form.relevant_experience}
              onChange={handleFieldChange("relevant_experience")}
              error={errors.relevant_experience}
              disabled={isSubmitting}
              required
            />

            <Input
              id="app-expected_ctc"
              name="expected_ctc"
              label="Expected CTC (Annual) *"
              type="number"
              min="0"
              step="any"
              placeholder="e.g. 600000 (enter 0 if unpaid/negotiable)"
              value={form.expected_ctc}
              onChange={handleFieldChange("expected_ctc")}
              error={errors.expected_ctc}
              disabled={isSubmitting}
              required
            />

            <Select
              id="app-notice_period"
              name="notice_period"
              label="Notice Period *"
              placeholder="Select notice period"
              options={NOTICE_PERIOD_OPTIONS}
              value={form.notice_period}
              onChange={handleFieldChange("notice_period")}
              error={errors.notice_period}
              disabled={isSubmitting}
              required
            />

            <Input
              id="app-current_company"
              name="current_company"
              label={
                isStudentOrFresher
                  ? "Current Company (Optional — not required for students/freshers)"
                  : "Current Company (Optional)"
              }
              type="text"
              placeholder="e.g. Acme Technologies"
              value={form.current_company}
              onChange={handleFieldChange("current_company")}
              error={errors.current_company}
              disabled={isSubmitting}
            />

            <Input
              id="app-current_designation"
              name="current_designation"
              label={
                isStudentOrFresher
                  ? "Current Designation (Optional — not required for students/freshers)"
                  : "Current Designation (Optional)"
              }
              type="text"
              placeholder="e.g. Software Developer"
              value={form.current_designation}
              onChange={handleFieldChange("current_designation")}
              error={errors.current_designation}
              disabled={isSubmitting}
            />

            <Input
              id="app-current_ctc"
              name="current_ctc"
              label={
                isStudentOrFresher
                  ? "Current CTC (Optional — not required for students/freshers)"
                  : "Current CTC (Annual, Optional)"
              }
              type="number"
              min="0"
              step="any"
              placeholder="e.g. 450000 (Leave blank if fresher)"
              value={form.current_ctc}
              onChange={handleFieldChange("current_ctc")}
              error={errors.current_ctc}
              disabled={isSubmitting}
              className="application-form__full"
            />
          </div>
        </fieldset>

        {/* ================= SECTION C: EDUCATIONAL INFORMATION ================= */}
        <fieldset className="application-form__section">
          <legend className="application-form__section-legend">
            <span className="application-form__section-badge" aria-hidden="true">
              <GraduationCap size={16} />
            </span>
            <span>C. Educational Information</span>
          </legend>

          <div className="application-form__grid">
            <div>
              <Input
                id="app-highest_qualification"
                name="highest_qualification"
                label="Highest Qualification *"
                type="text"
                list="qualification-suggestions"
                placeholder="e.g. B.Tech, BCA, MBA"
                value={form.highest_qualification}
                onChange={handleFieldChange("highest_qualification")}
                error={errors.highest_qualification}
                disabled={isSubmitting}
                required
              />
              <datalist id="qualification-suggestions">
                {QUALIFICATION_SUGGESTIONS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>

            <Input
              id="app-specialization"
              name="specialization"
              label="Specialization / Branch *"
              type="text"
              placeholder="e.g. Computer Science, Marketing, Graphic Design"
              value={form.specialization}
              onChange={handleFieldChange("specialization")}
              error={errors.specialization}
              disabled={isSubmitting}
              required
            />

            <Input
              id="app-college_name"
              name="college_name"
              label="College / University Name *"
              type="text"
              placeholder="e.g. University of Calcutta"
              value={form.college_name}
              onChange={handleFieldChange("college_name")}
              error={errors.college_name}
              disabled={isSubmitting}
              required
            />

            <Input
              id="app-graduation_year"
              name="graduation_year"
              label="Graduation Year *"
              type="number"
              min={MIN_GRADUATION_YEAR}
              max={MAX_GRADUATION_YEAR}
              placeholder={`e.g. ${CURRENT_YEAR}`}
              value={form.graduation_year}
              onChange={handleFieldChange("graduation_year")}
              error={errors.graduation_year}
              disabled={isSubmitting}
              required
            />

            <Input
              id="app-cgpa_or_percentage"
              name="cgpa_or_percentage"
              label="CGPA / Percentage (Optional)"
              type="text"
              placeholder="e.g. 8.4 CGPA or 82%"
              value={form.cgpa_or_percentage}
              onChange={handleFieldChange("cgpa_or_percentage")}
              error={errors.cgpa_or_percentage}
              disabled={isSubmitting}
              className="application-form__full"
            />
          </div>
        </fieldset>

        {/* ================= SECTION D: SKILLS ================= */}
        <fieldset
          className="application-form__section"
          id="app-section-skills"
        >
          <legend className="application-form__section-legend">
            <span className="application-form__section-badge" aria-hidden="true">
              <Sparkles size={16} />
            </span>
            <span>D. Skills</span>
          </legend>

          <div className="application-form__skills-block">
            <label htmlFor="app-skills" className="input-group__label">
              Technical or Professional Skills *
            </label>
            <p className="application-form__field-hint">
              Add skills relevant to this role (e.g. React, Python, SEO, Copywriting,
              Figma, Recruitment). Press Enter or comma after each skill.
            </p>

            <div className="application-form__skills-input-row">
              <input
                id="app-skills"
                type="text"
                className={`input ${errors.skills ? "input--error" : ""}`}
                placeholder="Type a skill and press Enter..."
                value={skillInput}
                onChange={(e) => {
                  setSkillInput(e.target.value);
                  if (errors.skills) clearFieldError("skills");
                }}
                onKeyDown={handleSkillKeyDown}
                disabled={isSubmitting}
              />
              <Button
                variant="outline"
                size="md"
                onClick={() => addSkillsFromString(skillInput)}
                disabled={isSubmitting || !skillInput.trim()}
                startIcon={<Plus size={16} />}
              >
                Add Skill
              </Button>
            </div>

            {errors.skills && (
              <span className="input-group__error" role="alert">
                {errors.skills}
              </span>
            )}

            {skills.length > 0 && (
              <div
                className="application-form__skill-tags"
                aria-label="Selected skills"
              >
                {skills.map((skill) => (
                  <span key={skill} className="application-form__skill-chip">
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      disabled={isSubmitting}
                      aria-label={`Remove ${skill}`}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {suggestedSkills.length > 0 && (
              <div className="application-form__suggested-skills">
                <span className="application-form__suggested-label">
                  Suggested for this role:
                </span>
                <div className="application-form__suggested-list">
                  {suggestedSkills
                    .filter(
                      (item) =>
                        !skills.some(
                          (s) => s.toLowerCase() === item.toLowerCase(),
                        ),
                    )
                    .map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        className="application-form__suggested-btn"
                        onClick={() => addSkillsFromString(suggestion)}
                        disabled={isSubmitting}
                      >
                        <Plus size={12} aria-hidden="true" />
                        <span>{suggestion}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </fieldset>

        {/* ================= SECTION E: DOCUMENTS ================= */}
        <fieldset
          className="application-form__section"
          id="app-section-resume"
        >
          <legend className="application-form__section-legend">
            <span className="application-form__section-badge" aria-hidden="true">
              <FileText size={16} />
            </span>
            <span>E. Documents</span>
          </legend>

          <div className="application-form__stack">
            <FileUpload
              id="app-resume"
              label="Resume / CV"
              file={resume}
              onChange={(selectedFile) => {
                setResume(selectedFile);
                if (selectedFile) clearFieldError("resume");
              }}
              onValidationError={(msg) =>
                setErrors((prev) => ({ ...prev, resume: msg }))
              }
              error={errors.resume}
              accept=".pdf,.doc,.docx"
              maxSizeMb={5}
              required
              disabled={isSubmitting}
            />

            <FileUpload
              id="app-additional_document"
              label="Additional Document (Optional — Portfolio PDF, Certificates, etc.)"
              file={additionalDocument}
              onChange={(selectedFile) => {
                setAdditionalDocument(selectedFile);
                clearFieldError("additional_document");
              }}
              onValidationError={(msg) =>
                setErrors((prev) => ({ ...prev, additional_document: msg }))
              }
              error={errors.additional_document}
              accept=".pdf,.doc,.docx"
              maxSizeMb={5}
              required={false}
              disabled={isSubmitting}
            />

            <Textarea
              id="app-cover_letter"
              name="cover_letter"
              label="Cover Letter (Optional, max 5,000 characters)"
              rows={5}
              maxLength={MAX_COVER_LETTER_LENGTH}
              placeholder="Share a brief note highlighting your projects, achievements, or why you are excited to join Scaalable..."
              value={form.cover_letter}
              onChange={handleFieldChange("cover_letter")}
              error={errors.cover_letter}
              disabled={isSubmitting}
            />
          </div>
        </fieldset>

        {/* ================= SECTION F: PRIVACY CONSENT ================= */}
        <fieldset
          className="application-form__section application-form__section--consent"
          id="app-section-privacy_consent"
        >
          <legend className="application-form__section-legend">
            <span className="application-form__section-badge" aria-hidden="true">
              <ShieldCheck size={16} />
            </span>
            <span>F. Privacy Consent</span>
          </legend>

          <div
            className={`application-form__consent-box ${
              errors.privacy_consent ? "application-form__consent-box--error" : ""
            }`}
          >
            <label className="application-form__consent-label">
              <input
                id="app-privacy_consent"
                name="privacy_consent"
                type="checkbox"
                checked={form.privacy_consent}
                onChange={handleFieldChange("privacy_consent")}
                disabled={isSubmitting}
              />
              <span>
                I agree to the company&apos;s privacy policy and consent to the
                processing of my personal information for recruitment purposes.{" "}
                <span className="application-form__req-star">*</span>
              </span>
            </label>

            <button
              type="button"
              className="application-form__privacy-link"
              onClick={() => setPrivacyModalOpen(true)}
            >
              Read Privacy Policy
            </button>
          </div>

          {errors.privacy_consent && (
            <span className="input-group__error" role="alert">
              {errors.privacy_consent}
            </span>
          )}
        </fieldset>

        {/* Submission Progress Bar */}
        {isSubmitting && (
          <div
            className="application-form__progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={uploadProgress}
            aria-label="Application submission progress"
          >
            <div className="application-form__progress-head">
              <span>
                {uploadProgress < 100
                  ? "Uploading resume and submitting application..."
                  : "Finalizing your application..."}
              </span>
              <strong>{uploadProgress}%</strong>
            </div>
            <div className="application-form__progress-track">
              <div
                className="application-form__progress-bar"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Submit Action */}
        <div className="application-form__footer">
          <p className="application-form__footer-note">
            Please double-check your contact details and resume before
            submitting.
          </p>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="application-form__submit-btn"
            endIcon={
              isSubmitting ? (
                <Loader2 size={18} className="application-form__spinner" />
              ) : (
                <Send size={18} strokeWidth={2.2} />
              )
            }
          >
            {isSubmitting ? "Submitting Application..." : "Submit Application"}
          </Button>
        </div>
      </form>

      <LegalModal
        type="privacy"
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />
    </>
  );
};

export default ApplicationForm;
