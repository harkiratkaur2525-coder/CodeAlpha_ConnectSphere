import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import toast from 'react-hot-toast';
import { FaEnvelope, FaLock, FaArrowLeft, FaSun, FaMoon } from 'react-icons/fa';

export const Login = () => {
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  // Calculate landing destination (where the user tried to go before redirect)
  const from = location.state?.from?.pathname || '/dashboard';

  const onSubmit = async (data) => {
    setLoading(true);
    const result = await login(data.email, data.password, data.rememberMe);
    setLoading(false);

    if (result.success) {
      toast.success('Successfully logged in! Welcome back.');
      navigate(from, { replace: true });
    } else {
      toast.error(result.message || 'Login failed.');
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
          to="/"
          className="flex items-center gap-1.5 rounded-xl border border-slate-200/40 dark:border-slate-800 bg-white/40 dark:bg-slate-900/45 p-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 backdrop-blur-md"
        >
          <FaArrowLeft /> Back to Site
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
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white mt-4">Welcome Back</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
            Access secure calls, messaging, and dashboard feeds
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

          {/* Password Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-primary-500 hover:text-primary-600"
              >
                Forgot Password?
              </Link>
            </div>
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

          {/* Remember me toggle */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="rememberMe"
              {...register('rememberMe')}
              className="h-4 w-4 cursor-pointer rounded border-slate-200 text-primary-600 focus:ring-primary-500 accent-primary-500"
            />
            <label
              htmlFor="rememberMe"
              className="ml-2.5 cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Remember this device
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-primary-500 to-indigo-500 py-4 font-bold text-sm text-white shadow-lg shadow-primary-500/20 hover:shadow-indigo-500/20 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 transition-all"
          >
            {loading ? 'Logging you in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            New to ConnectSphere?{' '}
            <Link to="/register" className="font-bold text-primary-500 hover:text-primary-600">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
