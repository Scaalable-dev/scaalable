import toast from "react-hot-toast";
import Toast from "../components/ui/Toast";

/* Uses toast.custom because main.jsx's <Toaster> strips default styles so
   every notification renders through Scaalable's custom Toast component. */
export const notifySuccess = (title, message = "", duration = 4500) =>
  toast.custom(
    (t) => (
      <Toast
        t={t}
        variant="success"
        title={title}
        message={message}
        duration={duration}
      />
    ),
    { duration },
  );

export const notifyError = (title, message = "", duration = 5500) =>
  toast.custom(
    (t) => (
      <Toast
        t={t}
        variant="error"
        title={title}
        message={message}
        duration={duration}
      />
    ),
    { duration },
  );
