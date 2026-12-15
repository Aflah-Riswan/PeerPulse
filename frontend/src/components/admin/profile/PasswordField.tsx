import { Eye } from "lucide-react";

interface PasswordFieldProps {
  id: string;
  label: string;
  placeholder: string;
  helperText: string;
  minLength?: number;
}

export const PasswordField = ({
  id,
  label,
  placeholder,
  helperText,
  minLength,
}: PasswordFieldProps) => {
  return (
    <div className="settings-field-group">
      <label className="settings-field-label" htmlFor={id}>
        {label}
      </label>
      <div className="password-input-wrap">
        <input
          type="password"
          className="admin-form-input"
          id={id}
          placeholder={placeholder}
          minLength={minLength}
          required
        />
        <button
          type="button"
          className="password-toggle-btn"
          title="Show / Hide Password"
          aria-label={`Toggle ${label} visibility`}
        >
          <Eye size={16} strokeWidth={2.2} />
        </button>
      </div>
      <p className="settings-field-subtext">{helperText}</p>
    </div>
  );
};
