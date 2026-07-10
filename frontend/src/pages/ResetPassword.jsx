import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FaLock, FaArrowLeft, FaSun, FaMoon } from 'react-icons/fa';

export const ResetPassword = () => {
  const { token } = useParams();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const watchPassword = watch('password');

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await api.put(`/auth/resetpassword/${token}`, {
        password: data.password,
      });
      setLoading(false);

      if (response.data.success) {
        toast.success('Password reset completed successfully!');
        navigate('/login');
      }
    } catch (error) {
      setLoading(false);
      toast.error(error.response?.data?.message || 'Failed to reset password. Link may be expired.');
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
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white mt-4">Reset Password</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
            Enter your new account password below
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              New Password
            </label>
            <div className="relative">
              <FaLock className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters long',
                  },
                })}
                className={`w-full rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 pl-11 pr-4 py-3.5 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-800 transition-all ${
                  errors.password ? 'border-red-500 focus:border-red-500' : ''
                }`}
              />
            </div>
            {errors.password && (
              <span className="text-[10px] text-red-500 mt-1 block font-semibold pl-1">
                {errors.password.message}
              </span>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Confirm New Password
            </label>
            <div className="relative">
              <FaLock className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                {...register('confirmPassword', {
                  required: 'Confirm password is required',
                  validate: (val) => {
                    if (val !== watchPassword) {
                      return 'Passwords do not match';
                    }
                  },
                })}
                className={`w-full rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 pl-11 pr-4 py-3.5 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-800 transition-all ${
                  errors.confirmPassword ? 'border-red-500 focus:border-red-500' : ''
                }`}
              />
            </div>
            {errors.confirmPassword && (
              <span className="text-[10px] text-red-500 mt-1 block font-semibold pl-1">
                {errors.confirmPassword.message}
              </span>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-primary-500 to-indigo-500 py-4 font-bold text-sm text-white shadow-lg shadow-primary-500/20 hover:shadow-indigo-500/20 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 transition-all"
          >
            {loading ? 'Resetting password...' : 'Complete Password Reset'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
