import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  FolderX,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import Container from "../ui/Container";
import SectionHeading from "../ui/SectionHeading";
import Button from "../ui/Button";
import Reveal from "../ui/Reveal";
import JobCard from "./JobCard";
import { getPublicJobs } from "../../services/jobsService";
import "./JobOpeningsSection.css";

const emptySubscribe = () => () => {};

const INITIAL_PAGINATION = {
  page: 1,
  totalPages: 1,
  total: 0,
  hasBackendPagination: false,
};

const JobOpeningsSection = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const requestKey = `${currentPage}:${reloadKey}`;

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const [fetchState, setFetchState] = useState({
    key: null,
    jobs: [],
    pagination: INITIAL_PAGINATION,
    error: "",
  });

  // Category tabs + search + structured filters (Department, Employment Type, Location)
  const [selectedCategory, setSelectedCategory] = useState("All Roles");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [selectedEmploymentType, setSelectedEmploymentType] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");

  // Preserve discovered filter options across paginated backend requests
  const [knownOptions, setKnownOptions] = useState({
    categories: [],
    departments: [],
    employmentTypes: [],
    locations: [],
  });

  useEffect(() => {
    if (!isHydrated) return undefined;

    const controller = new AbortController();

    getPublicJobs(
      { page: currentPage > 1 ? currentPage : undefined },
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

        setKnownOptions((prev) => {
          const mergeUnique = (existing, incoming) =>
            Array.from(
              new Set([...existing, ...incoming.filter(Boolean)]),
            ).sort((a, b) => a.localeCompare(b));

          return {
            categories: mergeUnique(
              prev.categories,
              result.jobs.map((j) => j.category),
            ),
            departments: mergeUnique(
              prev.departments,
              result.jobs.map((j) => j.department),
            ),
            employmentTypes: mergeUnique(
              prev.employmentTypes,
              result.jobs.map((j) => j.employmentType),
            ),
            locations: mergeUnique(
              prev.locations,
              result.jobs.map((j) => j.location || j.workMode),
            ),
          };
        });
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setFetchState({
          key: requestKey,
          jobs: [],
          pagination: INITIAL_PAGINATION,
          error:
            err?.message ||
            "We could not load open positions right now. Please try again.",
        });
      });

    return () => controller.abort();
  }, [isHydrated, currentPage, requestKey]);

  const isLoading = isHydrated && fetchState.key !== requestKey;
  const { jobs, pagination, error } = fetchState;

  const categories = useMemo(
    () => ["All Roles", ...knownOptions.categories],
    [knownOptions.categories],
  );

  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : "All Roles";

  const filteredJobs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return jobs.filter((job) => {
      const matchesCategory =
        activeCategory === "All Roles" || job.category === activeCategory;

      const matchesDepartment =
        selectedDepartment === "all" || job.department === selectedDepartment;

      const matchesEmploymentType =
        selectedEmploymentType === "all" ||
        job.employmentType === selectedEmploymentType;

      const jobLocation = job.location || job.workMode || "";
      const matchesLocation =
        selectedLocation === "all" || jobLocation === selectedLocation;

      const matchesQuery =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.shortDescription.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        job.category.toLowerCase().includes(q) ||
        jobLocation.toLowerCase().includes(q) ||
        job.employmentType.toLowerCase().includes(q) ||
        (job.skills || []).some((skill) => skill.toLowerCase().includes(q));

      return (
        matchesCategory &&
        matchesDepartment &&
        matchesEmploymentType &&
        matchesLocation &&
        matchesQuery
      );
    });
  }, [
    jobs,
    activeCategory,
    selectedDepartment,
    selectedEmploymentType,
    selectedLocation,
    searchQuery,
  ]);

  const categoryCounts = useMemo(() => {
    const counts = { "All Roles": jobs.length };
    knownOptions.categories.forEach((cat) => {
      counts[cat] = jobs.filter((j) => j.category === cat).length;
    });
    return counts;
  }, [jobs, knownOptions.categories]);

  const hasActiveFilters =
    activeCategory !== "All Roles" ||
    selectedDepartment !== "all" ||
    selectedEmploymentType !== "all" ||
    selectedLocation !== "all" ||
    searchQuery.trim() !== "";

  const resetAllFilters = () => {
    setSelectedCategory("All Roles");
    setSelectedDepartment("all");
    setSelectedEmploymentType("all");
    setSelectedLocation("all");
    setSearchQuery("");
  };

  const handleRetry = () => {
    setReloadKey((prev) => prev + 1);
  };

  const handlePageChange = (nextPage) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === currentPage
    ) {
      return;
    }
    setCurrentPage(nextPage);
    document.getElementById("openings")?.scrollIntoView({ behavior: "smooth" });
  };

  const totalCountLabel =
    pagination.hasBackendPagination && pagination.total > jobs.length
      ? pagination.total
      : jobs.length;

  const allRemote =
    jobs.length > 0 &&
    jobs.every((job) =>
      `${job.location || ""} ${job.workMode || ""}`
        .toLowerCase()
        .includes("remote"),
    );

  return (
    <section
      className="job-openings"
      id="openings"
      aria-labelledby="openings-heading"
    >
      <Container>
        <SectionHeading
          badge="Current Openings"
          title="Hiring Ongoing for Posts"
          description="Explore our published opportunities and find a role that matches your skills and interests."
          className="job-openings__heading"
        />

        {/* Category Tabs + Search Bar */}
        <div className="job-openings__controls">
          <div
            className="job-openings__tabs"
            role="tablist"
            aria-label="Job category filters"
          >
            {categories.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`job-openings__tab ${isSelected ? "job-openings__tab--active" : ""}`}
                  onClick={() => setSelectedCategory(category)}
                  disabled={isLoading}
                >
                  <span className="job-openings__tab-label">{category}</span>
                  <span className="job-openings__tab-count">
                    {categoryCounts[category] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="job-openings__search-wrapper">
            <Search
              className="job-openings__search-icon"
              size={17}
              aria-hidden="true"
            />
            <input
              type="text"
              className="job-openings__search-input"
              placeholder="Search by role, department, or skill..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Filter jobs by title, department, or skill"
              disabled={isLoading}
            />
            {searchQuery && (
              <button
                type="button"
                className="job-openings__search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search query"
              >
                &times;
              </button>
            )}
          </div>
        </div>

        {/* Structured Filters: Department, Employment Type, Location */}
        <div className="job-openings__filters-bar" aria-label="Additional job filters">
          <span className="job-openings__filters-label">
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>Filter by</span>
          </span>

          <div className="job-openings__filter-selects">
            <select
              className="job-openings__filter-select"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              aria-label="Filter by department"
              disabled={isLoading}
            >
              <option value="all">All Departments</option>
              {knownOptions.departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              className="job-openings__filter-select"
              value={selectedEmploymentType}
              onChange={(e) => setSelectedEmploymentType(e.target.value)}
              aria-label="Filter by employment type"
              disabled={isLoading}
            >
              <option value="all">All Employment Types</option>
              {knownOptions.employmentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            <select
              className="job-openings__filter-select"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              aria-label="Filter by location"
              disabled={isLoading}
            >
              <option value="all">All Locations</option>
              {knownOptions.locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="job-openings__reset-link"
              onClick={resetAllFilters}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Results summary */}
        {!isLoading && !error && (
          <div className="job-openings__status-row">
            <span className="job-openings__count-text">
              Showing <strong>{filteredJobs.length}</strong> of{" "}
              {totalCountLabel} published{" "}
              {totalCountLabel === 1 ? "position" : "positions"}
              {pagination.hasBackendPagination && pagination.totalPages > 1
                ? ` (Page ${pagination.page} of ${pagination.totalPages})`
                : ""}
            </span>
            {allRemote && (
              <span className="job-openings__conditions-tag">
                All roles are 100% Remote
              </span>
            )}
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading ? (
          <div
            className="job-openings__grid"
            aria-busy="true"
            aria-label="Loading open positions"
          >
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <div key={index} className="job-openings__skeleton">
                <div className="job-openings__skeleton-row">
                  <span className="job-openings__skeleton-line job-openings__skeleton-line--sm" />
                  <span className="job-openings__skeleton-pill" />
                </div>
                <span className="job-openings__skeleton-line job-openings__skeleton-line--title" />
                <span className="job-openings__skeleton-line" />
                <span className="job-openings__skeleton-line job-openings__skeleton-line--md" />
                <div className="job-openings__skeleton-tags">
                  <span className="job-openings__skeleton-pill" />
                  <span className="job-openings__skeleton-pill" />
                  <span className="job-openings__skeleton-pill" />
                </div>
                <div className="job-openings__skeleton-actions">
                  <span className="job-openings__skeleton-btn" />
                  <span className="job-openings__skeleton-btn" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            className="job-openings__empty job-openings__empty--error"
            role="alert"
          >
            <div className="job-openings__empty-icon job-openings__empty-icon--error">
              <AlertCircle size={40} strokeWidth={1.6} />
            </div>
            <h3 className="job-openings__empty-title">
              Unable to load open positions
            </h3>
            <p className="job-openings__empty-text">{error}</p>
            <Button
              variant="outline"
              size="sm"
              startIcon={<RefreshCw size={15} />}
              onClick={handleRetry}
            >
              Try Again
            </Button>
          </div>
        ) : filteredJobs.length > 0 ? (
          <>
            <div className="job-openings__grid">
              {filteredJobs.map((job, index) => (
                <Reveal
                  key={job.routeId ?? job.id ?? index}
                  delay={index * 0.04}
                  amount={0.1}
                >
                  <JobCard job={job} />
                </Reveal>
              ))}
            </div>

            {pagination.hasBackendPagination && pagination.totalPages > 1 && (
              <nav
                className="job-openings__pagination"
                aria-label="Job openings pagination"
              >
                <Button
                  variant="outline"
                  size="sm"
                  startIcon={<ChevronLeft size={16} />}
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                >
                  Previous
                </Button>

                <div className="job-openings__page-numbers">
                  {Array.from(
                    { length: pagination.totalPages },
                    (_, idx) => idx + 1,
                  ).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      className={`job-openings__page-btn ${
                        pageNum === currentPage
                          ? "job-openings__page-btn--active"
                          : ""
                      }`}
                      onClick={() => handlePageChange(pageNum)}
                      aria-current={pageNum === currentPage ? "page" : undefined}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  endIcon={<ChevronRight size={16} />}
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= pagination.totalPages}
                >
                  Next
                </Button>
              </nav>
            )}
          </>
        ) : jobs.length === 0 ? (
          <div className="job-openings__empty">
            <div className="job-openings__empty-icon">
              <FolderX size={44} strokeWidth={1.5} />
            </div>
            <h3 className="job-openings__empty-title">
              No open roles at the moment
            </h3>
            <p className="job-openings__empty-text">
              We do not have any published job openings right now. Please check
              back soon for new opportunities at Scaalable.
            </p>
          </div>
        ) : (
          <div className="job-openings__empty">
            <div className="job-openings__empty-icon">
              <FolderX size={44} strokeWidth={1.5} />
            </div>
            <h3 className="job-openings__empty-title">No matching roles found</h3>
            <p className="job-openings__empty-text">
              We couldn&rsquo;t find any published position matching your
              current search and filter criteria.
            </p>
            <Button variant="outline" size="sm" onClick={resetAllFilters}>
              Reset Filters
            </Button>
          </div>
        )}
      </Container>
    </section>
  );
};

export default JobOpeningsSection;
