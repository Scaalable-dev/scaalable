import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft } from "lucide-react";

import Button from "../../components/ui/Button";
import JobForm from "../../components/admin/JobForm";
import {
  AdminAlert,
  AdminPageHeader,
  AdminPanel,
  AdminStateBox,
} from "../../components/admin/AdminUI";
import {
  createAdminJob,
  getAdminJobById,
  updateAdminJob,
} from "../../services/jobsService";
import { notifyError, notifySuccess } from "../../utils/notify";

const AdminJobEditorPage = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${id || "new"}:${reloadKey}`;

  const [loadState, setLoadState] = useState({
    key: isEditing ? null : requestKey,
    job: null,
    error: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [serverErrors, setServerErrors] = useState(null);

  useEffect(() => {
    if (!isEditing) return undefined;

    const controller = new AbortController();

    getAdminJobById(id, controller.signal)
      .then((fetched) => {
        if (controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          job: fetched,
          error: fetched ? "" : "Job opening could not be found.",
        });
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          job: null,
          error: err?.message || "Unable to load job details.",
        });
      });

    return () => controller.abort();
  }, [id, isEditing, requestKey]);

  const isLoading = isEditing && loadState.key !== requestKey;
  const { job, error: loadError } = loadState;

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setSubmitError("");
    setServerErrors(null);

    try {
      if (isEditing) {
        await updateAdminJob(id, payload);
        notifySuccess(
          "Job Updated",
          `"${payload.title}" has been saved successfully.`,
        );
      } else {
        await createAdminJob(payload);
        notifySuccess(
          "Job Created",
          `"${payload.title}" has been added to Manage Jobs.`,
        );
      }
      navigate("/admin/jobs");
    } catch (err) {
      if (err?.errors) {
        setServerErrors(err.errors);
      }
      const message = err?.message || "Could not save this job opening.";
      setSubmitError(message);
      notifyError("Save Failed", message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-job-editor">
      <AdminPageHeader
        title={isEditing ? "Edit Job Opening" : "Create Job Opening"}
        subtitle={
          isEditing
            ? "Update role description, requirements, or publication status."
            : "Fill out the role details below to publish on Scaalable Careers."
        }
        actions={
          <Button
            as={Link}
            to="/admin/jobs"
            variant="outline"
            size="sm"
            startIcon={<ArrowLeft size={15} />}
          >
            Back to Manage Jobs
          </Button>
        }
      />

      <AdminAlert message={submitError} />

      {isLoading ? (
        <AdminPanel>
          <AdminStateBox
            variant="loading"
            description="Loading job opening details..."
          />
        </AdminPanel>
      ) : isEditing && (loadError || !job) ? (
        <AdminPanel>
          <AdminStateBox
            variant="error"
            icon={AlertCircle}
            title="Unable to Load Job"
            description={loadError || "This job listing could not be found."}
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReloadKey((prev) => prev + 1)}
              >
                Try Again
              </Button>
            }
          />
        </AdminPanel>
      ) : (
        <JobForm
          key={job?.id || "create"}
          initialJob={job}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/admin/jobs")}
          isSubmitting={isSubmitting}
          submitLabel={isEditing ? "Save Changes" : "Create Job"}
          serverErrors={serverErrors}
        />
      )}
    </div>
  );
};

export default AdminJobEditorPage;
