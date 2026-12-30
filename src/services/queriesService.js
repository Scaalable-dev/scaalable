/* ==========================================================================
   CONTACT QUERIES SERVICE (PUBLIC + ADMIN)
   Public:
     POST   /api/queries              (JSON: { name, email, subject, message })
   Admin (HttpOnly cookie `cms_admin_token` via credentials: "include"):
     GET    /api/queries
     GET    /api/queries/:id
     PATCH  /api/queries/:id/status
     DELETE /api/queries/:id
   ========================================================================== */

import { apiRequest } from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";

export const QUERY_STATUS_OPTIONS = [
  { value: "NEW", label: "New" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
];

/* Exact backend state machine for PATCH /api/queries/:id/status */
export const QUERY_STATUS_TRANSITIONS = {
  NEW: ["IN_PROGRESS", "RESOLVED", "CLOSED"],
  IN_PROGRESS: ["RESOLVED", "CLOSED"],
  RESOLVED: ["IN_PROGRESS", "CLOSED"],
  CLOSED: [],
};

const QUERY_STATUS_LABELS = Object.fromEntries(
  QUERY_STATUS_OPTIONS.map((o) => [o.value, o.label]),
);

export const formatQueryStatus = (value) => {
  if (!value) return "New";
  const key = String(value).trim().toUpperCase().replace(/[\s-]+/g, "_");
  return QUERY_STATUS_LABELS[key] || String(value).trim();
};

export const getAllowedQueryTransitions = (currentStatus) => {
  const key = String(currentStatus || "").trim().toUpperCase();
  const allowed = QUERY_STATUS_TRANSITIONS[key] ?? [];
  return allowed.map((status) => ({
    value: status,
    label: formatQueryStatus(status),
  }));
};

const normalizeQueryStatusEnum = (raw) => {
  const upper = String(raw || "NEW")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  if (QUERY_STATUS_LABELS[upper]) return upper;
  if (["PENDING", "OPEN", "UNREAD"].includes(upper)) return "NEW";
  if (["WORKING", "REVIEWING", "ACTIVE"].includes(upper)) return "IN_PROGRESS";
  if (["DONE", "REPLIED", "ANSWERED"].includes(upper)) return "RESOLVED";
  if (["ARCHIVED"].includes(upper)) return "CLOSED";
  return upper || "NEW";
};

export const normalizeQuery = (raw) => {
  if (!raw || typeof raw !== "object") return null;

  return {
    id: raw.id ?? raw.query_id ?? raw._id,
    name: raw.name ?? raw.full_name ?? raw.fullName ?? "Unknown Sender",
    email: raw.email ?? raw.business_email ?? "",
    phone: raw.phone ?? raw.phone_number ?? "",
    company: raw.company ?? raw.company_name ?? "",
    subject:
      raw.subject ??
      raw.service ??
      raw.service_required ??
      raw.topic ??
      "General Inquiry",
    message: raw.message ?? raw.description ?? raw.project_description ?? "",
    status: normalizeQueryStatusEnum(raw.status),
    createdAt: raw.created_at ?? raw.createdAt ?? raw.submitted_at ?? null,
    updatedAt: raw.updated_at ?? raw.updatedAt ?? null,
  };
};

/* ---------------- PUBLIC SUBMISSION (POST /api/queries) ---------------- */

export const submitPublicQuery = async ({ name, email, subject, message }) => {
  const payload = await apiRequest(API_ENDPOINTS.publicQueries, {
    method: "POST",
    body: {
      name: String(name || "").trim(),
      email: String(email || "").trim(),
      subject: String(subject || "").trim(),
      message: String(message || "").trim(),
    },
  });

  const rawQuery = payload?.data?.query || payload?.query || payload?.data || payload;
  return {
    query: normalizeQuery(rawQuery),
    message:
      (typeof payload?.message === "string" && payload.message.trim()) ||
      "Your inquiry has been submitted successfully.",
  };
};

/* ---------------- ADMIN ENDPOINTS (HttpOnly Cookie Auth) ---------------- */

export const getAdminQueries = async (
  { status, search, name, email, date, dateFrom, dateTo, sortBy, sortOrder, page, limit } = {},
  signal,
) => {
  const payload = await apiRequest(API_ENDPOINTS.adminQueries, {
    method: "GET",
    withCredentials: true,
    query: {
      status: status && status !== "all" ? status : undefined,
      search,
      name,
      email,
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
    : payload?.queries ||
      payload?.data?.queries ||
      payload?.data?.items ||
      payload?.data ||
      payload?.items ||
      [];

  const items = Array.isArray(rawList)
    ? rawList.map(normalizeQuery).filter(Boolean)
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

export const getAdminQueryById = async (id, signal) => {
  const payload = await apiRequest(API_ENDPOINTS.adminQueryById(id), {
    method: "GET",
    withCredentials: true,
    signal,
  });

  const rawItem =
    payload?.query || payload?.data?.query || payload?.data || payload;
  return normalizeQuery(rawItem);
};

export const updateAdminQueryStatus = async (id, status) => {
  const payload = await apiRequest(API_ENDPOINTS.adminQueryStatus(id), {
    method: "PATCH",
    withCredentials: true,
    body: { status },
  });

  const rawItem =
    payload?.query || payload?.data?.query || payload?.data || payload;
  return normalizeQuery(rawItem);
};

export const deleteAdminQuery = async (id) => {
  const payload = await apiRequest(API_ENDPOINTS.adminQueryById(id), {
    method: "DELETE",
    withCredentials: true,
  });

  return {
    deletedQueryId: payload?.data?.deletedQueryId ?? id,
  };
};
