/* ==========================================================================
   JOB APPLICATIONS SERVICE (PUBLIC + ADMIN)
   Public:
     POST   /api/applications             (application/json)
   Admin (HttpOnly cookie `cms_admin_token` via credentials: "include"):
     GET    /api/applications
     GET    /api/applications/:id
     PATCH  /api/applications/:id/status
     GET    /api/applications/:id/notes
     POST   /api/applications/:id/notes
   ========================================================================== */

import { apiRequest } from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";
import { normalizeGoogleDriveUrl } from "../utils/validation";

export const EMPLOYMENT_STATUS_OPTIONS = [
  { value: "STUDENT", label: "Student" },
  { value: "EMPLOYED", label: "Employed" },
  { value: "UNEMPLOYED", label: "Unemployed" },
  { value: "FREELANCER", label: "Freelancer" },
];

export const NOTICE_PERIOD_OPTIONS = [
  { value: "IMMEDIATE", label: "Immediate" },
  { value: "15_DAYS", label: "15 Days" },
  { value: "30_DAYS", label: "30 Days" },
  { value: "60_DAYS", label: "60 Days" },
  { value: "90_DAYS", label: "90 Days" },
  { value: "OTHER", label: "Other" },
];

export const APPLICATION_STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "SHORTLISTED", label: "Shortlisted" },
  { value: "INTERVIEW_SCHEDULED", label: "Interview Scheduled" },
  { value: "REJECTED", label: "Rejected" },
  { value: "SELECTED", label: "Selected" },
];

/* Exact backend state machine for PATCH /api/applications/:id/status */
export const APPLICATION_STATUS_TRANSITIONS = {
  PENDING: ["UNDER_REVIEW", "SHORTLISTED", "REJECTED"],
  UNDER_REVIEW: ["SHORTLISTED", "INTERVIEW_SCHEDULED", "REJECTED"],
  SHORTLISTED: ["INTERVIEW_SCHEDULED", "SELECTED", "REJECTED"],
  INTERVIEW_SCHEDULED: ["SELECTED", "REJECTED"],
  REJECTED: [],
  SELECTED: [],
};

const EMPLOYMENT_STATUS_LABELS = Object.fromEntries(
  EMPLOYMENT_STATUS_OPTIONS.map((o) => [o.value, o.label]),
);

const NOTICE_PERIOD_LABELS = Object.fromEntries(
  NOTICE_PERIOD_OPTIONS.map((o) => [o.value, o.label]),
);

const STATUS_LABELS = Object.fromEntries(
  APPLICATION_STATUS_OPTIONS.map((o) => [o.value, o.label]),
);

export const formatEmploymentStatus = (value) => {
  if (!value) return "—";
  const key = String(value).trim().toUpperCase().replace(/[\s-]+/g, "_");
  return EMPLOYMENT_STATUS_LABELS[key] || String(value).trim();
};

export const formatNoticePeriod = (value) => {
  if (!value) return "—";
  const key = String(value).trim().toUpperCase().replace(/[\s-]+/g, "_");
  return NOTICE_PERIOD_LABELS[key] || String(value).trim();
};

export const formatApplicationStatus = (value) => {
  if (!value) return "Pending";
  const key = String(value).trim().toUpperCase().replace(/[\s-]+/g, "_");
  return STATUS_LABELS[key] || String(value).trim();
};

export const getAllowedApplicationTransitions = (currentStatus) => {
  const key = String(currentStatus || "").trim().toUpperCase();
  const allowed = APPLICATION_STATUS_TRANSITIONS[key] ?? [];
  return allowed.map((status) => ({
    value: status,
    label: formatApplicationStatus(status),
  }));
};

const normalizeStatusEnum = (raw) => {
  const upper = String(raw || "PENDING")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  if (STATUS_LABELS[upper]) return upper;
  if (["NEW", "SUBMITTED"].includes(upper)) return "PENDING";
  if (["REVIEWING", "IN_REVIEW", "REVIEWED"].includes(upper)) {
    return "UNDER_REVIEW";
  }
  if (["INTERVIEW", "INTERVIEWING"].includes(upper)) {
    return "INTERVIEW_SCHEDULED";
  }
  if (["HIRED", "OFFERED", "ACCEPTED"].includes(upper)) return "SELECTED";
  return upper || "PENDING";
};

