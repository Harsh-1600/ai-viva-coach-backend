import React from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

/**
 * Reusable Alert banner component for errors, warnings, successes, and informational notes.
 */
export default function Alert({
  variant = 'error',
  title,
  children,
  onDismiss,
  className = '',
}) {
  const variantConfig = {
    error: {
      icon: AlertCircle,
      bg: 'bg-rose-500/10 border-rose-500/20 text-rose-300',
      iconColor: 'text-rose-400',
      titleColor: 'text-rose-200',
    },
    warning: {
      icon: AlertTriangle,
      bg: 'bg-amber-500/10 border-amber-500/20 text-amber-300',
      iconColor: 'text-amber-400',
      titleColor: 'text-amber-200',
    },
    success: {
      icon: CheckCircle2,
      bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300',
      iconColor: 'text-emerald-400',
      titleColor: 'text-emerald-200',
    },
    info: {
      icon: Info,
      bg: 'bg-sky-500/10 border-sky-500/20 text-sky-300',
      iconColor: 'text-sky-400',
      titleColor: 'text-sky-200',
    },
  };

  const current = variantConfig[variant] || variantConfig.info;
  const Icon = current.icon;

  // Defensively convert any object or array children into safe renderable content
  let safeChildren = children;
  if (safeChildren && typeof safeChildren === 'object' && !React.isValidElement(safeChildren)) {
    if (Array.isArray(safeChildren)) {
      safeChildren = safeChildren.map((item, idx) => (
        <div key={idx}>
          {typeof item === 'object' && !React.isValidElement(item)
            ? (item.msg || item.message || JSON.stringify(item))
            : String(item)}
        </div>
      ));
    } else {
      safeChildren = safeChildren.msg || safeChildren.message || safeChildren.detail || JSON.stringify(safeChildren);
    }
  }

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 p-4 rounded-xl border ${current.bg} text-xs leading-relaxed animate-fade-in ${className}`}
    >
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${current.iconColor}`} />
      <div className="flex-1 space-y-0.5">
        {title && <p className={`font-semibold ${current.titleColor}`}>{title}</p>}
        <div>{safeChildren}</div>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="text-current opacity-60 hover:opacity-100 transition-opacity p-0.5"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
