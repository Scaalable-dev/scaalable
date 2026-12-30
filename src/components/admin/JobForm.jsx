import { useState } from "react";
import { Loader2, Save } from "lucide-react";

import Button from "../ui/Button";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Textarea from "../ui/Textarea";
import {
  EMPLOYMENT_TYPE_OPTIONS,
  JOB_STATUS_OPTIONS,
} from "../../services/jobsService";
import { isNonNegativeNumber } from "../../utils/validation";
import "./JobForm.css";

const DEPARTMENT_SUGGESTIONS = [
  "Engineering",
  "Technology & AI",
  "Digital Marketing",
  "Creative",
  "UI/UX Design",
  "Product",
  "People & Recruitment",
  "Operations",
];

const linesToArray = (text) =>
  String(text || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

const arrayToLines = (arr) =>
  Array.isArray(arr) ? arr.filter(Boolean).join("\n") : "";

const buildInitialState = (job) => {
  const rawDeadline = job?.deadline || job?.applicationDeadline || "";
  return {
    title: job?.title || "",
    department: job?.department || "",
    location: job?.location || "",
    employmentType: job?.employmentTypeEnum || "FULL_TIME",
    experience: job?.experience || "",
    status: job?.status || "DRAFT",
    salaryMin:
      job?.salaryMin !== null && job?.salaryMin !== undefined
        ? String(job.salaryMin)
        : "",
    salaryMax:
      job?.salaryMax !== null && job?.salaryMax !== undefined
        ? String(job.salaryMax)
        : "",
    deadline: rawDeadline ? String(rawDeadline).slice(0, 10) : "",
    description: job?.description || "",
    responsibilitiesText: arrayToLines(job?.responsibilities),
    requirementsText: arrayToLines(job?.requirements),
  };
};

const JobForm = ({
  initialJob = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = "Save Job",
  serverErrors = null,
}) => {
  const [form, setForm] = useState(() => buildInitialState(initialJob));
  const [errors, setErrors] = useState({});

  const mergedErrors = { ...(serverErrors || {}), ...errors };

  const updateField = (key) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const validate = () => {
    const next = {};

    if (!form.title.trim()) next.title = "Job title is required.";
    if (!form.department.trim()) next.department = "Department is required.";
    if (!form.location.trim()) next.location = "Location is required.";
    if (!form.employmentType) {
      next.employmentType = "Employment type is required.";
    }
    if (!form.status) next.status = "Job status is required.";
    if (!form.description.trim()) {
      next.description = "Job description is required.";
    }

    const hasMin = form.salaryMin.trim() !== "";
    const hasMax = form.salaryMax.trim() !== "";
    const minVal = Number(form.salaryMin);
    const maxVal = Number(form.salaryMax);

    if (hasMin && !isNonNegativeNumber(form.salaryMin)) {
      next.salaryMin = "Minimum salary must be a valid non-negative number.";
    }
    if (hasMax && !isNonNegativeNumber(form.salaryMax)) {
      next.salaryMax = "Maximum salary must be a valid non-negative number.";
    }
    if (
      hasMin &&
      hasMax &&
      isNonNegativeNumber(form.salaryMin) &&
      isNonNegativeNumber(form.salaryMax) &&
      maxVal < minVal
    ) {
      next.salaryMax =
        "Maximum salary must be greater than or equal to minimum salary.";
    }

    return next;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    onSubmit?.({
      title: form.title,
      department: form.department,
      location: form.location,
      employmentType: form.employmentType,
      experience: form.experience,
      status: form.status,
      salaryMin: form.salaryMin.trim() !== "" ? Number(form.salaryMin) : null,
      salaryMax: form.salaryMax.trim() !== "" ? Number(form.salaryMax) : null,
      deadline: form.deadline || null,
      description: form.description,
      responsibilities: linesToArray(form.responsibilitiesText),
      requirements: linesToArray(form.requirementsText),
    });
  };

  return (
    <form className="admin-job-form" onSubmit={handleSubmit} noValidate>
      {/* Basic & Classification Details */}
      <div className="admin-job-form__section">
        <h3 className="admin-job-form__section-title">Role Information</h3>
        <div className="admin-job-form__grid">
          <Input
            id="job-title"
            label="Job Title *"
            placeholder="e.g. Senior Backend Engineer"
            value={form.title}
            onChange={updateField("title")}
            error={mergedErrors.title}
            disabled={isSubmitting}
            required
          />

          <div>
            <Input
              id="job-department"
              label="Department *"
              list="admin-department-suggestions"
              placeholder="e.g. Engineering, Technology & AI, Digital Marketing"
              value={form.department}
              onChange={updateField("department")}
              error={mergedErrors.department}
              disabled={isSubmitting}
              required
            />
            <datalist id="admin-department-suggestions">
              {DEPARTMENT_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <Input
            id="job-location"
            label="Location *"
            placeholder="e.g. Bengaluru, Remote, Kolkata (Hybrid)"
            value={form.location}
            onChange={updateField("location")}
            error={mergedErrors.location}
            disabled={isSubmitting}
            required
          />

          <Select
            id="job-employment-type"
            label="Employment Type *"
            options={EMPLOYMENT_TYPE_OPTIONS}
            placeholder={null}
            value={form.employmentType}
            onChange={updateField("employmentType")}
            error={mergedErrors.employmentType || mergedErrors.employment_type}
            disabled={isSubmitting}
            required
          />

          <Input
            id="job-experience"
            label="Experience (Optional)"
            placeholder="e.g. 0-1 years, 4-6 years, Fresher"
            value={form.experience}
            onChange={updateField("experience")}
            error={mergedErrors.experience}
            disabled={isSubmitting}
          />

          <Select
            id="job-status"
            label="Job Status *"
            options={JOB_STATUS_OPTIONS}
            placeholder={null}
            value={form.status}
            onChange={updateField("status")}
            error={mergedErrors.status}
            disabled={isSubmitting}
            required
          />
        </div>
      </div>

      {/* Optional Compensation & Deadline */}
      <div className="admin-job-form__section">
        <h3 className="admin-job-form__section-title">
          Compensation &amp; Timeline (Optional)
        </h3>
        <div className="admin-job-form__grid">
          <Input
            id="job-salary-min"
            label="Minimum Salary (Optional)"
            type="number"
            min="0"
            step="any"
            placeholder="e.g. 100000"
            value={form.salaryMin}
            onChange={updateField("salaryMin")}
            error={mergedErrors.salaryMin || mergedErrors.salary_min}
            disabled={isSubmitting}
          />

          <Input
            id="job-salary-max"
            label="Maximum Salary (Optional)"
            type="number"
            min="0"
            step="any"
            placeholder="e.g. 140000"
            value={form.salaryMax}
            onChange={updateField("salaryMax")}
            error={mergedErrors.salaryMax || mergedErrors.salary_max}
            disabled={isSubmitting}
          />

          <Input
            id="job-deadline"
            label="Application Deadline (Optional)"
            type="date"
            value={form.deadline}
            onChange={updateField("deadline")}
            error={mergedErrors.deadline || mergedErrors.application_deadline}
            disabled={isSubmitting}
            className="admin-job-form__full"
          />
        </div>
      </div>

      {/* Role Description, Responsibilities & Requirements */}
      <div className="admin-job-form__section">
        <h3 className="admin-job-form__section-title">
          Description, Responsibilities &amp; Requirements
        </h3>
        <p className="admin-job-form__hint">
          Enter one item per line for Responsibilities and Requirements.
        </p>

        <div className="admin-job-form__stack">
          <Textarea
            id="job-description"
            label="Job Description *"
            rows={5}
            placeholder="Detailed description of the role, team, and expected impact..."
            value={form.description}
            onChange={updateField("description")}
            error={mergedErrors.description}
            disabled={isSubmitting}
            required
          />

          <Textarea
            id="job-responsibilities"
            label="Responsibilities (Optional, one per line)"
            rows={5}
            placeholder={
              "Build responsive frontend features\nCollaborate with backend engineers on REST APIs"
            }
            value={form.responsibilitiesText}
            onChange={updateField("responsibilitiesText")}
            error={
              mergedErrors.responsibilitiesText || mergedErrors.responsibilities
            }
            disabled={isSubmitting}
          />

          <Textarea
            id="job-requirements"
            label="Requirements (Optional, one per line)"
            rows={5}
            placeholder={
              "Strong JavaScript and React fundamentals\nClear written and verbal communication"
            }
            value={form.requirementsText}
            onChange={updateField("requirementsText")}
            error={mergedErrors.requirementsText || mergedErrors.requirements}
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="admin-job-form__actions">
        <Button
          variant="outline"
          size="md"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isSubmitting}
          startIcon={
            isSubmitting ? (
              <Loader2 size={16} className="admin-spin" />
            ) : (
              <Save size={16} />
            )
          }
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
};

export default JobForm;
