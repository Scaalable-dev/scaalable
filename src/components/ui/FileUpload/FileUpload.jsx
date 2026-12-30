import { useRef, useState } from "react";
import { FileText, UploadCloud, X } from "lucide-react";
import "./FileUpload.css";

const DEFAULT_ACCEPT = ".pdf,.doc,.docx";
const DEFAULT_MAX_MB = 5;

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const formatBytes = (bytes) => {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const FileUpload = ({
  id = "resume",
  label = "Resume / CV",
  file,
  onChange,
  onValidationError,
  error,
  accept = DEFAULT_ACCEPT,
  maxSizeMb = DEFAULT_MAX_MB,
  required = false,
  disabled = false,
  helperText = "PDF, DOC, or DOCX — Maximum file size 5 MB",
}) => {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const allowedExtensions = accept
    .split(",")
    .map((ext) => ext.trim().toLowerCase())
    .filter(Boolean);

  const validateAndSelect = (selectedFile) => {
    if (!selectedFile) return;

    const lowerName = selectedFile.name.toLowerCase();
    const matchesExt =
      allowedExtensions.length === 0 ||
      allowedExtensions.some((ext) => lowerName.endsWith(ext));

    // Check MIME only when browser provides a non-empty, non-generic type
    const hasSpecificMime =
      Boolean(selectedFile.type) &&
      selectedFile.type !== "application/octet-stream";
    const matchesMime =
      !hasSpecificMime || ALLOWED_MIME_TYPES.has(selectedFile.type);

    if (!matchesExt || !matchesMime) {
      onValidationError?.(
        "Unsupported file format. Please upload a PDF, DOC, or DOCX file.",
      );
      return;
    }

    if (selectedFile.size === 0) {
      onValidationError?.("The selected file is empty. Please choose a valid resume.");
      return;
    }

    if (selectedFile.size > maxSizeMb * 1024 * 1024) {
      onValidationError?.(
        `File is too large (${formatBytes(selectedFile.size)}). Maximum allowed size is ${maxSizeMb} MB.`,
      );
      return;
    }

    onValidationError?.("");
    onChange?.(selectedFile);
  };

  const handleInputChange = (event) => {
    const selected = event.target.files?.[0] ?? null;
    if (selected) {
      validateAndSelect(selected);
    }
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const dropped = event.dataTransfer.files?.[0] ?? null;
    if (dropped) {
      validateAndSelect(dropped);
    }
  };

  const handleClear = (event) => {
    event.stopPropagation();
    onValidationError?.("");
    onChange?.(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="file-upload">
      {label && (
        <label htmlFor={id} className="file-upload__label">
          {label} {required && <span className="file-upload__required">*</span>}
        </label>
      )}

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        className="visually-hidden"
        onChange={handleInputChange}
        disabled={disabled}
      />

      {!file ? (
        <div
          className={[
            "file-upload__dropzone",
            isDragging && "file-upload__dropzone--dragging",
            error && "file-upload__dropzone--error",
            disabled && "file-upload__dropzone--disabled",
          ]
            .filter(Boolean)
            .join(" ")}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-describedby={`${id}-hint`}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={(e) => {
            if (!disabled && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <span className="file-upload__icon" aria-hidden="true">
            <UploadCloud size={26} strokeWidth={2} />
          </span>
          <p className="file-upload__prompt">
            <strong>Click to upload</strong> or drag and drop your resume here
          </p>
          <span id={`${id}-hint`} className="file-upload__hint">
            {helperText}
          </span>
        </div>
      ) : (
        <div
          className={`file-upload__selected ${error ? "file-upload__selected--error" : ""}`}
        >
          <div className="file-upload__selected-info">
            <span className="file-upload__selected-icon" aria-hidden="true">
              <FileText size={20} />
            </span>
            <div className="file-upload__selected-meta">
              <span className="file-upload__filename">{file.name}</span>
              <span className="file-upload__filesize">
                {formatBytes(file.size)}
              </span>
            </div>
          </div>

          <div className="file-upload__selected-actions">
            <button
              type="button"
              className="file-upload__replace"
              onClick={() => inputRef.current?.click()}
              disabled={disabled}
            >
              Replace File
            </button>
            <button
              type="button"
              className="file-upload__remove"
              onClick={handleClear}
              disabled={disabled}
              aria-label="Remove uploaded file"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {error && (
        <span className="file-upload__error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export default FileUpload;