const parseSkills = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item ?? "").trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parseSkills(parsed);
      } catch {
        // Fallback below
      }
    }
    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

export const normalizeApplication = (raw) => {
  if (!raw || typeof raw !== "object") return null;

  const jobId = raw.job_id ?? raw.jobId ?? raw.job?.id ?? null;
  const rawJobTitle = raw.job_title ?? raw.jobTitle ?? raw.job?.title ?? "";

  const resumeUrl = raw.resume_url ?? raw.resumeUrl ?? "";
  const additionalDocumentUrl =
    raw.additional_document_url ?? raw.additionalDocumentUrl ?? "";

  const fullName =
    raw.full_name ?? raw.fullName ?? raw.name ?? raw.applicant_name ?? "";

  return {
    id: raw.id ?? raw.application_id ?? raw._id,
    referenceId:
      raw.reference_id ??
      raw.referenceId ??
      raw.reference_code ??
      raw.referenceCode ??
      null,
    jobId,
    isGeneralApplication: jobId === null || jobId === undefined,
    jobTitle: rawJobTitle || (jobId ? `Job #${jobId}` : "General Application"),
    jobDepartment:
      raw.job_department ?? raw.jobDepartment ?? raw.job?.department ?? "",
    name: fullName,
    fullName,
    email: raw.email ?? raw.applicant_email ?? "",
    phone: raw.phone ?? raw.phone_number ?? "",
    currentLocation:
      raw.current_location ?? raw.currentLocation ?? raw.location ?? "",
    totalExperience:
      raw.total_experience !== undefined && raw.total_experience !== null
        ? raw.total_experience
        : raw.totalExperience !== undefined && raw.totalExperience !== null
          ? raw.totalExperience
          : raw.experience ?? "",
    relevantExperience:
      raw.relevant_experience !== undefined && raw.relevant_experience !== null
        ? raw.relevant_experience
        : raw.relevantExperience ?? "",
    currentEmploymentStatus:
      raw.current_employment_status ?? raw.currentEmploymentStatus ?? "",
    currentCompany: raw.current_company ?? raw.currentCompany ?? "",
    currentDesignation:
      raw.current_designation ?? raw.currentDesignation ?? "",
    currentCtc:
      raw.current_ctc !== undefined && raw.current_ctc !== null
        ? raw.current_ctc
        : raw.currentCtc ?? "",
    expectedCtc:
      raw.expected_ctc !== undefined && raw.expected_ctc !== null
        ? raw.expected_ctc
        : raw.expectedCtc ?? "",
    noticePeriod: raw.notice_period ?? raw.noticePeriod ?? "",
    highestQualification:
      raw.highest_qualification ?? raw.highestQualification ?? "",
    specialization: raw.specialization ?? "",
    collegeName: raw.college_name ?? raw.collegeName ?? "",
    graduationYear: raw.graduation_year ?? raw.graduationYear ?? "",
    cgpaOrPercentage: raw.cgpa_or_percentage ?? raw.cgpaOrPercentage ?? "",
    skills: parseSkills(raw.skills),
    linkedinUrl: raw.linkedin_url ?? raw.linkedinUrl ?? "",
    githubUrl: raw.github_url ?? raw.githubUrl ?? "",
    portfolioUrl: raw.portfolio_url ?? raw.portfolioUrl ?? "",
    privacyConsent: Boolean(
      raw.privacy_consent === true ||
        raw.privacy_consent === 1 ||
        raw.privacy_consent === "true" ||
        raw.privacyConsent === true,
    ),
    hasResume: Boolean(raw.has_resume ?? resumeUrl),
    resumeUrl: typeof resumeUrl === "string" ? resumeUrl.trim() : "",
    hasAdditionalDocument: Boolean(
      raw.has_additional_document ?? additionalDocumentUrl,
    ),
    additionalDocumentUrl:
      typeof additionalDocumentUrl === "string"
        ? additionalDocumentUrl.trim()
        : "",
    coverLetter: raw.cover_letter ?? raw.coverLetter ?? "",
    status: normalizeStatusEnum(raw.status),
    createdAt: raw.created_at ?? raw.createdAt ?? raw.applied_at ?? null,
    updatedAt: raw.updated_at ?? raw.updatedAt ?? null,
  };
};

