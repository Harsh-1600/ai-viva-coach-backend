import React from 'react';
import { BarChart3, HelpCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './Card';

/**
 * Reusable wrapper for Recharts data visualizations with header, legend, and empty state.
 */
export default function ChartCard({
  title,
  description,
  icon: Icon = BarChart3,
  children,
  isEmpty = false,
  emptyMessage = 'No session data recorded yet. Complete an interview to generate analytics.',
  action = null,
  height = 'h-72',
  className = '',
}) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 shrink-0 mt-0.5">
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <CardTitle>{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
        </div>
        {action && <div>{action}</div>}
      </CardHeader>

      <CardContent>
        {isEmpty ? (
          <div className={`${height} flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-800 rounded-xl bg-slate-950/30`}>
            <HelpCircle className="w-8 h-8 text-slate-600 mb-2" />
            <p className="text-xs text-slate-400 max-w-sm">{emptyMessage}</p>
          </div>
        ) : (
          <div className={`w-full ${height}`}>{children}</div>
        )}
      </CardContent>
    </Card>
  );
}
