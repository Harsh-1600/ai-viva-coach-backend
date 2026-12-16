import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="font-medium text-slate-600">Viva Coach &mdash; Oral Assessment &amp; Interview Preparation</p>
        <p className="text-slate-400">&copy; 2026 Viva Coach. All rights reserved.</p>
      </div>
    </footer>
  );
}
