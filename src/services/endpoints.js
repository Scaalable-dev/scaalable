/* ==========================================================================
   CAREERS & ADMIN API ENDPOINTS
   Single source of truth — paths are resolved against VITE_API_BASE_URL
   (e.g. http://localhost:5000/api).
   ========================================================================== */

export const API_ENDPOINTS = {
  // System Health Checks
  health: "/api/health",
  healthDb: "/api/health/db",

  // Public Careers, Applications & Contact Queries
  jobs: "/api/jobs",
  jobById: (id) => `/api/jobs/${encodeURIComponent(id)}`,
  applications: "/api/applications",
  publicQueries: "/api/queries",

  // Admin Authentication (HttpOnly cookie `cms_admin_token`)
  adminLogin: "/api/admin/login",
  adminLogout: "/api/admin/logout",
  adminMe: "/api/admin/me",

  // Admin Dashboard Overview
  adminDashboard: "/api/admin/dashboard",

  // Admin Jobs Management
  adminJobsAll: "/api/jobs/admin/all",
  adminJobById: (id) => `/api/jobs/admin/${encodeURIComponent(id)}`,
  createJob: "/api/jobs",
  updateJob: (id) => `/api/jobs/${encodeURIComponent(id)}`,
  deleteJob: (id) => `/api/jobs/${encodeURIComponent(id)}`,
  publishJob: (id) => `/api/jobs/${encodeURIComponent(id)}/publish`,
  closeJob: (id) => `/api/jobs/${encodeURIComponent(id)}/close`,

  // Admin Applications Management
  adminApplications: "/api/applications",
  adminApplicationById: (id) => `/api/applications/${encodeURIComponent(id)}`,
  adminApplicationStatus: (id) =>
    `/api/applications/${encodeURIComponent(id)}/status`,
  adminApplicationNotes: (id) =>
    `/api/applications/${encodeURIComponent(id)}/notes`,
  adminApplicationResume: (id) =>
    `/api/applications/${encodeURIComponent(id)}/resume`,
  adminApplicationDocument: (id) =>
    `/api/applications/${encodeURIComponent(id)}/document`,

  // Admin Contact Queries Management
  adminQueries: "/api/queries",
  adminQueryById: (id) => `/api/queries/${encodeURIComponent(id)}`,
  adminQueryStatus: (id) => `/api/queries/${encodeURIComponent(id)}/status`,
};
