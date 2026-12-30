import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
} from "lucide-react";

import Button from "../../components/ui/Button";
import {
  AdminAlert,
  AdminPageHeader,
  AdminPanel,
  AdminStateBox,
  AdminStatusBadge,
} from "../../components/admin/AdminUI";
import {
  APPLICATION_STATUS_OPTIONS,
  downloadApplicationResume,
  formatApplicationStatus,
  getAdminApplications,
} from "../../services/applicationsService";
import { getAdminJobs } from "../../services/jobsService";
import { notifyError } from "../../utils/notify";
import {
  formatDate,
  formatExperience,
  toDateKey,
} from "../../utils/formatters";
import "./AdminApplicationsPage.css";

const CLIENT_PAGE_SIZE = 10;

const AdminApplicationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialJobId = searchParams.get("job_id") || "";

  const [backendPage, setBackendPage] = useState(1);
  const [clientPage, setClientPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  // Filters: Search (name/email), Job (including "general"), Status, Date
  const [search, setSearch] = useState("");
  const [jobFilter, setJobFilter] = useState(initialJobId);
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  const requestKey = `${backendPage}:${jobFilter}:${reloadKey}`;

  const [fetchState, setFetchState] = useState({
    key: null,
    items: [],
    jobs: [],
    pagination: {
      page: 1,
      totalPages: 1,
      total: 0,
      hasBackendPagination: false,
    },
    error: "",
  });

  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      getAdminApplications(
        {
          jobId: jobFilter || undefined,
          page: backendPage > 1 ? backendPage : undefined,
        },
        controller.signal,
      ),
      getAdminJobs({}, controller.signal).catch(() => ({ jobs: [] })),
    ])
      .then(([appsRes, jobsRes]) => {
        if (controller.signal.aborted) return;
        setFetchState({
          key: requestKey,
          items: appsRes.items,
          jobs: jobsRes.jobs || [],
          pagination: appsRes.pagination,
          error: "",
        });
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setFetchState({
          key: requestKey,
          items: [],
          jobs: [],
          pagination: {
            page: 1,
            totalPages: 1,
            total: 0,
            hasBackendPagination: false,
          },
          error: err?.message || "Unable to load candidate applications.",
        });
      });

    return () => controller.abort();
  }, [backendPage, jobFilter, requestKey]);

  const isLoading = fetchState.key !== requestKey;
  const { items: applications, jobs, pagination, error } = fetchState;

  // Combine jobs from admin list + any jobs referenced by historical applications
  const jobOptions = useMemo(() => {
    const map = new Map();
    jobs.forEach((job) => {
      if (job.id !== null && job.id !== undefined) {
        map.set(String(job.id), job.title);
      }
    });
    applications.forEach((app) => {
      if (app.jobId !== null && app.jobId !== undefined) {
        const key = String(app.jobId);
        if (!map.has(key)) map.set(key, app.jobTitle);
      }
    });
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [jobs, applications]);

  const handleJobFilterChange = (nextJobId) => {
    setJobFilter(nextJobId);
    setBackendPage(1);
    setClientPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (nextJobId) {
      nextParams.set("job_id", nextJobId);
    } else {
      nextParams.delete("job_id");
    }
    setSearchParams(nextParams, { replace: true });
  };

  const filteredApplications = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      if (jobFilter === "general") {
        if (!app.isGeneralApplication) return false;
      } else if (jobFilter && String(app.jobId) !== String(jobFilter)) {
        return false;
      }
      if (statusFilter !== "all" && app.status !== statusFilter) return false;
      if (dateFilter && toDateKey(app.createdAt) !== dateFilter) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.email.toLowerCase().includes(q)
      );
    });
  }, [applications, search, jobFilter, statusFilter, dateFilter]);

  const hasActiveFilters =
    search.trim() !== "" ||
    jobFilter !== "" ||
    statusFilter !== "all" ||
    dateFilter !== "";

  const resetFilters = () => {
    setSearch("");
    handleJobFilterChange("");
    setStatusFilter("all");
    setDateFilter("");
    setClientPage(1);
  };

  const useBackendPagination = pagination.hasBackendPagination;
  const totalPages = useBackendPagination
    ? pagination.totalPages
    : Math.max(1, Math.ceil(filteredApplications.length / CLIENT_PAGE_SIZE));
  const activePage = useBackendPagination
    ? backendPage
    : Math.min(clientPage, totalPages);

  const visibleApplications = useMemo(() => {
    if (useBackendPagination) return filteredApplications;
    const start = (activePage - 1) * CLIENT_PAGE_SIZE;
    return filteredApplications.slice(start, start + CLIENT_PAGE_SIZE);
  }, [filteredApplications, useBackendPagination, activePage]);

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    if (useBackendPagination) {
      setBackendPage(nextPage);
    } else {
      setClientPage(nextPage);
    }
  };

  const handleDownloadResume = async (application) => {
    setDownloadingId(application.id);
    try {
      await downloadApplicationResume(application);
    } catch (err) {
      notifyError(
        "Download Failed",
        err?.message || "Could not download the candidate's resume.",
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="admin-applications">
      <AdminPageHeader
        title="Candidate Applications"
        subtitle="Review incoming candidate submissions, filter by role, status, or date, and inspect full profiles."
        actions={
          <Button
            variant="outline"
            size="sm"
            startIcon={<RefreshCw size={15} />}
            onClick={() => setReloadKey((prev) => prev + 1)}
            disabled={isLoading}
          >
            Refresh
          </Button>
        }
      />

      <AdminAlert
        message={error}
        onRetry={() => setReloadKey((prev) => prev + 1)}
      />

      <AdminPanel>
        {/* Filter & Search Toolbar */}
        <div className="admin-toolbar admin-applications__toolbar">
          <div className="admin-search">
            <Search size={16} className="admin-search__icon" aria-hidden="true" />
            <input
              type="text"
              className="admin-search__input"
              placeholder="Search by candidate name or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setClientPage(1);
              }}
              aria-label="Search by candidate name or email"
            />
          </div>

          <select
            className="admin-filter-select"
            value={jobFilter}
            onChange={(e) => handleJobFilterChange(e.target.value)}
            aria-label="Filter by job"
          >
            <option value="">All Jobs</option>
            <option value="general">General Applications</option>
            {jobOptions.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>

          <select
            className="admin-filter-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setClientPage(1);
            }}
            aria-label="Filter by application status"
          >
            <option value="all">All Statuses</option>
            {APPLICATION_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <input
            type="date"
            className="admin-filter-select admin-applications__date-input"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setClientPage(1);
            }}
            aria-label="Filter by submission date"
            title="Filter by submission date"
          />

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              startIcon={<RotateCcw size={14} />}
              onClick={resetFilters}
            >
              Reset
            </Button>
          )}
        </div>

        {/* Table / States */}
        {isLoading ? (
          <AdminStateBox
            variant="loading"
            description="Loading candidate applications..."
          />
        ) : visibleApplications.length === 0 ? (
          <AdminStateBox
            icon={FileText}
            title={
              applications.length === 0
                ? "No applications received yet"
                : "No applications match your filters"
            }
            description={
              applications.length === 0
                ? "Candidate applications submitted on Scaalable Careers will appear here."
                : "Try clearing or adjusting your search, job, status, or date filters."
            }
            action={
              hasActiveFilters ? (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset Filters
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Candidate</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Job Position</th>
                    <th>Experience</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleApplications.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <span className="admin-applications__id">
                          #{app.id}
                        </span>
                      </td>
                      <td>
                        <span className="admin-cell-primary">{app.name}</span>
                        {app.currentLocation && (
                          <span className="admin-cell-secondary">
                            {app.currentLocation}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="admin-applications__contact">
                          {app.email}
                        </span>
                      </td>
                      <td>
                        <span className="admin-applications__contact">
                          {app.phone || "—"}
                        </span>
                      </td>
                      <td>
                        <span className="admin-cell-primary">
                          {app.jobTitle}
                        </span>
                      </td>
                      <td>{formatExperience(app.totalExperience, { short: true })}</td>
                      <td>
                        <AdminStatusBadge
                          status={app.status}
                          label={formatApplicationStatus(app.status)}
                        />
                      </td>
                      <td>{formatDate(app.createdAt)}</td>
                      <td>
                        <div className="admin-row-actions">
                          <Link
                            to={`/admin/applications/${app.id}`}
                            className="admin-applications__view-btn"
                            title="View application details"
                          >
                            <Eye size={14} aria-hidden="true" />
                            <span>View</span>
                          </Link>

                          <button
                            type="button"
                            className="admin-icon-btn"
                            onClick={() => handleDownloadResume(app)}
                            disabled={downloadingId === app.id}
                            title="Download resume"
                            aria-label={`Download resume for ${app.name}`}
                          >
                            {downloadingId === app.id ? (
                              <Loader2 size={15} className="admin-spin" />
                            ) : (
                              <Download size={15} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="admin-pagination">
                <span>
                  Page {activePage} of {totalPages} (
                  {useBackendPagination
                    ? pagination.total
                    : filteredApplications.length}{" "}
                  applications)
                </span>
                <div className="admin-pagination__controls">
                  <Button
                    variant="outline"
                    size="sm"
                    startIcon={<ChevronLeft size={15} />}
                    disabled={activePage <= 1}
                    onClick={() => handlePageChange(activePage - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    endIcon={<ChevronRight size={15} />}
                    disabled={activePage >= totalPages}
                    onClick={() => handlePageChange(activePage + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </AdminPanel>
    </div>
  );
};

export default AdminApplicationsPage;
