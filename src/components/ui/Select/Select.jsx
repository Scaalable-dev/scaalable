import "./Select.css";

const Select = ({
  label,
  id,
  error,
  options = [],
  placeholder = "Select an option",
  className = "",
  value,
  defaultValue,
  ...props
}) => {
  const isControlled = value !== undefined;
  const selectValueProps = isControlled
    ? { value }
    : { defaultValue: defaultValue ?? "" };

  return (
    <div className={`select-group ${className}`.trim()}>
      {label && (
        <label htmlFor={id} className="select-group__label">
          {label}
        </label>
      )}

      <div className="select-group__control">
        <select
          id={id}
          className={`select ${error ? "select--error" : ""}`}
          {...selectValueProps}
          {...props}
        >
          {placeholder !== null && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}

          {options.map((option) => {
            const optValue =
              typeof option === "object" && option !== null
                ? option.value
                : option;
            const optLabel =
              typeof option === "object" && option !== null
                ? option.label
                : option;

            return (
              <option key={String(optValue)} value={optValue}>
                {optLabel}
              </option>
            );
          })}
        </select>
      </div>

      {error && <span className="select-group__error">{error}</span>}
    </div>
  );
};

export default Select;
