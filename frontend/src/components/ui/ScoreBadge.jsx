import React from 'react';

/**
 * Reusable ScoreBadge component displaying numerical score and grade tiers.
 */
export default function ScoreBadge({
  score,
  size = 'md',
  showLabel = true,
  className = '',
}) {
  if (score === null || score === undefined) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
        N/A
      </span>
    );
  }

  const num = Math.round(Number(score));

  let tier = {
    label: 'Needs Focus',
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    ring: 'border-rose-500',
  };

  if (num >= 85) {
    tier = {
      label: 'Exceptional',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      ring: 'border-emerald-500',
    };
  } else if (num >= 70) {
    tier = {
      label: 'Proficient',
      color: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
      ring: 'border-sky-500',
    };
  } else if (num >= 50) {
    tier = {
      label: 'Developing',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      ring: 'border-amber-500',
    };
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1 font-semibold',
    lg: 'text-lg px-4 py-1.5 font-bold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-xl border ${tier.color} ${
        sizeClasses[size] || sizeClasses.md
      } ${className}`}
    >
      <span>{num}/100</span>
      {showLabel && (
        <span className="text-[11px] opacity-80 font-normal">({tier.label})</span>
      )}
    </span>
  );
}
