import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";

import Button from "../../components/ui/Button";
import {
  AdminAlert,
  AdminDialog,
  AdminPageHeader,
  AdminPanel,
  AdminStateBox,
  AdminStatusBadge,
} from "../../components/admin/AdminUI";
import {
  EMPLOYMENT_TYPE_OPTIONS,
  JOB_STATUS_OPTIONS,
  closeAdminJob,
  deleteAdminJob,
  formatJobStatus,
  getAdminJobs,
  publishAdminJob,
} from "../../services/jobsService";
import { notifyError, notifySuccess } from "../../utils/notify";
import { formatDate } from "../../utils/formatters";
import "./AdminJobsPage.css";

const CLIENT_PAGE_SIZE = 10;

const AdminJobsPage = () => {
  const [backendPage, setBackendPage] = useState(1);
  const [clientPage, setClientPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${backendPage}:${reloadKey}`;

  const [fetchState, setFetchState] = useState({
    key: null,
    jobs: [],
    pagination: {
      page: 1,
      totalPages: 1,
      total: 0,
      hasBackendPagination: false,
    },
    error: "",
  });

  // Search by title + 4 filters: Department, Employment Type, Status, Location
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [employmentTypeFilter, setEmploymentTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");

  // Modals & action loading states
  const [viewingJob, setViewingJob] = useState(null);
  const [publishingId, setPublishingId] = useState(null);
  const [jobToClose, setJobToClose] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    getAdminJobs(
      { page: backendPage > 1 ? backendPage : undefined },
      controller.signal,
    )
      .then((result) => {
        if (controller.signal.aborted) return;
        setFetchState({
          key: requestKey,
          jobs: result.jobs,
          pagination: result.pagination,
          error: "",
        });
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setFetchState({
          key: requestKey,
          jobs: [],
          pagination: {
            page: 1,
            totalPages: 1,
            total: 0,
            hasBackendPagination: false,
          },
          error: err?.message || "Failed to load jobs from the backend.",
        });
      });

    return () => controller.abort();
  }, [backendPage, requestKey]);

  const isLoading = fetchState.key !== requestKey;
  const { jobs, pagination, error } = fetchState;

  const departments = useMemo(
    () =>
      Array.from(new Set(jobs.map((j) => j.department).filter(Boolean))).sort(
        (a, b) => a.localeCompare(b),
      ),
    [jobs],
  );

  const locations = useMemo(
    () =>
      Array.from(new Set(jobs.map((j) => j.location).filter(Boolean))).sort(
        (a, b) => a.localeCompare(b),
      ),
    [jobs],
  );

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      if (departmentFilter !== "all" && job.department !== departmentFilter) {
        return false;
      }
      if (
        employmentTypeFilter !== "all" &&
        job.employmentTypeEnum !== employmentTypeFilter
      ) {
        return false;
      }
      if (statusFilter !== "all" && job.status !== statusFilter) {
        return false;
      }
      if (locationFilter !== "all" && job.location !== locationFilter) {
        return false;
      }
      if (!q) return true;
      return job.title.toLowerCase().includes(q);
    });
  }, [
    jobs,
    search,
    departmentFilter,
    employmentTypeFilter,
    statusFilter,
    locationFilter,
  ]);

  const hasActiveFilters =
    search.trim() !== "" ||
    departmentFilter !== "all" ||
    employmentTypeFilter !== "all" ||
    statusFilter !== "all" ||
    locationFilter !== "all";

  // Pagination: use backend pagination when provided; otherwise client-side pagination
  const useBackendPagination = pagination.hasBackendPagination;
  const totalPages = useBackendPagination
    ? pagination.totalPages
    : Math.max(1, Math.ceil(filteredJobs.length / CLIENT_PAGE_SIZE));
  const activePage = useBackendPagination
    ? backendPage
    : Math.min(clientPage, totalPages);

  const visibleJobs = useMemo(() => {
    if (useBackendPagination) return filteredJobs;
    const start = (activePage - 1) * CLIENT_PAGE_SIZE;
    return filteredJobs.slice(start, start + CLIENT_PAGE_SIZE);
  }, [filteredJobs, useBackendPagination, activePage]);

  const refreshList = () => {
    setReloadKey((prev) => prev + 1);
  };

  const resetFilters = () => {
    setSearch("");
    setDepartmentFilter("all");
    setEmploymentTypeFilter("all");
    setStatusFilter("all");
    setLocationFilter("all");
    setClientPage(1);
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    if (useBackendPagination) {
      setBackendPage(nextPage);
    } else {
      setClientPage(nextPage);
    }
  };

  /* Publishing workflow: PATCH /api/jobs/:id/publish -> refresh admin job list */
  const handlePublish = async (job) => {
    setPublishingId(job.id);
    try {
      await publishAdminJob(job.id);
      notifySuccess(
        "Job Published",
        `"${job.title}" is now live on the public Careers page.`,
      );
      if (viewingJob?.id === job.id) {
        setViewingJob((prev) =>
          prev ? { ...prev, status: "PUBLISHED", isPublished: true } : null,
        );
      }
      refreshList();
    } catch (err) {
      notifyError("Publish Failed", err?.message || "Could not publish job.");
    } finally {
      setPublishingId(null);
    }
  };

  /* Closing workflow: PATCH /api/jobs/:id/close -> removes from public listings, preserves applications -> refresh list */
  const handleConfirmClose = async () => {
    if (!jobToClose) return;
    setIsClosing(true);
    try {
      await closeAdminJob(jobToClose.id);
      notifySuccess(
        "Job Closed",
        `"${jobToClose.title}" has been closed and removed from public listings. Existing applications are preserved.`,
      );
      if (viewingJob?.id === jobToClose.id) {
        setViewingJob((prev) =>
          prev ? { ...prev, status: "CLOSED", isPublished: false } : null,
        );
      }
      setJobToClose(null);
      refreshList();
    } catch (err) {
      notifyError("Close Failed", err?.message || "Could not close job.");
    } finally {
      setIsClosing(false);
    }
  };

  /* Delete workflow: DELETE /api/jobs/:id -> refresh list */
  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;
    setIsDeleting(true);
    try {
      const result = await deleteAdminJob(jobToDelete.id);
      const preservedNote =
        result?.preservedApplications > 0
          ? ` ${result.preservedApplications} linked application${result.preservedApplications === 1 ? "" : "s"} preserved.`
          : "";
      notifySuccess(
        "Job Deleted",
        `"${jobToDelete.title}" has been removed.${preservedNote}`,
      );
      if (viewingJob?.id === jobToDelete.id) {
        setViewingJob(null);
      }
      setJobToDelete(null);
      refreshList();
    } catch (err) {
      notifyError("Delete Failed", err?.message || "Could not delete job.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="admin-jobs">
      <AdminPageHeader
        title="Manage Jobs"
        subtitle="Create, edit, publish, close, and manage all Scaalable career openings."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              startIcon={<RefreshCw size={15} />}
              onClick={refreshList}
              disabled={isLoading}
            >
              Refresh
            </Button>
            <Button
              as={Link}
              to="/admin/jobs/create"
              variant="primary"
              size="sm"
              startIcon={<Plus size={16} />}
            >
              Create Job
            </Button>
          </>
        }
      />

      <AdminAlert message={error} onRetry={refreshList} />

      <AdminPanel>
        {/* Search & Multi-Filter Toolbar */}
        <div className="admin-toolbar admin-jobs__toolbar">
          <div className="admin-search">
            <Search size={16} className="admin-search__icon" aria-hidden="true" />
            <input
              type="text"
              className="admin-search__input"
              placeholder="Search jobs by title..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setClientPage(1);
              }}
              aria-label="Search jobs by title"
            />
          </div>

          <select
            className="admin-filter-select"
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setClientPage(1);
            }}
            aria-label="Filter by department"
          >
            <option value="all">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            className="admin-filter-select"
            value={employmentTypeFilter}
            onChange={(e) => {
              setEmploymentTypeFilter(e.target.value);
              setClientPage(1);
            }}
            aria-label="Filter by employment type"
          >
            <option value="all">All Employment Types</option>
            {EMPLOYMENT_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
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
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            {JOB_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            className="admin-filter-select"
            value={locationFilter}
            onChange={(e) => {
              setLocationFilter(e.target.value);
              setClientPage(1);
            }}
            aria-label="Filter by location"
          >
            <option value="all">All Locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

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

        {/* Table Body / States */}
        {isLoading ? (
          <AdminStateBox variant="loading" description="Loading job openings..." />
        ) : visibleJobs.length === 0 ? (
          <AdminStateBox
            icon={Briefcase}
            title={
              jobs.length === 0
                ? "No jobs created yet"
                : "No jobs match your filters"
            }
            description={
              jobs.length === 0
                ? "Create your first job opening to start building your talent pipeline."
                : "Try adjusting your search or filter selections."
            }
            action={
              jobs.length === 0 ? (
                <Button
                  as={Link}
                  to="/admin/jobs/create"
                  variant="primary"
                  size="sm"
                  startIcon={<Plus size={16} />}
                >
                  Create First Job
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset Filters
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Department</th>
                    <th>Employment &amp; Location</th>
                    <th>Experience</th>
                    <th>Status</th>
                    <th>Deadline</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleJobs.map((job) => {
                    const isPublishingThis = publishingId === job.id;
                    return (
                      <tr key={job.id ?? job.routeId}>
                        <td>
                          <span className="admin-cell-primary">{job.title}</span>
                          <span className="admin-cell-secondary">
                            ID #{job.id ?? job.routeId}
                            {job.applicationsCount > 0
                              ? ` · ${job.applicationsCount} applications`
                              : ""}
                          </span>
                        </td>
                        <td>{job.department}</td>
                        <td>
                          <span className="admin-cell-primary">
                            {job.employmentType}
                          </span>
                          <span className="admin-cell-secondary">
                            {job.location}
                          </span>
                        </td>
                        <td>{job.experience || "—"}</td>
                        <td>
                          <AdminStatusBadge
                            status={job.status}
                            label={formatJobStatus(job.status)}
                          />
                        </td>
                        <td>{formatDate(job.applicationDeadline)}</td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-icon-btn"
                              onClick={() => setViewingJob(job)}
                              title="View job details"
                              aria-label={`View details for ${job.title}`}
                            >
                              <Eye size={15} />
                            </button>

                            {job.status === "DRAFT" && (
                              <button
                                type="button"
                                className="admin-icon-btn admin-icon-btn--publish"
                                onClick={() => handlePublish(job)}
                                disabled={isPublishingThis}
                                title="Publish draft job"
                                aria-label={`Publish ${job.title}`}
                              >
                                {isPublishingThis ? (
                                  <Loader2 size={15} className="admin-spin" />
                                ) : (
                                  <CheckCircle2 size={15} />
                                )}
                              </button>
                            )}

                            {job.status === "PUBLISHED" && (
                              <button
                                type="button"
                                className="admin-icon-btn admin-icon-btn--close"
                                onClick={() => setJobToClose(job)}
                                title="Close published job"
                                aria-label={`Close ${job.title}`}
                              >
                                <XCircle size={15} />
                              </button>
                            )}

                            <Link
                              to={`/admin/jobs/${job.id}/edit`}
                              className="admin-icon-btn"
                              title="Edit job"
                              aria-label={`Edit ${job.title}`}
                            >
                              <Pencil size={15} />
                            </Link>

                            <button
                              type="button"
                              className="admin-icon-btn admin-icon-btn--danger"
                              onClick={() => setJobToDelete(job)}
                              title="Delete job"
                              aria-label={`Delete ${job.title}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {totalPages > 1 && (
              <div className="admin-pagination">
                <span>
                  Page {activePage} of {totalPages} (
                  {useBackendPagination ? pagination.total : filteredJobs.length}{" "}
                  jobs)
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

      {/* ================= View Job Details Dialog ================= */}
      <AdminDialog
        isOpen={Boolean(viewingJob)}
        onClose={() => setViewingJob(null)}
        title={viewingJob?.title || "Job Details"}
        description={
          viewingJob
            ? `${viewingJob.department} · ${viewingJob.employmentType} · ${viewingJob.location}`
            : ""
        }
        size="lg"
        footer={
          viewingJob && (
            <>
              {viewingJob.isPublished && (
                <Button
                  as={Link}
                  to={`/careers/${viewingJob.routeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  size="sm"
                  endIcon={<ExternalLink size={14} />}
                >
                  Open Public Page
                </Button>
              )}
              {viewingJob.status === "DRAFT" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePublish(viewingJob)}
                  disabled={publishingId === viewingJob.id}
                  startIcon={<CheckCircle2 size={15} />}
                >
                  Publish Job
                </Button>
              )}
              {viewingJob.status === "PUBLISHED" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setJobToClose(viewingJob)}
                  startIcon={<XCircle size={15} />}
                >
                  Close Job
                </Button>
              )}
              <Button
                as={Link}
                to={`/admin/jobs/${viewingJob.id}/edit`}
                variant="primary"
                size="sm"
                startIcon={<Pencil size={14} />}
              >
                Edit Job
              </Button>
            </>
          )
        }
      >
        {viewingJob && (
          <div className="admin-jobs__detail">
            <div className="admin-jobs__detail-meta">
              <div>
                <span>Status</span>
                <AdminStatusBadge
                  status={viewingJob.status}
                  label={formatJobStatus(viewingJob.status)}
                />
              </div>
              <div>
                <span>Experience</span>
                <strong>{viewingJob.experience || "—"}</strong>
              </div>
              <div>
                <span>Salary Range</span>
                <strong>{viewingJob.salary || "Not specified"}</strong>
              </div>
              <div>
                <span>Application Deadline</span>
                <strong>{formatDate(viewingJob.applicationDeadline)}</strong>
              </div>
            </div>

            <div className="admin-jobs__detail-block">
              <h4>Job Description</h4>
              <p>{viewingJob.description || "—"}</p>
            </div>

            {viewingJob.responsibilities?.length > 0 && (
              <div className="admin-jobs__detail-block">
                <h4>Responsibilities</h4>
                <ul>
                  {viewingJob.responsibilities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {viewingJob.requirements?.length > 0 && (
              <div className="admin-jobs__detail-block">
                <h4>Requirements</h4>
                <ul>
                  {viewingJob.requirements.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {viewingJob.skills?.length > 0 && (
              <div className="admin-jobs__detail-block">
                <h4>Required Skills</h4>
                <div className="admin-jobs__detail-skills">
                  {viewingJob.skills.map((skill) => (
                    <span key={skill} className="admin-jobs__detail-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </AdminDialog>

      {/* ================= Confirm Close Job Dialog ================= */}
      <AdminDialog
        isOpen={Boolean(jobToClose)}
        onClose={() => !isClosing && setJobToClose(null)}
        title="Close Published Job"
        description="Closing this role removes it from the public Careers page while preserving all historical applications."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setJobToClose(null)}
              disabled={isClosing}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirmClose}
              disabled={isClosing}
              startIcon={
                isClosing ? (
                  <Loader2 size={15} className="admin-spin" />
                ) : (
                  <XCircle size={15} />
                )
              }
            >
              {isClosing ? "Closing..." : "Close Job"}
            </Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          Are you sure you want to close <strong>{jobToClose?.title}</strong>?
          New candidates will no longer see this listing, and existing
          applications will remain intact.
        </p>
      </AdminDialog>

      {/* ================= Confirm Delete Job Dialog ================= */}
      <AdminDialog
        isOpen={Boolean(jobToDelete)}
        onClose={() => !isDeleting && setJobToDelete(null)}
        title="Delete Job Opening"
        description="This action permanently deletes the job from the database."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setJobToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="admin-btn-danger"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Job"}
            </Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          Are you sure you want to permanently delete{" "}
          <strong>{jobToDelete?.title}</strong>?
        </p>
      </AdminDialog>
    </div>
  );
};

export default AdminJobsPage;
