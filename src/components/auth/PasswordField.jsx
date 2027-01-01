import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function PasswordField({
  id,
  name,
  label,
  autoComplete,
  helpId,
  helpText,
  errorId,
  error,
  onChange,
}) {
  const [visible, setVisible] = useState(false);

  const describedBy = [
    helpText ? helpId : null,
    error ? errorId : null,
  ].filter(Boolean).join(' ') || undefined;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          onChange={onChange}
          required
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
        />
        <button
          type="button"
          className="input-toggle"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      {helpText && <small id={helpId}>{helpText}</small>}
      {error && <p id={errorId} className="field-error" role="alert">{error}</p>}
    </div>
  );
}
