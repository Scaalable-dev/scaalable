import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Calendar,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Hash,
  Loader2,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  RefreshCw,
  Save,
  Sparkles,
  StickyNote,
} from "lucide-react";

import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import Textarea from "../../components/ui/Textarea";
import {
  AdminAlert,
  AdminDialog,
  AdminPageHeader,
  AdminPanel,
  AdminStateBox,
  AdminStatusBadge,
} from "../../components/admin/AdminUI";
import {
  addApplicationNote,
  downloadApplicationDocument,
  downloadApplicationResume,
  formatApplicationStatus,
  formatEmploymentStatus,
  formatNoticePeriod,
  getAdminApplicationById,
  getAllowedApplicationTransitions,
  getApplicationNotes,
  updateAdminApplicationStatus,
} from "../../services/applicationsService";
import { notifyError, notifySuccess } from "../../utils/notify";
import { formatDateTime, formatExperience } from "../../utils/formatters";
import "./AdminApplicationDetailPage.css";

const IMPORTANT_STATUSES = new Set(["REJECTED", "SELECTED"]);

const AdminApplicationDetailPage = () => {
  const { id } = useParams();

  const [appReloadKey, setAppReloadKey] = useState(0);
  const [notesReloadKey, setNotesReloadKey] = useState(0);

  const appRequestKey = `${id}:${appReloadKey}`;
  const notesRequestKey = `${id}:${notesReloadKey}`;

  const [appState, setAppState] = useState({
    key: null,
    application: null,
    error: "",
  });

  const [notesState, setNotesState] = useState({
    key: null,
    notes: [],
    error: "",
  });

  const [selectedStatus, setSelectedStatus] = useState("PENDING");
  const [confirmStatusTarget, setConfirmStatusTarget] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [newNote, setNewNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [isAddingNote, setIsAddingNote] = useState(false);

  const [isDownloadingResume, setIsDownloadingResume] = useState(false);
  const [isDownloadingDoc, setIsDownloadingDoc] = useState(false);

  // Load application details via GET /api/applications/:id
  useEffect(() => {
    const controller = new AbortController();

    getAdminApplicationById(id, controller.signal)
      .then((fetched) => {
        if (controller.signal.aborted) return;
        setAppState({
          key: appRequestKey,
          application: fetched,
          error: fetched ? "" : "Application could not be found.",
        });
        if (fetched) {
          setSelectedStatus(fetched.status);
        }
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setAppState({
          key: appRequestKey,
          application: null,
          error: err?.message || "Unable to load candidate application details.",
        });
      });

    return () => controller.abort();
  }, [id, appRequestKey]);

  // Load private admin notes via GET /api/applications/:id/notes
  useEffect(() => {
    const controller = new AbortController();

    getApplicationNotes(id, controller.signal)
      .then((list) => {
        if (controller.signal.aborted) return;
        setNotesState({
          key: notesRequestKey,
          notes: list,
          error: "",
        });
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setNotesState({
          key: notesRequestKey,
          notes: [],
          error: err?.message || "Unable to load admin notes.",
        });
      });

    return () => controller.abort();
  }, [id, notesRequestKey]);

  const isLoadingApp = appState.key !== appRequestKey;
  const isLoadingNotes = notesState.key !== notesRequestKey;
  const { application, error: appError } = appState;
  const { notes, error: notesError } = notesState;

  const commitStatusUpdate = async (targetStatus) => {
    setIsUpdatingStatus(true);
    try {
      await updateAdminApplicationStatus(id, targetStatus);
      notifySuccess(
        "Status Updated",
        `Application status changed to ${formatApplicationStatus(targetStatus)}.`,
      );
      setConfirmStatusTarget(null);
      // Refresh full application record from backend so status & updated_at stay authoritative
      setAppReloadKey((prev) => prev + 1);
    } catch (err) {
      notifyError(
        "Status Update Failed",
        err?.message || "Could not update application status.",
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleStatusFormSubmit = (event) => {
    event.preventDefault();
    if (!application || selectedStatus === application.status) return;

    if (IMPORTANT_STATUSES.has(selectedStatus)) {
      setConfirmStatusTarget(selectedStatus);
      return;
    }

    commitStatusUpdate(selectedStatus);
  };

  const handleAddNote = async (event) => {
    event.preventDefault();
    const trimmed = newNote.trim();
    if (!trimmed) {
      setNoteError("Please enter a note before saving.");
      return;
    }

    setNoteError("");
    setIsAddingNote(true);
    try {
      await addApplicationNote(id, trimmed);
      setNewNote("");
      notifySuccess("Note Added", "Private admin note has been saved.");
      setNotesReloadKey((prev) => prev + 1);
    } catch (err) {
      const msg = err?.message || "Could not save admin note.";
      setNoteError(msg);
      notifyError("Note Failed", msg);
    } finally {
      setIsAddingNote(false);
    }
  };

  const handleDownloadResume = async () => {
    if (!application) return;
    setIsDownloadingResume(true);
    try {
      await downloadApplicationResume(application);
    } catch (err) {
      notifyError(
        "Download Failed",
        err?.message || "Could not download the candidate's resume.",
      );
    } finally {
      setIsDownloadingResume(false);
    }
  };

  const handleDownloadDocument = async () => {
    if (!application) return;
    setIsDownloadingDoc(true);
    try {
      await downloadApplicationDocument(application);
    } catch (err) {
      notifyError(
        "Download Failed",
        err?.message || "Could not download the additional document.",
      );
    } finally {
      setIsDownloadingDoc(false);
    }
  };

  if (isLoadingApp) {
    return (
      <AdminPanel>
        <AdminStateBox
          variant="loading"
          description="Loading candidate application details..."
        />
      </AdminPanel>
    );
  }

  if (appError || !application) {
    return (
      <AdminPanel>
        <AdminStateBox
          variant="error"
          icon={AlertCircle}
          title="Unable to Load Application"
          description={appError || "Application not found."}
          action={
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAppReloadKey((prev) => prev + 1)}
              >
                Retry
              </Button>
              <Button
                as={Link}
                to="/admin/applications"
                variant="primary"
                size="sm"
                startIcon={<ArrowLeft size={15} />}
              >
                Back to Applications
              </Button>
            </div>
          }
        />
      </AdminPanel>
    );
  }

  return (
    <div className="admin-app-detail">
      <AdminPageHeader
        title={
          <span className="admin-app-detail__title-row">
            <span>{application.name}</span>
            <AdminStatusBadge
              status={application.status}
              label={formatApplicationStatus(application.status)}
            />
          </span>
        }
        subtitle={`Application #${application.id} · ${application.jobTitle}`}
        actions={
          <>
            <Button
              as={Link}
              to="/admin/applications"
              variant="outline"
              size="sm"
              startIcon={<ArrowLeft size={15} />}
            >
              Back to Applications
            </Button>
            <Button
              variant="outline"
              size="sm"
              startIcon={<RefreshCw size={15} />}
              onClick={() => {
                setAppReloadKey((prev) => prev + 1);
                setNotesReloadKey((prev) => prev + 1);
              }}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleDownloadResume}
              disabled={isDownloadingResume}
              startIcon={
                isDownloadingResume ? (
                  <Loader2 size={15} className="admin-spin" />
                ) : (
                  <Download size={15} />
                )
              }
            >
              {isDownloadingResume ? "Downloading..." : "Download Resume"}
            </Button>
          </>
        }
      />

      <div className="admin-app-detail__grid">
        {/* ================= Left Column: 6 Structured Sections ================= */}
        <div className="admin-app-detail__main">
          {/* 1. PERSONAL INFORMATION */}
          <AdminPanel title="1. Personal Information">
            <div className="admin-panel__body">
              <div className="admin-app-detail__meta-grid">
                <div className="admin-app-detail__meta-item">
                  <Mail size={16} aria-hidden="true" />
                  <div>
                    <span>Full Name</span>
                    <strong>{application.name || "—"}</strong>
                  </div>
                </div>

                <div className="admin-app-detail__meta-item">
                  <Mail size={16} aria-hidden="true" />
                  <div>
                    <span>Email</span>
                    <a href={`mailto:${application.email}`}>
                      {application.email || "—"}
                    </a>
                  </div>
                </div>

                <div className="admin-app-detail__meta-item">
                  <Phone size={16} aria-hidden="true" />
                  <div>
                    <span>Phone</span>
                    {application.phone ? (
                      <a href={`tel:${application.phone}`}>
                        {application.phone}
                      </a>
                    ) : (
                      <strong>—</strong>
                    )}
                  </div>
                </div>

                <div className="admin-app-detail__meta-item">
                  <MapPin size={16} aria-hidden="true" />
                  <div>
                    <span>Current Location</span>
                    <strong>{application.currentLocation || "—"}</strong>
                  </div>
                </div>
              </div>

              <div className="admin-app-detail__links">
                {application.linkedinUrl ? (
                  <a
                    href={application.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-app-detail__ext-link"
                  >
                    <Globe size={14} aria-hidden="true" />
                    <span>LinkedIn</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                ) : (
                  <span className="admin-app-detail__link-empty">
                    LinkedIn: Not provided
                  </span>
                )}

                {application.githubUrl ? (
                  <a
                    href={application.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-app-detail__ext-link"
                  >
                    <Globe size={14} aria-hidden="true" />
                    <span>GitHub</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                ) : (
                  <span className="admin-app-detail__link-empty">
                    GitHub: Not provided
                  </span>
                )}

                {application.portfolioUrl ? (
                  <a
                    href={application.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-app-detail__ext-link"
                  >
                    <Globe size={14} aria-hidden="true" />
                    <span>Portfolio</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                ) : (
                  <span className="admin-app-detail__link-empty">
                    Portfolio: Not provided
                  </span>
                )}
              </div>
            </div>
          </AdminPanel>

          {/* 2. PROFESSIONAL INFORMATION */}
          <AdminPanel title="2. Professional Information">
            <div className="admin-panel__body">
              <div className="admin-app-detail__kv-grid">
                <div className="admin-app-detail__kv">
                  <span>Job Position</span>
                  <strong>{application.jobTitle}</strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>Current Employment Status</span>
                  <strong>
                    {formatEmploymentStatus(application.currentEmploymentStatus)}
                  </strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>Total Experience</span>
                  <strong>
                    {formatExperience(application.totalExperience)}
                  </strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>Relevant Experience</span>
                  <strong>
                    {formatExperience(application.relevantExperience)}
                  </strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>Current Company</span>
                  <strong>{application.currentCompany || "—"}</strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>Current Designation</span>
                  <strong>{application.currentDesignation || "—"}</strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>Current CTC</span>
                  <strong>
                    {application.currentCtc !== "" &&
                    application.currentCtc !== null &&
                    application.currentCtc !== undefined
                      ? application.currentCtc
                      : "—"}
                  </strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>Expected CTC</span>
                  <strong>
                    {application.expectedCtc !== "" &&
                    application.expectedCtc !== null &&
                    application.expectedCtc !== undefined
                      ? application.expectedCtc
                      : "—"}
                  </strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>Notice Period</span>
                  <strong>
                    {formatNoticePeriod(application.noticePeriod)}
                  </strong>
                </div>
              </div>
            </div>
          </AdminPanel>

          {/* 3. EDUCATION */}
          <AdminPanel title="3. Education">
            <div className="admin-panel__body">
              <div className="admin-app-detail__kv-grid">
                <div className="admin-app-detail__kv">
                  <span>
                    <GraduationCap size={13} aria-hidden="true" /> Highest
                    Qualification
                  </span>
                  <strong>{application.highestQualification || "—"}</strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>Specialization</span>
                  <strong>{application.specialization || "—"}</strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>College / University</span>
                  <strong>{application.collegeName || "—"}</strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>Graduation Year</span>
                  <strong>{application.graduationYear || "—"}</strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>CGPA / Percentage</span>
                  <strong>{application.cgpaOrPercentage || "—"}</strong>
                </div>
              </div>
            </div>
          </AdminPanel>

          {/* 4. SKILLS */}
          <AdminPanel title="4. Skills">
            <div className="admin-panel__body">
              {application.skills.length > 0 ? (
                <div className="admin-app-detail__skills-list">
                  {application.skills.map((skill) => (
                    <span key={skill} className="admin-app-detail__skill-tag">
                      <Sparkles size={12} aria-hidden="true" />
                      <span>{skill}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="admin-app-detail__muted">No skills listed.</p>
              )}
            </div>
          </AdminPanel>

          {/* 5. DOCUMENTS */}
          <AdminPanel title="5. Documents">
            <div className="admin-panel__body admin-app-detail__doc-stack">
              <div className="admin-app-detail__resume-row">
                <div className="admin-app-detail__resume-info">
                  <FileText size={20} aria-hidden="true" />
                  <div>
                    <strong>
                      {application.resumeFilename || "Candidate Resume"}
                    </strong>
                    <span>
                      Protected download via authenticated admin session
                    </span>
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleDownloadResume}
                  disabled={isDownloadingResume}
                  startIcon={
                    isDownloadingResume ? (
                      <Loader2 size={14} className="admin-spin" />
                    ) : (
                      <Download size={14} />
                    )
                  }
                >
                  {isDownloadingResume ? "Downloading..." : "Download Resume"}
                </Button>
              </div>

              {application.hasAdditionalDocument && (
                <div className="admin-app-detail__resume-row">
                  <div className="admin-app-detail__resume-info">
                    <FileText size={20} aria-hidden="true" />
                    <div>
                      <strong>
                        {application.additionalDocumentFilename ||
                          "Additional Document"}
                      </strong>
                      <span>
                        Protected download via authenticated admin session
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadDocument}
                    disabled={isDownloadingDoc}
                    startIcon={
                      isDownloadingDoc ? (
                        <Loader2 size={14} className="admin-spin" />
                      ) : (
                        <Download size={14} />
                      )
                    }
                  >
                    {isDownloadingDoc ? "Downloading..." : "Download Document"}
                  </Button>
                </div>
              )}

              <div>
                <span className="admin-app-detail__sublabel">Cover Letter</span>
                <p className="admin-app-detail__cover">
                  {application.coverLetter || "No cover letter submitted."}
                </p>
              </div>
            </div>
          </AdminPanel>

          {/* 6. APPLICATION INFORMATION */}
          <AdminPanel title="6. Application Information">
            <div className="admin-panel__body">
              <div className="admin-app-detail__kv-grid">
                <div className="admin-app-detail__kv">
                  <span>
                    <Hash size={13} aria-hidden="true" /> Application ID
                  </span>
                  <strong>
                    #{application.id}
                    {application.referenceId
                      ? ` (${application.referenceId})`
                      : ""}
                  </strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>Current Status</span>
                  <div>
                    <AdminStatusBadge
                      status={application.status}
                      label={formatApplicationStatus(application.status)}
                    />
                  </div>
                </div>
                <div className="admin-app-detail__kv">
                  <span>
                    <Calendar size={13} aria-hidden="true" /> Submission Date
                  </span>
                  <strong>{formatDateTime(application.createdAt)}</strong>
                </div>
                <div className="admin-app-detail__kv">
                  <span>
                    <Clock size={13} aria-hidden="true" /> Last Updated
                  </span>
                  <strong>{formatDateTime(application.updatedAt)}</strong>
                </div>
              </div>
            </div>
          </AdminPanel>
        </div>

        {/* ================= Right Sidebar: Status & Private Admin Notes ================= */}
        <aside className="admin-app-detail__sidebar">
          {/* Status Management */}
          <AdminPanel
            title="Status Management"
            subtitle="Move this candidate through your recruitment workflow"
          >
            {(() => {
              const allowedTransitions = getAllowedApplicationTransitions(
                application.status,
              );

              if (allowedTransitions.length === 0) {
                return (
                  <div className="admin-panel__body admin-app-detail__review-form">
                    <div className="admin-app-detail__role-pill">
                      <Briefcase size={15} aria-hidden="true" />
                      <span>{application.jobTitle}</span>
                    </div>
                    <p className="admin-app-detail__terminal-note">
                      This application is marked as{" "}
                      <strong>
                        {formatApplicationStatus(application.status)}
                      </strong>{" "}
                      (final status) and cannot be transitioned further.
                    </p>
                  </div>
                );
              }

              const transitionOptions = [
                {
                  value: application.status,
                  label: `${formatApplicationStatus(application.status)} (Current)`,
                },
                ...allowedTransitions,
              ];

              return (
                <form
                  className="admin-panel__body admin-app-detail__review-form"
                  onSubmit={handleStatusFormSubmit}
                >
                  <div className="admin-app-detail__role-pill">
                    <Briefcase size={15} aria-hidden="true" />
                    <span>{application.jobTitle}</span>
                  </div>

                  <Select
                    id="admin-app-status"
                    label="Application Status"
                    options={transitionOptions}
                    placeholder={null}
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    disabled={isUpdatingStatus}
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    disabled={
                      isUpdatingStatus || selectedStatus === application.status
                    }
                    startIcon={
                      isUpdatingStatus ? (
                        <Loader2 size={16} className="admin-spin" />
                      ) : (
                        <Save size={16} />
                      )
                    }
                  >
                    {isUpdatingStatus ? "Updating Status..." : "Update Status"}
                  </Button>
                </form>
              );
            })()}
          </AdminPanel>

          {/* Private Admin Notes */}
          <AdminPanel
            title="Private Admin Notes"
            subtitle="Visible only to authorized Scaalable administrators"
          >
            <div className="admin-panel__body admin-app-detail__notes-wrap">
              <form
                className="admin-app-detail__note-form"
                onSubmit={handleAddNote}
                noValidate
              >
                <Textarea
                  id="admin-new-note"
                  label="Add a Private Note"
                  rows={3}
                  placeholder="Write screening feedback, interview observations, or follow-up items..."
                  value={newNote}
                  onChange={(e) => {
                    setNewNote(e.target.value);
                    if (noteError) setNoteError("");
                  }}
                  error={noteError}
                  disabled={isAddingNote}
                />

                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  fullWidth
                  disabled={isAddingNote}
                  startIcon={
                    isAddingNote ? (
                      <Loader2 size={15} className="admin-spin" />
                    ) : (
                      <MessageSquarePlus size={15} />
                    )
                  }
                >
                  {isAddingNote ? "Saving Note..." : "Add Note"}
                </Button>
              </form>

              <div className="admin-app-detail__notes-divider" />

              {isLoadingNotes ? (
                <div className="admin-app-detail__notes-loading">
                  <Loader2 size={18} className="admin-spin" />
                  <span>Loading previous notes...</span>
                </div>
              ) : notesError ? (
                <AdminAlert
                  message={notesError}
                  onRetry={() => setNotesReloadKey((prev) => prev + 1)}
                />
              ) : notes.length === 0 ? (
                <div className="admin-app-detail__notes-empty">
                  <StickyNote size={20} aria-hidden="true" />
                  <span>No private notes added yet.</span>
                </div>
              ) : (
                <ul className="admin-app-detail__notes-list">
                  {notes.map((entry) => (
                    <li key={entry.id} className="admin-app-detail__note-item">
                      <div className="admin-app-detail__note-meta">
                        <strong>{entry.authorName}</strong>
                        <span>{formatDateTime(entry.createdAt)}</span>
                      </div>
                      <p className="admin-app-detail__note-text">
                        {entry.note}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </AdminPanel>
        </aside>
      </div>

      {/* Confirmation Dialog for Important Status Transitions (REJECTED / SELECTED) */}
      <AdminDialog
        isOpen={Boolean(confirmStatusTarget)}
        onClose={() => !isUpdatingStatus && setConfirmStatusTarget(null)}
        title={`Confirm Status Change: ${formatApplicationStatus(confirmStatusTarget)}`}
        description="Please confirm this final recruitment decision before updating the candidate record."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmStatusTarget(null)}
              disabled={isUpdatingStatus}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              className={
                confirmStatusTarget === "REJECTED" ? "admin-btn-danger" : ""
              }
              onClick={() => commitStatusUpdate(confirmStatusTarget)}
              disabled={isUpdatingStatus}
            >
              {isUpdatingStatus
                ? "Updating..."
                : `Mark as ${formatApplicationStatus(confirmStatusTarget)}`}
            </Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          Are you sure you want to mark <strong>{application.name}</strong>&apos;s
          application for <strong>{application.jobTitle}</strong> as{" "}
          <strong>{formatApplicationStatus(confirmStatusTarget)}</strong>?
        </p>
      </AdminDialog>
    </div>
  );
};

export default AdminApplicationDetailPage;
