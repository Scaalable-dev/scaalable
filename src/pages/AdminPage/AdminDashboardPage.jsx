import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileEdit,
  FileText,
  Inbox,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  SearchCheck,
  Sparkles,
  UserCheck,
  XCircle,
} from "lucide-react";

import Button from "../../components/ui/Button";
import AdminStatsCard from "../../components/admin/AdminStatsCard";
import {
  AdminAlert,
  AdminPageHeader,
  AdminPanel,
  AdminStateBox,
  AdminStatusBadge,
} from "../../components/admin/AdminUI";
import { useAdminAuth } from "../../context/AdminAuthContext";
import { getAdminDashboard } from "../../services/dashboardService";
import { formatApplicationStatus } from "../../services/applicationsService";
import { formatQueryStatus } from "../../services/queriesService";
import { formatJobStatus } from "../../services/jobsService";
import { formatDate, formatTime } from "../../utils/formatters";
import "./AdminDashboardPage.css";

const EMPTY_DASHBOARD = {
  jobs: { total: 0, published: 0, draft: 0, closed: 0 },
  applications: {
    total: 0,
    pending: 0,
    underReview: 0,
    shortlisted: 0,
    interviewScheduled: 0,
    rejected: 0,
    selected: 0,
  },
  queries: { total: 0, new: 0, inProgress: 0, resolved: 0, closed: 0 },
  recent: { applications: [], queries: [], publishedJobs: [] },
};

const StatsSkeletonRow = ({ count = 4 }) => (
  <div
    className={`admin-dash__stats-grid admin-dash__stats-grid--${count}`}
    aria-busy="true"
  >
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="admin-dash__stat-skeleton">
        <div className="admin-dash__skel-row">
          <span className="admin-dash__skel-line admin-dash__skel-line--sm" />
          <span className="admin-dash__skel-circle" />
        </div>
        <span className="admin-dash__skel-line admin-dash__skel-line--val" />
        <span className="admin-dash__skel-line admin-dash__skel-line--xs" />
      </div>
    ))}
  </div>
);

const ListSkeleton = ({ rows = 4 }) => (
  <div className="admin-dash__list-skeleton" aria-busy="true">
    {Array.from({ length: rows }).map((_, idx) => (
      <div key={idx} className="admin-dash__list-skeleton-row">
        <span className="admin-dash__skel-line admin-dash__skel-line--md" />
        <span className="admin-dash__skel-line admin-dash__skel-line--sm" />
      </div>
    ))}
  </div>
);