export const normalizeNote = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const text = String(
    raw.note ?? raw.content ?? raw.message ?? raw.text ?? "",
  ).trim();
  if (!text) return null;

  return {
    id: raw.id ?? raw.note_id ?? raw._id ?? `${raw.created_at || Date.now()}`,
    note: text,
    authorName:
      raw.admin_name ??
      raw.author_name ??
      raw.created_by_name ??
      raw.admin?.name ??
      raw.admin?.email ??
      "Admin",
    createdAt: raw.created_at ?? raw.createdAt ?? null,
  };
};

const extractApplicationId = (payload) => {
  if (!payload || typeof payload !== "object") return null;

  const candidates = [
    payload.data?.applicationId,
    payload.data?.application_id,
    payload.data?.reference_id,
    payload.data?.id,
    payload.applicationId,
    payload.application_id,
    payload.reference_id,
    payload.id,
  ];

  const found = candidates.find(
    (val) => val !== undefined && val !== null && String(val).trim() !== "",
  );

  return found !== undefined ? String(found).trim() : null;
};

/* ---------------- PUBLIC SUBMISSION (POST /api/applications) ---------------- */

export const submitJobApplication = async (fields, { signal = undefined } = {}) => {
  const toOptionalString = (value) => {
    if (value === undefined || value === null) return null;
    const trimmed = String(value).trim();
    return trimmed !== "" ? trimmed : null;
  };

  const toOptionalNumber = (value) => {
    if (value === undefined || value === null || String(value).trim() === "") {
      return null;
    }
    const num = Number(value);
    return Number.isFinite(num) ? num : null;
  };

  const cleanedSkills = Array.isArray(fields.skills)
    ? fields.skills.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const canonicalResumeUrl =
    normalizeGoogleDriveUrl(fields.resume_url, { allowFolders: false }) ||
    String(fields.resume_url || "").trim();
  const rawAdditionalUrl = toOptionalString(fields.additional_document_url);
  const canonicalAdditionalUrl = rawAdditionalUrl
    ? normalizeGoogleDriveUrl(rawAdditionalUrl, { allowFolders: true }) ||
      rawAdditionalUrl
    : null;

  const body = {
    full_name: fields.full_name.trim(),
    email: fields.email.trim(),
    phone: fields.phone.trim(),
    current_location: fields.current_location.trim(),
    linkedin_url: toOptionalString(fields.linkedin_url),
    github_url: toOptionalString(fields.github_url),
    portfolio_url: toOptionalString(fields.portfolio_url),
    total_experience: Number(fields.total_experience),
    relevant_experience: Number(fields.relevant_experience),
    current_employment_status: fields.current_employment_status.trim(),
    current_company: toOptionalString(fields.current_company),
    current_designation: toOptionalString(fields.current_designation),
    current_ctc: toOptionalNumber(fields.current_ctc),
    expected_ctc: Number(fields.expected_ctc),
    notice_period: fields.notice_period.trim(),
    highest_qualification: fields.highest_qualification.trim(),
    specialization: fields.specialization.trim(),
    college_name: fields.college_name.trim(),
    graduation_year: Number(fields.graduation_year),
    cgpa_or_percentage: toOptionalString(fields.cgpa_or_percentage),
    skills: cleanedSkills,
    resume_url: canonicalResumeUrl,
    additional_document_url: canonicalAdditionalUrl,
    cover_letter: toOptionalString(fields.cover_letter),
    privacy_consent: Boolean(fields.privacy_consent),
  };

  if (
    fields.job_id !== undefined &&
    fields.job_id !== null &&
    String(fields.job_id).trim() !== ""
  ) {
    body.job_id = Number(fields.job_id);
  }

  const responsePayload = await apiRequest(API_ENDPOINTS.applications, {
    method: "POST",
    body,
    signal,
  });

  return {
    referenceId: extractApplicationId(responsePayload),
    status: responsePayload?.data?.status || "PENDING",
    message:
      (typeof responsePayload?.message === "string" &&
        responsePayload.message.trim()) ||
      "Application submitted successfully. Our recruitment team will review your profile soon.",
    data: responsePayload,
  };
};

