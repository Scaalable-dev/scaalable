import { useEffect } from "react";
import { AlertCircle, Loader2, X } from "lucide-react";
import Button from "../ui/Button";
import "./AdminUI.css";

/* Consistent SaaS Admin Page Header */
export const AdminPageHeader = ({ title, subtitle, actions }) => (
  <div className="admin-page-header">
    <div>
      <h1 className="admin-page-title">{title}</h1>
      {subtitle && <p className="admin-page-subtitle">{subtitle}</p>}
    </div>
    {actions && <div className="admin-page-actions">{actions}</div>}
  </div>
);

/* Consistent SaaS Card / Panel */
export const AdminPanel = ({ title, subtitle, headerRight, children, className = "" }) => (
  <div className={`admin-panel ${className}`.trim()}>
    {(title || headerRight) && (
      <div className="admin-panel__header">
        <div>
          {title && <h2 className="admin-panel__title">{title}</h2>}
          {subtitle && <p className="admin-panel__subtitle">{subtitle}</p>}
        </div>
        {headerRight && (
          <div className="admin-panel__header-right">{headerRight}</div>
        )}
      </div>
    )}
    {children}
  </div>
);

/* Consistent Status Pill */
export const AdminStatusBadge = ({ status, label }) => {
  const normalized = String(status || "neutral").toLowerCase().trim();
  const display =
    label || normalized.charAt(0).toUpperCase() + normalized.slice(1);
  return (
    <span className={`admin-badge admin-badge--${normalized}`}>
      <span className="admin-badge__dot" aria-hidden="true" />
      <span>{display}</span>
    </span>
  );
};

/* Consistent Error Alert Banner */
export const AdminAlert = ({ message, onRetry, retryLabel = "Retry" }) => {
  if (!message) return null;
  return (
    <div className="admin-alert" role="alert">
      <span className="admin-alert__text">
        <AlertCircle size={17} aria-hidden="true" />
        <span>{message}</span>
      </span>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
};

/* Consistent Loading / Empty / Error State Box */
export const AdminStateBox = ({
  variant = "empty",
  icon: Icon,
  title,
  description,
  action,
}) => (
  <div
    className={`admin-state-box admin-state-box--${variant}`}
    role={variant === "error" ? "alert" : "status"}
  >
    <div className={`admin-state-box__icon admin-state-box__icon--${variant}`}>
      {variant === "loading" ? (
        <Loader2 size={24} className="admin-spin" aria-hidden="true" />
      ) : Icon ? (
        <Icon size={24} strokeWidth={1.9} aria-hidden="true" />
      ) : null}
    </div>
    {title && <h3 className="admin-state-box__title">{title}</h3>}
    {description && <p className="admin-state-box__desc">{description}</p>}
    {action && <div className="admin-state-box__action">{action}</div>}
  </div>
);

/* Consistent Accessible Confirmation / Form Dialog */
export const AdminDialog = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="admin-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dialog-title"
      onClick={onClose}
    >
      <div
        className={`admin-dialog__panel admin-dialog__panel--${size}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-dialog__header">
          <div>
            <h2 id="admin-dialog-title" className="admin-dialog__title">
              {title}
            </h2>
            {description && (
              <p className="admin-dialog__desc">{description}</p>
            )}
          </div>
          <button
            type="button"
            className="admin-dialog__close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-dialog__body">{children}</div>

        {footer && <div className="admin-dialog__footer">{footer}</div>}
      </div>
    </div>
  );
};
