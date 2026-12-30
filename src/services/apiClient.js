/* ==========================================================================
   CENTRALIZED API CLIENT
   Uses VITE_API_BASE_URL exclusively (never hardcodes a backend origin).
   Supports HttpOnly cookie credentials (`credentials: "include"`), global 401
   interception, JSON requests, Blob file downloads, multipart/form-data
   uploads with progress, network failures, 404s, backend validation errors,
   and request aborts.
   ========================================================================== */

let unauthorizedHandler = null;

export class ApiError extends Error {
  constructor(
    message,
    { status = 0, code = "API_ERROR", errors = null, data = null } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
    this.data = data;
  }
}

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = typeof handler === "function" ? handler : null;
};

export const getApiBaseUrl = () => {
  const raw = import.meta.env.VITE_API_BASE_URL;
  if (typeof raw !== "string" || !raw.trim()) {
    throw new ApiError(
      "API URL is not configured. Please set VITE_API_BASE_URL in your environment.",
      { status: 0, code: "CONFIG_ERROR" },
    );
  }
  return raw.trim().replace(/\/+$/, "");
};

export const buildApiUrl = (path, query = null) => {
  const base = getApiBaseUrl();

  // Avoid duplicate `/api/api/...` if VITE_API_BASE_URL already ends with `/api`
  const normalizedBase =
    base.endsWith("/api") && path.startsWith("/api/")
      ? base.slice(0, -4)
      : base;

  const fullPath = `${normalizedBase}${path.startsWith("/") ? path : `/${path}`}`;

  if (!query || typeof query !== "object") return fullPath;

  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params.append(key, String(value).trim());
    }
  });

  const qs = params.toString();
  if (!qs) return fullPath;
  return `${fullPath}${fullPath.includes("?") ? "&" : "?"}${qs}`;
};

const parseResponseBody = async (response) => {
  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  const text = await response.text();
  return text || null;
};

const extractFieldErrors = (payload) => {
  if (!payload || typeof payload !== "object") return null;

  if (Array.isArray(payload.errors)) {
    const mapped = {};
    payload.errors.forEach((item) => {
      if (!item || typeof item !== "object") return;
      const key = item.path || item.param || item.field;
      const msg = item.msg || item.message;
      if (key && msg && !mapped[key]) {
        mapped[key] = msg;
      }
    });
    return Object.keys(mapped).length > 0 ? mapped : null;
  }

  if (payload.errors && typeof payload.errors === "object") {
    const mapped = {};
    Object.entries(payload.errors).forEach(([key, value]) => {
      if (typeof value === "string" && value.trim()) {
        mapped[key] = value.trim();
      } else if (Array.isArray(value) && value[0]) {
        mapped[key] = String(value[0]);
      }
    });
    return Object.keys(mapped).length > 0 ? mapped : null;
  }

  if (payload.fieldErrors && typeof payload.fieldErrors === "object") {
    return extractFieldErrors({ errors: payload.fieldErrors });
  }

  return null;
};

const resolveErrorMessage = (payload, status) => {
  if (payload && typeof payload === "object") {
    const serverMessage = payload.message || payload.error;
    if (typeof serverMessage === "string" && serverMessage.trim()) {
      return serverMessage.trim();
    }
    if (Array.isArray(payload.errors) && payload.errors[0]) {
      const first = payload.errors[0];
      const msg = first.msg || first.message;
      if (typeof msg === "string" && msg.trim()) return msg.trim();
    }
  }

  if (status === 401) {
    return "Your session has expired or you are not authorized. Please sign in again.";
  }
  if (status === 403) {
    return "You do not have permission to perform this action.";
  }
  if (status === 400 || status === 422) {
    return "Some submitted fields are invalid. Please review and try again.";
  }
  if (status === 404) {
    return "The requested resource could not be found.";
  }
  if (status === 409) {
    return "A conflicting record already exists (for example, you may have already applied to this job).";
  }
  if (status === 413) {
    return "The uploaded file exceeds the 5 MB maximum allowed size.";
  }
  if (status === 429) {
    return "Too many requests. Please wait a moment before trying again.";
  }
  if (status === 502 || status === 503 || status === 504) {
    return "The server is temporarily unavailable. Please try again in a moment.";
  }
  if (status >= 500) {
    return "A server error occurred while processing your request. Please try again.";
  }
  return "We could not complete your request. Please try again.";
};

