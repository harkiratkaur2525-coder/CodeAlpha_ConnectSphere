import React from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt } from 'react-icons/fa';

export const Forbidden = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 text-center">
      <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-8 shadow-xl max-w-sm">
        <div className="rounded-2xl bg-red-500/10 text-red-500 p-4 inline-block mb-4">
          <FaShieldAlt className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Access Forbidden</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
          You do not have the required permissions to access this administrative board page.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-primary-500 text-white px-5 py-3 text-xs font-bold hover:bg-primary-600 transition-colors shadow-md shadow-primary-500/10"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default Forbidden;
