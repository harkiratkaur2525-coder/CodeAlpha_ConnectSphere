import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FaEnvelope, FaArrowLeft, FaSun, FaMoon, FaLink } from 'react-icons/fa';

export const ForgotPassword = () => {
  const { isDark, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [resetLink, setResetLink] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    setResetLink('');
    try {
      const response = await api.post('/auth/forgotpassword', { email: data.email });
      setLoading(false);

      if (response.data.success) {
        toast.success('Reset link generated!');
        // Map the reset url locally for test sandbox verification
        const localLink = `/reset-password/${response.data.resetToken}`;
        setResetLink(localLink);
      }
    } catch (error) {
      setLoading(false);
      toast.error(error.response?.data?.message || 'Failed to submit request.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 transition-colors duration-300 relative">
      {/* Decorative gradients */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-primary-500/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />

      {/* Floating Theme Switcher */}
      <div className="absolute top-6 right-6 flex items-center gap-2">
        <Link
          to="/login"
          className="flex items-center gap-1.5 rounded-xl border border-slate-200/40 dark:border-slate-800 bg-white/40 dark:bg-slate-900/45 p-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 backdrop-blur-md"
        >
          <FaArrowLeft /> Back to Login
        </Link>
        <button
          onClick={toggleTheme}
          className="rounded-xl border border-slate-200/40 dark:border-slate-800 bg-white/40 dark:bg-slate-900/45 p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 backdrop-blur-md"
        >
          {isDark ? <FaSun className="text-amber-500" /> : <FaMoon className="text-indigo-500" />}
        </button>
      </div>

      <div className="w-full max-w-md rounded-3xl border border-slate-200/45 dark:border-slate-800/45 bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl p-8 shadow-xl shadow-slate-200/10 dark:shadow-black/20 relative z-10">
        <div className="text-center mb-8">
          <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">
            ConnectSphere
          </span>
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white mt-4">Forgot Password</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
            Enter your email address and we will generate a recovery URL
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Email Address */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Email Address
            </label>
            <div className="relative">
              <FaEnvelope className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email address is required',
                  pattern: {
                    value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                    message: 'Please enter a valid email address',
                  },
                })}
                className={`w-full rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 pl-11 pr-4 py-3.5 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-800 transition-all ${
                  errors.email ? 'border-red-500 focus:border-red-500' : ''
                }`}
              />
            </div>
            {errors.email && (
              <span className="text-[10px] text-red-500 mt-1 block font-semibold pl-1">
                {errors.email.message}
              </span>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-primary-500 to-indigo-500 py-4 font-bold text-sm text-white shadow-lg shadow-primary-500/20 hover:shadow-indigo-500/20 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 transition-all"
          >
            {loading ? 'Submitting request...' : 'Send Recovery Link'}
          </button>
        </form>

        {resetLink && (
          <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-center">
            <p className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold mb-2 flex items-center justify-center gap-1.5">
              <FaLink /> Sandbox Token Received (No SMTP Required)
            </p>
            <Link
              to={resetLink}
              className="text-xs font-bold text-primary-500 hover:text-primary-600 underline break-all"
            >
              Click here to Reset Password
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