/* ---------------- ADMIN ENDPOINTS (HttpOnly Cookie Auth) ---------------- */

export const getAdminApplications = async (
  {
    jobId,
    status,
    employmentStatus,
    noticePeriod,
    search,
    date,
    dateFrom,
    dateTo,
    sortBy,
    sortOrder,
    page,
    limit,
  } = {},
  signal,
) => {
  const payload = await apiRequest(API_ENDPOINTS.adminApplications, {
    method: "GET",
    withCredentials: true,
    query: {
      job_id: jobId || undefined,
      status: status && status !== "all" ? status : undefined,
      current_employment_status:
        employmentStatus && employmentStatus !== "all"
          ? employmentStatus
          : undefined,
      notice_period:
        noticePeriod && noticePeriod !== "all" ? noticePeriod : undefined,
      search,
      date: date || undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
      sort_by: sortBy,
      sort_order: sortOrder,
      page,
      limit,
    },
    signal,
  });

  const rawList = Array.isArray(payload)
    ? payload
    : payload?.applications ||
      payload?.data?.applications ||
      payload?.data?.items ||
      payload?.data ||
      payload?.items ||
      [];

  const items = Array.isArray(rawList)
    ? rawList.map(normalizeApplication).filter(Boolean)
    : [];

  const meta =
    payload?.pagination || payload?.meta || payload?.data?.pagination || null;
  const total = Number(meta?.total ?? payload?.total ?? items.length);
  const currentPage = Number(meta?.page ?? payload?.page ?? 1);
  const limitVal = Number(meta?.limit ?? payload?.limit ?? items.length);
  const explicitTotalPages = Number(
    meta?.totalPages ??
      meta?.total_pages ??
      payload?.totalPages ??
      payload?.total_pages ??
      0,
  );
  const totalPages = Math.max(
    1,
    explicitTotalPages > 0
      ? explicitTotalPages
      : limitVal > 0 && total > limitVal
        ? Math.ceil(total / limitVal)
        : 1,
  );

  return {
    items,
    pagination: {
      page: currentPage,
      total,
      totalPages,
      hasBackendPagination:
        Boolean(meta) || explicitTotalPages > 1 || total > items.length,
    },
  };
};

export const getAdminApplicationById = async (id, signal) => {
  const payload = await apiRequest(API_ENDPOINTS.adminApplicationById(id), {
    method: "GET",
    withCredentials: true,
    signal,
  });

  const rawItem =
    payload?.application || payload?.data?.application || payload?.data || payload;
  return normalizeApplication(rawItem);
};

export const updateAdminApplicationStatus = async (id, status) => {
  const payload = await apiRequest(API_ENDPOINTS.adminApplicationStatus(id), {
    method: "PATCH",
    withCredentials: true,
    body: { status },
  });

  const rawItem =
    payload?.application || payload?.data?.application || payload?.data || payload;
  return normalizeApplication(rawItem);
};

export const getApplicationNotes = async (id, signal) => {
  const payload = await apiRequest(API_ENDPOINTS.adminApplicationNotes(id), {
    method: "GET",
    withCredentials: true,
    signal,
  });

  const rawList = Array.isArray(payload)
    ? payload
    : payload?.notes || payload?.data?.notes || payload?.data || [];

  return Array.isArray(rawList)
    ? rawList.map(normalizeNote).filter(Boolean)
    : [];
};

export const addApplicationNote = async (id, noteText) => {
  const trimmed = String(noteText || "").trim();
  const payload = await apiRequest(API_ENDPOINTS.adminApplicationNotes(id), {
    method: "POST",
    withCredentials: true,
    body: { note: trimmed },
  });

  const rawNote =
    payload?.note && typeof payload.note === "object"
      ? payload.note
      : payload?.data?.note && typeof payload.data.note === "object"
        ? payload.data.note
        : payload?.data || payload;

  return normalizeNote(rawNote);
};