export const apiRequest = async (
  path,
  {
    method = "GET",
    body = undefined,
    query = null,
    headers = {},
    signal = undefined,
    withCredentials = false,
    responseType = "json",
    skipUnauthorizedHandler = false,
  } = {},
) => {
  const url = buildApiUrl(path, query);
  const requestHeaders = {
    Accept: responseType === "blob" ? "*/*" : "application/json",
    ...headers,
  };

  let requestBody = body;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  if (
    body !== undefined &&
    body !== null &&
    !isFormData &&
    typeof body !== "string"
  ) {
    requestHeaders["Content-Type"] = "application/json";
    requestBody = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: requestBody,
      signal,
      credentials: withCredentials ? "include" : "same-origin",
    });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      "Unable to reach the server. Please check your internet connection or try again later.",
      { status: 0, code: "NETWORK_ERROR" },
    );
  }

  if (!response.ok) {
    const payload = await parseResponseBody(response);
    const code =
      response.status === 401
        ? "UNAUTHORIZED"
        : response.status === 403
          ? "FORBIDDEN"
          : response.status === 404
            ? "NOT_FOUND"
            : response.status === 400 || response.status === 422
              ? "VALIDATION_ERROR"
              : response.status >= 500
                ? "SERVER_ERROR"
                : "HTTP_ERROR";

    const apiError = new ApiError(
      resolveErrorMessage(payload, response.status),
      {
        status: response.status,
        code,
        errors: extractFieldErrors(payload),
        data: payload,
      },
    );

    if (
      response.status === 401 &&
      withCredentials &&
      !skipUnauthorizedHandler &&
      unauthorizedHandler
    ) {
      unauthorizedHandler(apiError);
    }

    throw apiError;
  }

  if (responseType === "blob") {
    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition") || "";
    const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^";]+)/i);
    const filename = match
      ? decodeURIComponent(match[1].replace(/"/g, ""))
      : null;
    return {
      blob,
      filename,
      contentType: response.headers.get("content-type") || blob.type || "",
    };
  }

  return parseResponseBody(response);
};

/**
 * Multipart FormData uploader using XMLHttpRequest to expose real file upload
 * progress (0-100%) while preserving identical ApiError normalization.
 */
export const apiUploadFormData = (
  path,
  formData,
  {
    onProgress = null,
    signal = undefined,
    withCredentials = false,
    skipUnauthorizedHandler = false,
  } = {},
) => {
  const url = buildApiUrl(path);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url, true);
    xhr.withCredentials = Boolean(withCredentials);
    xhr.setRequestHeader("Accept", "application/json");

    const onAbort = () => {
      xhr.abort();
      const abortErr = new Error("Request aborted");
      abortErr.name = "AbortError";
      reject(abortErr);
    };

    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener("abort", onAbort, { once: true });
    }

    const cleanup = () => {
      if (signal) {
        signal.removeEventListener("abort", onAbort);
      }
    };

    if (typeof onProgress === "function" && xhr.upload) {
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable && event.total > 0) {
          const percent = Math.min(
            100,
            Math.round((event.loaded / event.total) * 100),
          );
          onProgress(percent);
        }
      });
    }

    xhr.addEventListener("load", () => {
      cleanup();

      let payload = null;
      const contentType = xhr.getResponseHeader("content-type") || "";
      if (xhr.responseText) {
        if (contentType.includes("application/json")) {
          try {
            payload = JSON.parse(xhr.responseText);
          } catch {
            payload = null;
          }
        } else {
          try {
            payload = JSON.parse(xhr.responseText);
          } catch {
            payload = xhr.responseText;
          }
        }
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        if (typeof onProgress === "function") onProgress(100);
        resolve(payload);
        return;
      }

      const code =
        xhr.status === 401
          ? "UNAUTHORIZED"
          : xhr.status === 403
            ? "FORBIDDEN"
            : xhr.status === 404
              ? "NOT_FOUND"
              : xhr.status === 400 || xhr.status === 422
                ? "VALIDATION_ERROR"
                : xhr.status >= 500
                  ? "SERVER_ERROR"
                  : "HTTP_ERROR";

      const apiError = new ApiError(resolveErrorMessage(payload, xhr.status), {
        status: xhr.status,
        code,
        errors: extractFieldErrors(payload),
        data: payload,
      });

      if (
        xhr.status === 401 &&
        withCredentials &&
        !skipUnauthorizedHandler &&
        unauthorizedHandler
      ) {
        unauthorizedHandler(apiError);
      }

      reject(apiError);
    });

    xhr.addEventListener("error", () => {
      cleanup();
      reject(
        new ApiError(
          "Unable to reach the server. Please check your internet connection and try again.",
          { status: 0, code: "NETWORK_ERROR" },
        ),
      );
    });

    xhr.addEventListener("timeout", () => {
      cleanup();
      reject(
        new ApiError(
          "The upload timed out before completing. Please try again.",
          { status: 0, code: "TIMEOUT_ERROR" },
        ),
      );
    });

    xhr.send(formData);
  });
};
