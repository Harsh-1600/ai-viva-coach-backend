import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Reusable Select dropdown component.
 */
const Select = forwardRef(function Select(
  {
    label,
    id,
    name,
    options = [],
    error,
    helperText,
    required = false,
    className = '',
    disabled = false,
    ...props
  },
  ref
) {
  const selectId = id || name || `select-${Math.random().toString(36).substring(2, 9)}`;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold text-slate-300">
          {label} {required && <span className="text-rose-400">*</span>}
        </label>
      )}

      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          name={name}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${selectId}-error` : helperText ? `${selectId}-help` : undefined}
          className={`w-full rounded-xl bg-slate-900 border text-slate-100 text-sm appearance-none px-3.5 py-2.5 pr-10 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-50 disabled:bg-slate-950 ${
            error
              ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/30'
              : 'border-slate-800 focus:border-sky-500 focus:ring-sky-500/20'
          } ${className}`}
          {...props}
        >
          {options.map((opt) => {
            const val = typeof opt === 'object' ? opt.value : opt;
            const text = typeof opt === 'object' ? opt.label : opt;
            return (
              <option key={val} value={val} className="bg-slate-900 text-slate-100">
                {text}
              </option>
            );
          })}
        </select>
        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>

      {error ? (
        <p id={`${selectId}-error`} className="text-xs text-rose-400 font-medium">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${selectId}-help`} className="text-xs text-slate-400">
          {helperText}
        </p>
      ) : null}
    </div>
  );
});

export default Select;
