import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";

import logo from "../../assets/images/logo.webp";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { useAdminAuth } from "../../context/AdminAuthContext";
import { applyPageSeo } from "../../lib/pageMeta";
import { notifySuccess } from "../../utils/notify";
import { isValidEmail } from "../../utils/validation";
import "./AdminLoginPage.css";

const AdminLoginPage = () => {
  const { isAuthenticated, isLoading, sessionError, login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requestedFrom = location.state?.from;
  const redirectTarget =
    typeof requestedFrom === "string" &&
    requestedFrom.startsWith("/admin") &&
    !requestedFrom.startsWith("/admin/login")
      ? requestedFrom
      : "/admin/dashboard";

  useEffect(() => {
    applyPageSeo({
      meta: {
        title: "Admin Sign In | Scaalable",
        description: "Restricted administrator sign-in for Scaalable Career Portal.",
        canonical: null,
        robots: "noindex, nofollow",
      },
      jsonLd: [],
    });
  }, []);

  if (isLoading) {
    return (
      <div className="admin-auth-gate" role="status" aria-live="polite">
        <div className="admin-auth-gate__card">
          <Loader2 size={28} className="admin-spin" aria-hidden="true" />
          <p>Checking administrator session...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const validate = () => {
    const next = {};
    if (!email.trim()) {
      next.email = "Email address is required.";
    } else if (!isValidEmail(email)) {
      next.email = "Please enter a valid email address.";
    }

    if (!password) {
      next.password = "Password is required.";
    }
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await login({ email: email.trim(), password });
      notifySuccess("Signed In", "Welcome to the Scaalable Admin Portal.");
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      if (err?.errors && typeof err.errors === "object") {
        setFieldErrors(err.errors);
      }
      setError(
        err?.message || "Invalid email or password. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayError = error || sessionError;

  return (
    <div className="admin-login">
      <div className="admin-login__card">
        <div className="admin-login__brand">
          <img src={logo} alt="Scaalable" className="admin-login__logo" />
          <span className="admin-login__badge">
            <ShieldCheck size={14} aria-hidden="true" />
            <span>Admin Portal</span>
          </span>
        </div>

        <h1 className="admin-login__title">Administrator Sign In</h1>
        <p className="admin-login__subtitle">
          Sign in with your authorized Scaalable admin credentials to manage
          jobs, applications, and contact queries.
        </p>

        {displayError && (
          <div className="admin-login__error" role="alert">
            <AlertCircle size={17} aria-hidden="true" />
            <span>{displayError}</span>
          </div>
        )}

        <form className="admin-login__form" onSubmit={handleSubmit} noValidate>
          <Input
            id="admin-email"
            name="email"
            label="Email Address *"
            type="email"
            placeholder="admin@scaalable.com"
            autoComplete="username"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: "" }));
              }
              if (error) setError("");
            }}
            error={fieldErrors.email}
            disabled={isSubmitting}
            required
          />

          <div className="admin-login__password-field">
            <Input
              id="admin-password"
              name="password"
              label="Password *"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: "" }));
                }
                if (error) setError("");
              }}
              error={fieldErrors.password}
              disabled={isSubmitting}
              required
            />
            <button
              type="button"
              className="admin-login__toggle-pw"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              disabled={isSubmitting}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={isSubmitting}
            startIcon={
              isSubmitting ? (
                <Loader2 size={18} className="admin-spin" />
              ) : (
                <Lock size={17} />
              )
            }
          >
            {isSubmitting ? "Signing In..." : "Sign In"}
          </Button>
        </form>

        <div className="admin-login__footer">
          <Link to="/careers" className="admin-login__back">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Scaalable Careers</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
