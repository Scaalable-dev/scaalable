import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Mail,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Trash2,
} from "lucide-react";

import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import {
  AdminAlert,
  AdminDialog,
  AdminPageHeader,
  AdminPanel,
  AdminStateBox,
  AdminStatusBadge,
} from "../../components/admin/AdminUI";
import {
  QUERY_STATUS_OPTIONS,
  deleteAdminQuery,
  formatQueryStatus,
  getAdminQueries,
  getAdminQueryById,
  getAllowedQueryTransitions,
  updateAdminQueryStatus,
} from "../../services/queriesService";
import { notifyError, notifySuccess } from "../../utils/notify";
import { formatDate, formatDateTime, toDateKey } from "../../utils/formatters";
import "./AdminQueriesPage.css";

const CLIENT_PAGE_SIZE = 10;

const AdminQueriesPage = () => {
  const [backendPage, setBackendPage] = useState(1);
  const [clientPage, setClientPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${backendPage}:${reloadKey}`;

  const [fetchState, setFetchState] = useState({
    key: null,
    items: [],
    pagination: {
      page: 1,
      totalPages: 1,
      total: 0,
      hasBackendPagination: false,
    },
    error: "",
  });

  // Filters: Search (name/email), Status, Submission Date
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  // Query detail dialog state (fetches GET /api/queries/:id)
  const [selectedQueryId, setSelectedQueryId] = useState(null);
  const [detailReloadKey, setDetailReloadKey] = useState(0);
  const detailKey = selectedQueryId
    ? `${selectedQueryId}:${detailReloadKey}`
    : null;

  const [detailState, setDetailState] = useState({
    key: null,
    query: null,
    error: "",
  });
  const [detailStatus, setDetailStatus] = useState("NEW");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Delete confirmation dialog state
  const [queryToDelete, setQueryToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch query list via GET /api/queries
  useEffect(() => {
    const controller = new AbortController();

    getAdminQueries(
      { page: backendPage > 1 ? backendPage : undefined },
      controller.signal,
    )
      .then((res) => {
        if (controller.signal.aborted) return;
        setFetchState({
          key: requestKey,
          items: res.items,
          pagination: res.pagination,
          error: "",
        });
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setFetchState({
          key: requestKey,
          items: [],
          pagination: {
            page: 1,
            totalPages: 1,
            total: 0,
            hasBackendPagination: false,
          },
          error: err?.message || "Unable to load contact queries.",
        });
      });

    return () => controller.abort();
  }, [backendPage, requestKey]);

  // Fetch authoritative full details via GET /api/queries/:id when viewing a query
  useEffect(() => {
    if (!selectedQueryId || !detailKey) return undefined;

    const controller = new AbortController();

    getAdminQueryById(selectedQueryId, controller.signal)
      .then((fetched) => {
        if (controller.signal.aborted) return;
        setDetailState({
          key: detailKey,
          query: fetched,
          error: fetched ? "" : "Contact query could not be found.",
        });
        if (fetched) {
          setDetailStatus(fetched.status);
        }
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setDetailState({
          key: detailKey,
          query: null,
          error: err?.message || "Unable to load full query details.",
        });
      });

    return () => controller.abort();
  }, [selectedQueryId, detailKey]);

  const isLoading = fetchState.key !== requestKey;
  const isLoadingDetail = Boolean(detailKey) && detailState.key !== detailKey;
  const { items: queries, pagination, error } = fetchState;
  const { query: activeQuery, error: detailError } = detailState;

  const filteredQueries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return queries.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (dateFilter && toDateKey(item.createdAt) !== dateFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q)
      );
    });
  }, [queries, search, statusFilter, dateFilter]);

  const hasActiveFilters =
    search.trim() !== "" || statusFilter !== "all" || dateFilter !== "";

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setDateFilter("");
    setClientPage(1);
  };

  const useBackendPagination = pagination.hasBackendPagination;
  const totalPages = useBackendPagination
    ? pagination.totalPages
    : Math.max(1, Math.ceil(filteredQueries.length / CLIENT_PAGE_SIZE));
  const activePage = useBackendPagination
    ? backendPage
    : Math.min(clientPage, totalPages);

  const visibleQueries = useMemo(() => {
    if (useBackendPagination) return filteredQueries;
    const start = (activePage - 1) * CLIENT_PAGE_SIZE;
    return filteredQueries.slice(start, start + CLIENT_PAGE_SIZE);
  }, [filteredQueries, useBackendPagination, activePage]);

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    if (useBackendPagination) {
      setBackendPage(nextPage);
    } else {
      setClientPage(nextPage);
    }
  };

  const refreshList = () => {
    setReloadKey((prev) => prev + 1);
  };

  const openDetails = (query) => {
    setSelectedQueryId(query.id);
    setDetailStatus(query.status);
  };

  const closeDetails = () => {
    if (isUpdatingStatus) return;
    setSelectedQueryId(null);
  };

  const handleUpdateStatus = async (event) => {
    event.preventDefault();
    if (!activeQuery || detailStatus === activeQuery.status) return;

    setIsUpdatingStatus(true);
    try {
      await updateAdminQueryStatus(activeQuery.id, detailStatus);
      notifySuccess(
        "Status Updated",
        `Query #${activeQuery.id} marked as ${formatQueryStatus(detailStatus)}.`,
      );
      setDetailReloadKey((prev) => prev + 1);
      refreshList();
    } catch (err) {
      notifyError(
        "Update Failed",
        err?.message || "Could not update query status.",
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!queryToDelete) return;
    setIsDeleting(true);
    try {
      await deleteAdminQuery(queryToDelete.id);
      notifySuccess(
        "Query Deleted",
        `Query #${queryToDelete.id} from ${queryToDelete.name} was deleted.`,
      );
      if (selectedQueryId === queryToDelete.id) {
        setSelectedQueryId(null);
      }
      setQueryToDelete(null);
      refreshList();
    } catch (err) {
      notifyError("Delete Failed", err?.message || "Could not delete query.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="admin-queries">
      <AdminPageHeader
        title="Contact Queries"
        subtitle="Review contact form submissions, update inquiry statuses, and manage follow-ups."
        actions={
          <Button
            variant="outline"
            size="sm"
            startIcon={<RefreshCw size={15} />}
            onClick={refreshList}
            disabled={isLoading}
          >
            Refresh
          </Button>
        }
      />

      <AdminAlert message={error} onRetry={refreshList} />

      <AdminPanel>
        {/* Search & Filter Toolbar */}
        <div className="admin-toolbar admin-queries__toolbar">
          <div className="admin-search">
            <Search size={16} className="admin-search__icon" aria-hidden="true" />
            <input
              type="text"
              className="admin-search__input"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setClientPage(1);
              }}
              aria-label="Search contact queries by name or email"
            />
          </div>

          <select
            className="admin-filter-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setClientPage(1);
            }}
            aria-label="Filter by query status"
          >
            <option value="all">All Statuses</option>
            {QUERY_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <input
            type="date"
            className="admin-filter-select admin-queries__date-input"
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
            description="Loading contact queries..."
          />
        ) : visibleQueries.length === 0 ? (
          <AdminStateBox
            icon={MessageSquare}
            title={
              queries.length === 0
                ? "No contact queries yet"
                : "No queries match your filters"
            }
            description={
              queries.length === 0
                ? "Contact form submissions from your website will appear here."
                : "Try clearing or adjusting your name/email, status, or date filters."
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
                    <th>Query ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Subject</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleQueries.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <span className="admin-queries__id">#{item.id}</span>
                      </td>
                      <td>
                        <span className="admin-cell-primary">{item.name}</span>
                        {item.company && (
                          <span className="admin-cell-secondary">
                            {item.company}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="admin-queries__email">
                          {item.email}
                        </span>
                      </td>
                      <td>
                        <span className="admin-queries__subject">
                          {item.subject}
                        </span>
                      </td>
                      <td>{formatDate(item.createdAt)}</td>
                      <td>
                        <AdminStatusBadge
                          status={item.status}
                          label={formatQueryStatus(item.status)}
                        />
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-queries__view-btn"
                            onClick={() => openDetails(item)}
                            title="View query details"
                          >
                            <Eye size={14} aria-hidden="true" />
                            <span>View</span>
                          </button>

                          <button
                            type="button"
                            className="admin-icon-btn admin-icon-btn--danger"
                            onClick={() => setQueryToDelete(item)}
                            title="Delete query"
                            aria-label={`Delete query #${item.id}`}
                          >
                            <Trash2 size={15} />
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
                    : filteredQueries.length}{" "}
                  queries)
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

      {/* ================= Query Details Dialog (GET /api/queries/:id) ================= */}
      <AdminDialog
        isOpen={Boolean(selectedQueryId)}
        onClose={closeDetails}
        title={activeQuery ? `Query #${activeQuery.id}` : "Contact Query Details"}
        description={activeQuery ? activeQuery.subject : ""}
        size="lg"
        footer={
          activeQuery && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="admin-btn-danger"
                startIcon={<Trash2 size={14} />}
                onClick={() => setQueryToDelete(activeQuery)}
                disabled={isUpdatingStatus}
              >
                Delete
              </Button>
              {activeQuery.email && (
                <Button
                  href={`mailto:${activeQuery.email}?subject=${encodeURIComponent(
                    `Re: ${activeQuery.subject || "Your Inquiry"}`,
                  )}`}
                  variant="outline"
                  size="sm"
                  startIcon={<Mail size={14} />}
                >
                  Reply via Email
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={closeDetails}
                disabled={isUpdatingStatus}
              >
                Close
              </Button>
            </>
          )
        }
      >
        {isLoadingDetail ? (
          <AdminStateBox
            variant="loading"
            description="Loading full query details..."
          />
        ) : detailError || !activeQuery ? (
          <AdminStateBox
            variant="error"
            icon={AlertCircle}
            title="Unable to Load Query"
            description={detailError || "This contact query could not be loaded."}
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDetailReloadKey((prev) => prev + 1)}
              >
                Retry
              </Button>
            }
          />
        ) : (
          <div className="admin-queries__dialog-content">
            <div className="admin-queries__dialog-grid">
              <div>
                <span>Name</span>
                <strong>{activeQuery.name}</strong>
              </div>
              <div>
                <span>Email</span>
                <a href={`mailto:${activeQuery.email}`}>{activeQuery.email}</a>
              </div>
              <div>
                <span>Subject</span>
                <strong>{activeQuery.subject}</strong>
              </div>
              <div>
                <span>Current Status</span>
                <div>
                  <AdminStatusBadge
                    status={activeQuery.status}
                    label={formatQueryStatus(activeQuery.status)}
                  />
                </div>
              </div>
              <div>
                <span>
                  <Calendar size={12} aria-hidden="true" /> Submission Date
                </span>
                <strong>{formatDateTime(activeQuery.createdAt)}</strong>
              </div>
              {activeQuery.phone && (
                <div>
                  <span>Phone</span>
                  <strong>{activeQuery.phone}</strong>
                </div>
              )}
            </div>

            <div className="admin-queries__dialog-message">
              <span>Full Message</span>
              <p>{activeQuery.message || "No message content provided."}</p>
            </div>

            {(() => {
              const allowedTransitions = getAllowedQueryTransitions(
                activeQuery.status,
              );

              if (allowedTransitions.length === 0) {
                return (
                  <p className="admin-queries__terminal-note">
                    This contact query is marked as{" "}
                    <strong>{formatQueryStatus(activeQuery.status)}</strong>{" "}
                    (final status) and cannot be transitioned further.
                  </p>
                );
              }

              const transitionOptions = [
                {
                  value: activeQuery.status,
                  label: `${formatQueryStatus(activeQuery.status)} (Current)`,
                },
                ...allowedTransitions,
              ];

              return (
                <form
                  className="admin-queries__status-form"
                  onSubmit={handleUpdateStatus}
                >
                  <Select
                    id="query-detail-status"
                    label="Update Query Status"
                    options={transitionOptions}
                    placeholder={null}
                    value={detailStatus}
                    onChange={(e) => setDetailStatus(e.target.value)}
                    disabled={isUpdatingStatus}
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={
                      isUpdatingStatus || detailStatus === activeQuery.status
                    }
                    startIcon={
                      isUpdatingStatus ? (
                        <Loader2 size={15} className="admin-spin" />
                      ) : (
                        <Save size={15} />
                      )
                    }
                  >
                    {isUpdatingStatus ? "Updating..." : "Update Status"}
                  </Button>
                </form>
              );
            })()}
          </div>
        )}
      </AdminDialog>

      {/* ================= Confirm Delete Dialog (DELETE /api/queries/:id) ================= */}
      <AdminDialog
        isOpen={Boolean(queryToDelete)}
        onClose={() => !isDeleting && setQueryToDelete(null)}
        title="Delete Contact Query"
        description="This permanently removes the contact submission from the database."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setQueryToDelete(null)}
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
              {isDeleting ? "Deleting..." : "Delete Query"}
            </Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          Are you sure you want to delete query{" "}
          <strong>#{queryToDelete?.id}</strong> from{" "}
          <strong>{queryToDelete?.name}</strong>?
        </p>
      </AdminDialog>
    </div>
  );
};

export default AdminQueriesPage;
