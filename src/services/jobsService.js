/* ==========================================================================
   JOBS SERVICE (PUBLIC + ADMIN)
   Public:
     GET    /api/jobs
     GET    /api/jobs/:id
   Admin (HttpOnly cookie `cms_admin_token` via credentials: "include"):
     GET    /api/jobs/admin/all
     GET    /api/jobs/admin/:id
     POST   /api/jobs
     PUT    /api/jobs/:id
     DELETE /api/jobs/:id
     PATCH  /api/jobs/:id/publish   (DRAFT -> PUBLISHED)
     PATCH  /api/jobs/:id/close     (PUBLISHED -> CLOSED)
   ========================================================================== */

import { ApiError, apiRequest } from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";

export const EMPLOYMENT_TYPE_OPTIONS = [
  { value: "FULL_TIME", label: "Full-Time" },
  { value: "PART_TIME", label: "Part-Time" },
  { value: "INTERNSHIP", label: "Internship" },
  { value: "CONTRACT", label: "Contract" },
];

export const JOB_STATUS_OPTIONS = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "CLOSED", label: "Closed" },
];

const EMPLOYMENT_LABELS = {
  FULL_TIME: "Full-Time",
  PART_TIME: "Part-Time",
  INTERNSHIP: "Internship",
  CONTRACT: "Contract",
};

const STATUS_LABELS = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  CLOSED: "Closed",
};

export const formatEmploymentType = (value) => {
  if (!value) return "";
  const key = String(value).trim().toUpperCase().replace(/[\s-]+/g, "_");
  return EMPLOYMENT_LABELS[key] || String(value).trim();
};

export const formatJobStatus = (value) => {
  if (!value) return "Draft";
  const key = String(value).trim().toUpperCase();
  return STATUS_LABELS[key] || String(value).trim();
};

const normalizeEmploymentTypeEnum = (value) => {
  if (!value) return "FULL_TIME";
  const upper = String(value).trim().toUpperCase().replace(/[\s-]+/g, "_");
  if (EMPLOYMENT_LABELS[upper]) return upper;
  if (upper.includes("INTERN")) return "INTERNSHIP";
  if (upper.includes("PART")) return "PART_TIME";
  if (upper.includes("CONTRACT") || upper.includes("FREELANCE")) return "CONTRACT";
  if (upper.includes("FULL")) return "FULL_TIME";
  return upper;
};

const parseStringList = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((item) =>
        typeof item === "string" ? item.trim() : String(item ?? "").trim(),
      )
      .filter(Boolean);
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];

    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parseStringList(parsed);
      } catch {
        // Fallback to line/comma split
      }
    }

    const separator = trimmed.includes("\n") ? /\r?\n/ : ",";
    return trimmed
      .split(separator)
      .map((item) => item.replace(/^[-•*]\s*/, "").trim())
      .filter(Boolean);
  }

  return [];
};

const normalizeJobStatusEnum = (raw) => {
  if (
    raw.status !== undefined &&
    raw.status !== null &&
    String(raw.status).trim() !== ""
  ) {
    const upper = String(raw.status).trim().toUpperCase();
    if (["PUBLISHED", "ACTIVE", "OPEN", "LIVE"].includes(upper)) {
      return "PUBLISHED";
    }
    if (["DRAFT", "UNPUBLISHED"].includes(upper)) return "DRAFT";
    if (["CLOSED", "ARCHIVED", "INACTIVE", "PAUSED", "FILLED"].includes(upper)) {
      return "CLOSED";
    }
    return upper;
  }

  return "PUBLISHED";
};

