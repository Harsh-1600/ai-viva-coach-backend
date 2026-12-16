import React, { forwardRef } from 'react';

/**
 * Reusable Textarea component with label, validation, character counter, and helper text.
 */
const Textarea = forwardRef(function Textarea(
  {
    label,
    id,
    name,
    rows = 4,
    error,
    helperText,
    required = false,
    maxLength,
    value,
    className = '',
    disabled = false,
    ...props
  },
  ref
) {
  const textareaId = id || name || `textarea-${Math.random().toString(36).substring(2, 9)}`;
  const currentLength = typeof value === 'string' ? value.length : 0;

  return (
    <div className="w-full space-y-1.5">
      <div className="flex items-center justify-between">
        {label && (
          <label htmlFor={textareaId} className="block text-xs font-semibold text-slate-300">
            {label} {required && <span className="text-rose-400">*</span>}
          </label>
        )}
        {maxLength && (
          <span className="text-[11px] text-slate-500">
            {currentLength} / {maxLength}
          </span>
        )}
      </div>

      <textarea
        ref={ref}
        id={textareaId}
        name={name}
        rows={rows}
        maxLength={maxLength}
        value={value}
        disabled={disabled}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${textareaId}-error` : helperText ? `${textareaId}-help` : undefined}
        className={`w-full rounded-xl bg-slate-900 border text-slate-100 text-sm placeholder-slate-500 p-3.5 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-50 disabled:bg-slate-950 resize-y ${
          error
            ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/30'
            : 'border-slate-800 focus:border-sky-500 focus:ring-sky-500/20'
        } ${className}`}
        {...props}
      />

      {error ? (
        <p id={`${textareaId}-error`} className="text-xs text-rose-400 font-medium animate-fade-in">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${textareaId}-help`} className="text-xs text-slate-400">
          {helperText}
        </p>
      ) : null}
    </div>
  );
});

export default Textarea;
