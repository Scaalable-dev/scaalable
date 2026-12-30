/* ==========================================================================
   ADMIN DASHBOARD SERVICE
   Endpoint: GET /api/admin/dashboard (HttpOnly cookie auth via credentials: "include")
   Supports nested, flat snake_case/camelCase, and status-map backend formats
   while preserving exact database counts (never fabricates fake numbers).
   ========================================================================== */

import { apiRequest } from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";
import { normalizeJob } from "./jobsService";
import { normalizeApplication } from "./applicationsService";
import { normalizeQuery } from "./queriesService";

const toCount = (...candidates) => {
  for (const val of candidates) {
    if (val !== undefined && val !== null && val !== "") {
      const num = Number(val);
      if (Number.isFinite(num)) return num;
    }
  }
  return 0;
};

const pickArray = (...candidates) => {
  for (const val of candidates) {
    if (Array.isArray(val)) return val;
  }
  return [];
};

export const normalizeDashboardPayload = (payload) => {
  const root = payload?.data && typeof payload.data === "object" ? payload.data : payload || {};
  const statsRoot = root.stats || root.statistics || root.summary || root;

  const jobStats =
    statsRoot.jobs || statsRoot.job_stats || statsRoot.jobStats || {};
  const appStats =
    statsRoot.applications ||
    statsRoot.application_stats ||
    statsRoot.applicationStats ||
    {};
  const queryStats =
    statsRoot.queries ||
    statsRoot.contact_queries ||
    statsRoot.query_stats ||
    statsRoot.queryStats ||
    {};

  const recentRoot = root.recent || root.recent_activity || root.recentActivity || root;

  const jobs = {
    total: toCount(
      jobStats.total,
      jobStats.total_jobs,
      statsRoot.total_jobs,
      statsRoot.totalJobs,
    ),
    published: toCount(
      jobStats.published,
      jobStats.PUBLISHED,
      jobStats.published_jobs,
      statsRoot.published_jobs,
      statsRoot.publishedJobs,
    ),
    draft: toCount(
      jobStats.draft,
      jobStats.DRAFT,
      jobStats.draft_jobs,
      statsRoot.draft_jobs,
      statsRoot.draftJobs,
    ),
    closed: toCount(
      jobStats.closed,
      jobStats.CLOSED,
      jobStats.closed_jobs,
      statsRoot.closed_jobs,
      statsRoot.closedJobs,
    ),
  };

  const applications = {
    total: toCount(
      appStats.total,
      appStats.total_applications,
      statsRoot.total_applications,
      statsRoot.totalApplications,
    ),
    pending: toCount(
      appStats.pending,
      appStats.PENDING,
      appStats.pending_applications,
      statsRoot.pending_applications,
      statsRoot.pendingApplications,
    ),
    underReview: toCount(
      appStats.under_review,
      appStats.underReview,
      appStats.UNDER_REVIEW,
      appStats.under_review_applications,
      statsRoot.under_review_applications,
      statsRoot.underReviewApplications,
    ),
    shortlisted: toCount(
      appStats.shortlisted,
      appStats.SHORTLISTED,
      appStats.shortlisted_applications,
      statsRoot.shortlisted_applications,
      statsRoot.shortlistedApplications,
    ),
    interviewScheduled: toCount(
      appStats.interview_scheduled,
      appStats.interviewScheduled,
      appStats.INTERVIEW_SCHEDULED,
      appStats.interview_scheduled_applications,
      statsRoot.interview_scheduled_applications,
      statsRoot.interviewScheduledApplications,
    ),
    rejected: toCount(
      appStats.rejected,
      appStats.REJECTED,
      appStats.rejected_applications,
      statsRoot.rejected_applications,
      statsRoot.rejectedApplications,
    ),
    selected: toCount(
      appStats.selected,
      appStats.SELECTED,
      appStats.selected_applications,
      statsRoot.selected_applications,
      statsRoot.selectedApplications,
    ),
  };

  const queries = {
    total: toCount(
      queryStats.total,
      queryStats.total_queries,
      statsRoot.total_queries,
      statsRoot.totalQueries,
    ),
    new: toCount(
      queryStats.new,
      queryStats.NEW,
      queryStats.new_queries,
      statsRoot.new_queries,
      statsRoot.newQueries,
    ),
    inProgress: toCount(
      queryStats.in_progress,
      queryStats.inProgress,
      queryStats.IN_PROGRESS,
      queryStats.in_progress_queries,
      statsRoot.in_progress_queries,
      statsRoot.inProgressQueries,
    ),
    resolved: toCount(
      queryStats.resolved,
      queryStats.RESOLVED,
      queryStats.resolved_queries,
      statsRoot.resolved_queries,
      statsRoot.resolvedQueries,
    ),
    closed: toCount(
      queryStats.closed,
      queryStats.CLOSED,
      queryStats.closed_queries,
      statsRoot.closed_queries,
      statsRoot.closedQueries,
    ),
  };

  const rawApplications = pickArray(
    recentRoot.applications,
    recentRoot.recent_applications,
    recentRoot.recentApplications,
    recentRoot.latest_applications,
    recentRoot.latestApplications,
    root.recent_applications,
    root.recentApplications,
    root.latest_applications,
  );

  const rawQueries = pickArray(
    recentRoot.queries,
    recentRoot.contact_queries,
    recentRoot.recent_queries,
    recentRoot.recentQueries,
    recentRoot.latest_queries,
    recentRoot.latestQueries,
    root.recent_queries,
    root.recentQueries,
    root.latest_queries,
  );

  const rawPublishedJobs = pickArray(
    recentRoot.published_jobs,
    recentRoot.publishedJobs,
    recentRoot.recent_published_jobs,
    recentRoot.recentPublishedJobs,
    recentRoot.latest_published_jobs,
    recentRoot.latestPublishedJobs,
    recentRoot.jobs,
    recentRoot.recent_jobs,
    recentRoot.recentJobs,
    root.recent_published_jobs,
    root.recentPublishedJobs,
    root.latest_published_jobs,
    root.recent_jobs,
  );

  return {
    jobs,
    applications,
    queries,
    recent: {
      applications: rawApplications
        .map(normalizeApplication)
        .filter(Boolean)
        .slice(0, 5),
      queries: rawQueries.map(normalizeQuery).filter(Boolean).slice(0, 5),
      publishedJobs: rawPublishedJobs
        .map(normalizeJob)
        .filter(Boolean)
        .slice(0, 5),
    },
  };
};

export const getAdminDashboard = async (signal) => {
  const payload = await apiRequest(API_ENDPOINTS.adminDashboard, {
    method: "GET",
    withCredentials: true,
    signal,
  });

  return normalizeDashboardPayload(payload);
};