const parseOptionalNumber = (value) => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const formatSalaryRange = (raw, salaryMin, salaryMax) => {
  const direct =
    raw.salary ?? raw.salary_range ?? raw.salaryRange ?? raw.compensation ?? "";

  if (direct !== null && direct !== undefined && String(direct).trim() !== "") {
    return String(direct).trim();
  }

  const currency = raw.salary_currency ?? raw.salaryCurrency ?? "";
  const fmt = (n) =>
    Number.isFinite(n) ? n.toLocaleString("en-IN") : String(n);
  const prefix = currency ? `${currency} ` : "";

  if (salaryMin !== null && salaryMax !== null) {
    return `${prefix}${fmt(salaryMin)} – ${prefix}${fmt(salaryMax)}`;
  }
  if (salaryMin !== null) {
    return `From ${prefix}${fmt(salaryMin)}`;
  }
  if (salaryMax !== null) {
    return `Up to ${prefix}${fmt(salaryMax)}`;
  }
  return "";
};

const createExcerpt = (text, maxLength = 175) => {
  if (!text) return "";
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trimEnd()}…`;
};

export const normalizeJob = (raw) => {
  if (!raw || typeof raw !== "object") return null;

  const id = raw.id ?? raw.job_id ?? raw._id ?? null;
  const slug = raw.slug ? String(raw.slug).trim() : "";
  const routeId = id !== null && id !== undefined ? String(id) : slug;

  const title = String(raw.title ?? raw.job_title ?? "").trim();
  if (!title && !routeId) return null;

  const department = String(
    raw.department ?? raw.department_name ?? raw.category ?? "",
  ).trim();
  const category = String(
    raw.category ?? raw.department ?? raw.department_name ?? "General",
  ).trim();

  const rawEmpType =
    raw.employment_type ?? raw.employmentType ?? raw.job_type ?? raw.type ?? "";
  const employmentTypeEnum = rawEmpType
    ? normalizeEmploymentTypeEnum(rawEmpType)
    : "FULL_TIME";
  const employmentTypeLabel = rawEmpType
    ? formatEmploymentType(employmentTypeEnum)
    : "";

  const workMode = String(raw.work_mode ?? raw.workMode ?? "").trim();
  const location = String(
    raw.location ?? raw.job_location ?? raw.city ?? workMode ?? "",
  ).trim();

  const description = String(
    raw.description ??
      raw.full_description ??
      raw.fullDescription ??
      raw.overview ??
      raw.summary ??
      "",
  ).trim();

  const shortDescription = String(
    raw.short_description ??
      raw.shortDescription ??
      raw.summary ??
      createExcerpt(description),
  ).trim();

  const experience = String(
    raw.experience ??
      raw.experience_level ??
      raw.experienceLevel ??
      raw.experience_required ??
      "",
  ).trim();

  const salaryMin = parseOptionalNumber(
    raw.salary_min ?? raw.salaryMin ?? raw.min_salary,
  );
  const salaryMax = parseOptionalNumber(
    raw.salary_max ?? raw.salaryMax ?? raw.max_salary,
  );

  const publishedAt =
    raw.published_at ??
    raw.publishedAt ??
    raw.date_posted ??
    raw.datePosted ??
    raw.created_at ??
    raw.createdAt ??
    null;

  const deadline =
    raw.deadline ??
    raw.application_deadline ??
    raw.applicationDeadline ??
    raw.closing_date ??
    raw.expires_at ??
    null;

  const status = normalizeJobStatusEnum(raw);

  return {
    id,
    slug,
    routeId,
    title,
    department: department || category,
    category,
    employmentType: employmentTypeLabel || employmentTypeEnum,
    employmentTypeEnum,
    workMode,
    location,
    experience,
    salaryMin,
    salaryMax,
    salary: formatSalaryRange(raw, salaryMin, salaryMax),
    shortDescription,
    description,
    responsibilities: parseStringList(raw.responsibilities),
    requirements: parseStringList(raw.requirements ?? raw.qualifications),
    niceToHave: parseStringList(
      raw.nice_to_have ?? raw.niceToHave ?? raw.preferred_qualifications,
    ),
    skills: parseStringList(
      raw.skills ?? raw.required_skills ?? raw.requiredSkills ?? raw.tags,
    ),
    publishedAt,
    deadline,
    applicationDeadline: deadline,
    applicationsCount: Number(
      raw.applications_count ?? raw.applicationsCount ?? raw.applicant_count ?? 0,
    ),
    status,
    isPublished: status === "PUBLISHED",
    createdAt: raw.created_at ?? raw.createdAt ?? null,
    updatedAt: raw.updated_at ?? raw.updatedAt ?? null,
  };
};

const extractPagination = (payload, fallbackCount) => {
  if (!payload || Array.isArray(payload) || typeof payload !== "object") {
    return {
      page: 1,
      limit: fallbackCount,
      total: fallbackCount,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
      hasBackendPagination: false,
    };
  }

  const meta =
    payload.pagination ||
    payload.meta ||
    payload.data?.pagination ||
    payload.data?.meta ||
    null;

  const page = Number(
    meta?.page ?? meta?.currentPage ?? meta?.current_page ?? payload.page ?? 1,
  );
  const limit = Number(
    meta?.limit ??
      meta?.perPage ??
      meta?.per_page ??
      payload.limit ??
      fallbackCount,
  );
  const total = Number(
    meta?.total ??
      meta?.totalItems ??
      meta?.total_items ??
      payload.total ??
      fallbackCount,
  );
  const explicitTotalPages = Number(
    meta?.totalPages ??
      meta?.total_pages ??
      meta?.lastPage ??
      meta?.last_page ??
      payload.totalPages ??
      payload.total_pages ??
      0,
  );

  const computedTotalPages =
    explicitTotalPages > 0
      ? explicitTotalPages
      : limit > 0 && total > limit
        ? Math.ceil(total / limit)
        : 1;

  const hasBackendPagination =
    Boolean(meta) ||
    explicitTotalPages > 1 ||
    (payload.total !== undefined && Number(payload.total) > fallbackCount);

  return {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    limit: Number.isFinite(limit) && limit > 0 ? limit : fallbackCount,
    total: Number.isFinite(total) && total >= 0 ? total : fallbackCount,
    totalPages: Math.max(1, computedTotalPages),
    hasNextPage: Boolean(meta?.hasNextPage ?? page < computedTotalPages),
    hasPrevPage: Boolean(meta?.hasPrevPage ?? page > 1),
    hasBackendPagination,
  };
};

const extractRawList = (payload) =>
  Array.isArray(payload)
    ? payload
    : payload?.jobs ||
      payload?.data?.jobs ||
      payload?.data?.items ||
      payload?.data ||
      payload?.items ||
      [];

/* Exact POST /api/jobs & PUT /api/jobs/:id contract:
   { title, department, description, requirements?, responsibilities?,
     location, employment_type?, experience?, salary_min?, salary_max?,
     deadline?, status? } */
const toAdminJobPayload = (jobData) => {
  const toText = (val) =>
    Array.isArray(val) ? val.filter(Boolean).join("\n") : String(val || "").trim();

  const payload = {
    title: jobData.title.trim(),
    department: jobData.department.trim(),
    description: jobData.description.trim(),
    location: jobData.location.trim(),
    employment_type: jobData.employmentType,
    status: jobData.status,
  };

  const responsibilities = toText(jobData.responsibilities);
  if (responsibilities) payload.responsibilities = responsibilities;

  const requirements = toText(jobData.requirements);
  if (requirements) payload.requirements = requirements;

  if (jobData.experience && jobData.experience.trim()) {
    payload.experience = jobData.experience.trim();
  }

  if (
    jobData.salaryMin !== "" &&
    jobData.salaryMin !== null &&
    jobData.salaryMin !== undefined
  ) {
    payload.salary_min = Number(jobData.salaryMin);
  }

  if (
    jobData.salaryMax !== "" &&
    jobData.salaryMax !== null &&
    jobData.salaryMax !== undefined
  ) {
    payload.salary_max = Number(jobData.salaryMax);
  }

  if (jobData.deadline) {
    payload.deadline = String(jobData.deadline).trim();
  }

  return payload;
};

/* ---------------- PUBLIC ENDPOINTS ---------------- */

export const getPublicJobs = async (
  {
    page,
    limit,
    search,
    department,
    employmentType,
    location,
    sortBy,
    sortOrder,
  } = {},
  signal,
) => {
  const payload = await apiRequest(API_ENDPOINTS.jobs, {
    method: "GET",
    query: {
      page,
      limit,
      search,
      department: department && department !== "all" ? department : undefined,
      employment_type:
        employmentType && employmentType !== "all" ? employmentType : undefined,
      location: location && location !== "all" ? location : undefined,
      sort_by: sortBy,
      sort_order: sortOrder,
    },
    signal,
  });

  const normalized = extractRawList(payload)
    .map(normalizeJob)
    .filter((job) => job && job.isPublished);

  return {
    jobs: normalized,
    pagination: extractPagination(payload, normalized.length),
  };
};

export const getPublicJobById = async (id, signal) => {
  const payload = await apiRequest(API_ENDPOINTS.jobById(id), {
    method: "GET",
    signal,
  });

  const rawItem =
    payload?.job || payload?.data?.job || payload?.data || payload;
  const job = normalizeJob(rawItem);

  if (!job || !job.isPublished) {
    throw new ApiError("The requested job opening could not be found.", {
      status: 404,
      code: "NOT_FOUND",
    });
  }

  return job;
};

/* ---------------- ADMIN ENDPOINTS (HttpOnly Cookie Auth) ---------------- */

export const getAdminJobs = async (
  {
    page,
    limit,
    status,
    department,
    employmentType,
    location,
    search,
    sortBy,
    sortOrder,
  } = {},
  signal,
) => {
  const payload = await apiRequest(API_ENDPOINTS.adminJobsAll, {
    method: "GET",
    withCredentials: true,
    query: {
      page,
      limit,
      status: status && status !== "all" ? status : undefined,
      department: department && department !== "all" ? department : undefined,
      employment_type:
        employmentType && employmentType !== "all" ? employmentType : undefined,
      location: location && location !== "all" ? location : undefined,
      search,
      sort_by: sortBy,
      sort_order: sortOrder,
    },
    signal,
  });

  const jobs = extractRawList(payload).map(normalizeJob).filter(Boolean);
  return {
    jobs,
    pagination: extractPagination(payload, jobs.length),
  };
};

export const getAdminJobById = async (id, signal) => {
  const payload = await apiRequest(API_ENDPOINTS.adminJobById(id), {
    method: "GET",
    withCredentials: true,
    signal,
  });

  const rawItem =
    payload?.job || payload?.data?.job || payload?.data || payload;
  return normalizeJob(rawItem);
};

export const createAdminJob = async (jobData) => {
  const payload = await apiRequest(API_ENDPOINTS.createJob, {
    method: "POST",
    withCredentials: true,
    body: toAdminJobPayload(jobData),
  });

  const rawItem =
    payload?.job || payload?.data?.job || payload?.data || payload;
  return normalizeJob(rawItem);
};

export const updateAdminJob = async (id, jobData) => {
  const payload = await apiRequest(API_ENDPOINTS.updateJob(id), {
    method: "PUT",
    withCredentials: true,
    body: toAdminJobPayload(jobData),
  });

  const rawItem =
    payload?.job || payload?.data?.job || payload?.data || payload;
  return normalizeJob(rawItem);
};

export const publishAdminJob = async (id) => {
  const payload = await apiRequest(API_ENDPOINTS.publishJob(id), {
    method: "PATCH",
    withCredentials: true,
  });

  const rawItem =
    payload?.job || payload?.data?.job || payload?.data || payload;
  return normalizeJob(rawItem);
};

export const closeAdminJob = async (id) => {
  const payload = await apiRequest(API_ENDPOINTS.closeJob(id), {
    method: "PATCH",
    withCredentials: true,
  });

  const rawItem =
    payload?.job || payload?.data?.job || payload?.data || payload;
  return normalizeJob(rawItem);
};

export const deleteAdminJob = async (id) => {
  const payload = await apiRequest(API_ENDPOINTS.deleteJob(id), {
    method: "DELETE",
    withCredentials: true,
  });

  const data = payload?.data || payload || {};
  return {
    deletedJobId: data.deletedJobId ?? id,
    preservedApplications: Number(data.preservedApplications ?? 0),
  };
};
