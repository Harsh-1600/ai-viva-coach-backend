import React from 'react';

/**
 * Reusable animated skeleton placeholder for loading cards and data tables.
 */
export default function Skeleton({
  variant = 'rectangular',
  width,
  height,
  className = '',
}) {
  const variantStyles = {
    circular: 'rounded-full',
    rectangular: 'rounded-xl',
    text: 'rounded-md h-3.5 w-3/4 my-1',
  };

  const style = {};
  if (width) style.width = width;
  if (height) style.height = height;

  return (
    <div
      style={style}
      className={`animate-pulse bg-slate-800/80 ${variantStyles[variant] || variantStyles.rectangular} ${className}`}
    />
  );
}