const AdminDashboardPage = () => {
  const { admin } = useAdminAuth();
  const [reloadKey, setReloadKey] = useState(0);

  const [state, setState] = useState({
    loadedKey: -1,
    data: EMPTY_DASHBOARD,
    error: "",
    refreshedAt: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    getAdminDashboard(controller.signal)
      .then((dashboard) => {
        if (controller.signal.aborted) return;
        setState({
          loadedKey: reloadKey,
          data: dashboard,
          error: "",
          refreshedAt: new Date(),
        });
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setState({
          loadedKey: reloadKey,
          data: EMPTY_DASHBOARD,
          error:
            err?.message ||
            "Unable to load dashboard statistics from the backend.",
          refreshedAt: null,
        });
      });

    return () => controller.abort();
  }, [reloadKey]);

  const isLoading = state.loadedKey !== reloadKey;
  const { data, error, refreshedAt } = state;
  const { jobs, applications, queries, recent } = data;

  const pipelineSegments = [
    { key: "pending", label: "Pending", count: applications.pending, color: "#f59e0b" },
    { key: "underReview", label: "Under Review", count: applications.underReview, color: "#0082f9" },
    { key: "shortlisted", label: "Shortlisted", count: applications.shortlisted, color: "#8939fa" },
    { key: "interviewScheduled", label: "Interview", count: applications.interviewScheduled, color: "#06b6d4" },
    { key: "selected", label: "Selected", count: applications.selected, color: "#16a34a" },
    { key: "rejected", label: "Rejected", count: applications.rejected, color: "#ef4444" },
  ];

  const pipelineTotal = applications.total || pipelineSegments.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="admin-dash">
      {/* ================= Header & Refresh ================= */}
      <AdminPageHeader
        title={`Welcome, ${admin?.name || "Administrator"}`}
        subtitle={
          refreshedAt
            ? `Live recruitment & query overview · Last updated at ${formatTime(refreshedAt)}`
            : "Live recruitment statistics, recent activity, and quick management actions."
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              startIcon={
                <RefreshCw
                  size={15}
                  className={isLoading ? "admin-spin" : ""}
                />
              }
              onClick={() => setReloadKey((prev) => prev + 1)}
              disabled={isLoading}
            >
              {isLoading ? "Refreshing..." : "Refresh"}
            </Button>
            <Button
              as={Link}
              to="/admin/jobs/create"
              variant="primary"
              size="sm"
              startIcon={<Plus size={16} />}
            >
              Add New Job
            </Button>
          </>
        }
      />

      <AdminAlert
        message={error}
        onRetry={() => setReloadKey((prev) => prev + 1)}
      />

      {/* ================= Quick Actions Bar ================= */}
      <div className="admin-dash__quick-actions" aria-label="Quick actions">
        <Link to="/admin/jobs/create" className="admin-dash__quick-card">
          <span className="admin-dash__quick-icon admin-dash__quick-icon--blue">
            <Plus size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>Add New Job</strong>
            <span>Create and publish a role</span>
          </div>
          <ArrowRight size={15} className="admin-dash__quick-arrow" aria-hidden="true" />
        </Link>

        <Link to="/admin/applications" className="admin-dash__quick-card">
          <span className="admin-dash__quick-icon admin-dash__quick-icon--purple">
            <FileText size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>View All Applications</strong>
            <span>Review candidate pipeline</span>
          </div>
          <ArrowRight size={15} className="admin-dash__quick-arrow" aria-hidden="true" />
        </Link>

        <Link to="/admin/queries" className="admin-dash__quick-card">
          <span className="admin-dash__quick-icon admin-dash__quick-icon--cyan">
            <MessageSquare size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>View Contact Queries</strong>
            <span>Respond to inquiries</span>
          </div>
          <ArrowRight size={15} className="admin-dash__quick-arrow" aria-hidden="true" />
        </Link>

        <Link to="/admin/jobs" className="admin-dash__quick-card">
          <span className="admin-dash__quick-icon admin-dash__quick-icon--green">
            <Briefcase size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>Manage Jobs</strong>
            <span>Publish, edit, or close roles</span>
          </div>
          <ArrowRight size={15} className="admin-dash__quick-arrow" aria-hidden="true" />
        </Link>
      </div>

      {/* ================= 1. Job Statistics ================= */}
      <div className="admin-dash__section">
        <div className="admin-dash__section-head">
          <h2 className="admin-dash__section-title">Job Statistics</h2>
          <Link to="/admin/jobs" className="admin-dash__section-link">
            <span>Manage Jobs</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <StatsSkeletonRow count={4} />
        ) : (
          <div className="admin-dash__stats-grid admin-dash__stats-grid--4">
            <AdminStatsCard
              label="Total Jobs"
              value={jobs.total}
              sublabel="All roles in database"
              icon={Briefcase}
              tone="blue"
            />
            <AdminStatsCard
              label="Published Jobs"
              value={jobs.published}
              sublabel="Live on public Careers"
              icon={CheckCircle2}
              tone="green"
            />
            <AdminStatsCard
              label="Draft Jobs"
              value={jobs.draft}
              sublabel="Unpublished drafts"
              icon={FileEdit}
              tone="amber"
            />
            <AdminStatsCard
              label="Closed Jobs"
              value={jobs.closed}
              sublabel="Archived / filled roles"
              icon={XCircle}
              tone="purple"
            />
          </div>
        )}
      </div>

      {/* ================= 2. Application Statistics & Pipeline ================= */}
      <div className="admin-dash__section">
        <div className="admin-dash__section-head">
          <h2 className="admin-dash__section-title">Application Statistics</h2>
          <Link to="/admin/applications" className="admin-dash__section-link">
            <span>View All Applications</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <StatsSkeletonRow count={4} />
        ) : (
          <>
            <div className="admin-dash__app-stats">
              <AdminStatsCard
                label="Total Applications"
                value={applications.total}
                sublabel="All submissions"
                icon={FileText}
                tone="blue"
              />
              <AdminStatsCard
                label="Pending"
                value={applications.pending}
                sublabel="Awaiting review"
                icon={Clock}
                tone="amber"
              />
              <AdminStatsCard
                label="Under Review"
                value={applications.underReview}
                sublabel="Screening in progress"
                icon={SearchCheck}
                tone="blue"
              />
              <AdminStatsCard
                label="Shortlisted"
                value={applications.shortlisted}
                sublabel="Qualified candidates"
                icon={Sparkles}
                tone="purple"
              />
              <AdminStatsCard
                label="Interview Scheduled"
                value={applications.interviewScheduled}
                sublabel="Upcoming interviews"
                icon={CalendarCheck}
                tone="cyan"
              />
              <AdminStatsCard
                label="Selected"
                value={applications.selected}
                sublabel="Selected / hired"
                icon={UserCheck}
                tone="green"
              />
              <AdminStatsCard
                label="Rejected"
                value={applications.rejected}
                sublabel="Closed applications"
                icon={XCircle}
                tone="amber"
              />
            </div>

            {/* Proportional Recruitment Pipeline Distribution Bar */}
            {pipelineTotal > 0 && (
              <div className="admin-dash__pipeline">
                <div className="admin-dash__pipeline-head">
                  <strong>Recruitment Pipeline Breakdown</strong>
                  <span>{pipelineTotal} total applications</span>
                </div>
                <div
                  className="admin-dash__pipeline-bar"
                  role="img"
                  aria-label="Application pipeline distribution across stages"
                >
                  {pipelineSegments.map((seg) =>
                    seg.count > 0 ? (
                      <span
                        key={seg.key}
                        className="admin-dash__pipeline-seg"
                        style={{
                          width: `${(seg.count / pipelineTotal) * 100}%`,
                          backgroundColor: seg.color,
                        }}
                        title={`${seg.label}: ${seg.count}`}
                      />
                    ) : null,
                  )}
                </div>
                <div className="admin-dash__pipeline-legend">
                  {pipelineSegments.map((seg) => (
                    <span key={seg.key} className="admin-dash__pipeline-item">
                      <span
                        className="admin-dash__pipeline-dot"
                        style={{ backgroundColor: seg.color }}
                        aria-hidden="true"
                      />
                      <span>
                        {seg.label}: <strong>{seg.count}</strong>
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ================= 3. Contact Query Statistics ================= */}
      <div className="admin-dash__section">
        <div className="admin-dash__section-head">
          <h2 className="admin-dash__section-title">Contact Query Statistics</h2>
          <Link to="/admin/queries" className="admin-dash__section-link">
            <span>View Contact Queries</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <StatsSkeletonRow count={5} />
        ) : (
          <div className="admin-dash__stats-grid admin-dash__stats-grid--5">
            <AdminStatsCard
              label="Total Queries"
              value={queries.total}
              sublabel="All contact submissions"
              icon={Inbox}
              tone="blue"
            />
            <AdminStatsCard
              label="New"
              value={queries.new}
              sublabel="Unread / awaiting reply"
              icon={MessageSquare}
              tone="amber"
            />
            <AdminStatsCard
              label="In Progress"
              value={queries.inProgress}
              sublabel="Active follow-ups"
              icon={Clock}
              tone="cyan"
            />
            <AdminStatsCard
              label="Resolved"
              value={queries.resolved}
              sublabel="Answered inquiries"
              icon={CheckCircle2}
              tone="green"
            />
            <AdminStatsCard
              label="Closed"
              value={queries.closed}
              sublabel="Completed / archived"
              icon={XCircle}
              tone="purple"
            />
          </div>
        )}
      </div>

      {/* ================= 4. Recent Activity ================= */}
      <div className="admin-dash__activity-grid">
        {/* Latest 5 Applications */}
        <AdminPanel
          title="Recent Applications"
          subtitle="Latest 5 candidate submissions"
          headerRight={
            <Link to="/admin/applications" className="admin-dash__section-link">
              <span>View all</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
          className="admin-dash__activity-wide"
        >
          {isLoading ? (
            <ListSkeleton rows={5} />
          ) : recent.applications.length === 0 ? (
            <AdminStateBox
              icon={FileText}
              title="No recent applications"
              description="New candidate submissions will appear here automatically."
            />
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Candidate</th>
                    <th>Job Position</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th aria-label="View" />
                  </tr>
                </thead>
                <tbody>
                  {recent.applications.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <span className="admin-dash__id">#{app.id}</span>
                      </td>
                      <td>
                        <span className="admin-cell-primary">{app.name}</span>
                        <span className="admin-cell-secondary">{app.email}</span>
                      </td>
                      <td>{app.jobTitle}</td>
                      <td>{formatDate(app.createdAt)}</td>
                      <td>
                        <AdminStatusBadge
                          status={app.status}
                          label={formatApplicationStatus(app.status)}
                        />
                      </td>
                      <td>
                        <Link
                          to={`/admin/applications/${app.id}`}
                          className="admin-dash__row-btn"
                        >
                          <Eye size={13} aria-hidden="true" />
                          <span>View</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminPanel>

        {/* Latest 5 Contact Queries */}
        <AdminPanel
          title="Recent Contact Queries"
          subtitle="Latest 5 website inquiries"
          headerRight={
            <Link to="/admin/queries" className="admin-dash__section-link">
              <span>View all</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
        >
          {isLoading ? (
            <ListSkeleton rows={5} />
          ) : recent.queries.length === 0 ? (
            <AdminStateBox
              icon={MessageSquare}
              title="No recent queries"
              description="Incoming contact form messages will appear here."
            />
          ) : (
            <ul className="admin-dash__activity-list">
              {recent.queries.map((q) => (
                <li key={q.id} className="admin-dash__activity-item">
                  <div className="admin-dash__activity-top">
                    <strong>{q.name}</strong>
                    <AdminStatusBadge
                      status={q.status}
                      label={formatQueryStatus(q.status)}
                    />
                  </div>
                  <span className="admin-dash__activity-sub">
                    {q.subject} · {formatDate(q.createdAt)}
                  </span>
                  {q.email && (
                    <span className="admin-dash__activity-email">{q.email}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </AdminPanel>

        {/* Latest 5 Published Jobs */}
        <AdminPanel
          title="Recently Published Jobs"
          subtitle="Latest 5 live career openings"
          headerRight={
            <Link to="/admin/jobs" className="admin-dash__section-link">
              <span>Manage jobs</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
        >
          {isLoading ? (
            <ListSkeleton rows={5} />
          ) : recent.publishedJobs.length === 0 ? (
            <AdminStateBox
              icon={Briefcase}
              title="No published jobs"
              description="Published roles will appear here once live on Scaalable Careers."
              action={
                <Button
                  as={Link}
                  to="/admin/jobs/create"
                  variant="outline"
                  size="sm"
                  startIcon={<Plus size={14} />}
                >
                  Add New Job
                </Button>
              }
            />
          ) : (
            <ul className="admin-dash__activity-list">
              {recent.publishedJobs.map((job) => (
                <li
                  key={job.id ?? job.routeId}
                  className="admin-dash__activity-item"
                >
                  <div className="admin-dash__activity-top">
                    <strong>{job.title}</strong>
                    <AdminStatusBadge
                      status={job.status}
                      label={formatJobStatus(job.status)}
                    />
                  </div>
                  <span className="admin-dash__activity-sub">
                    {[job.department, job.employmentType, job.location]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  <div className="admin-dash__job-links">
                    <span>Posted {formatDate(job.publishedAt)}</span>
                    <div className="admin-dash__job-actions">
                      <Link
                        to={`/admin/jobs/${job.id}/edit`}
                        className="admin-dash__mini-link"
                      >
                        <Pencil size={12} aria-hidden="true" />
                        <span>Edit</span>
                      </Link>
                      <Link
                        to={`/careers/${job.routeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-dash__mini-link"
                      >
                        <ExternalLink size={12} aria-hidden="true" />
                        <span>Live</span>
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </AdminPanel>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
