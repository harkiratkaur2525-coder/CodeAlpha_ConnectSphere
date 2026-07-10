import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome } from 'react-icons/fa';

export const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 text-center">
      <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-8 shadow-xl max-w-sm">
        <h1 className="text-7xl font-black bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">
          404
        </h1>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-4">Page Not Found</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
          The link you followed may be broken, or the page has been moved or deleted.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-primary-500 text-white px-5 py-3 text-xs font-bold hover:bg-primary-600 transition-colors shadow-md shadow-primary-500/10"
        >
          <FaHome /> Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
