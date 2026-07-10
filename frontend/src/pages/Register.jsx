import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import toast from 'react-hot-toast';
import { FaUser, FaEnvelope, FaLock, FaCamera, FaArrowLeft, FaSun, FaMoon } from 'react-icons/fa';

export const Register = () => {
  const { register: registerUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const watchPassword = watch('password');

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('email', data.email);
    formData.append('password', data.password);
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    const result = await registerUser(formData);
    setLoading(false);

    if (result.success) {
      toast.success('Account created successfully! Welcome to ConnectSphere.');
      navigate('/dashboard');
    } else {
      toast.error(result.message || 'Registration failed.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 transition-colors duration-300 relative py-12">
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
        <div className="text-center mb-6">
          <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">
            ConnectSphere
          </span>
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white mt-4">Create Account</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
            Join ConnectSphere to start collaborative calls and messaging
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Avatar Upload Frame */}
          <div className="flex flex-col items-center mb-4">
            <div className="relative h-20 w-20">
              <img
                src={avatarPreview || 'https://ui-avatars.com/api/?name=User&background=8b5cf6&color=fff&size=128'}
                alt="Avatar preview"
                className="h-full w-full rounded-full object-cover border border-slate-200 dark:border-slate-800 ring-2 ring-primary-500/20"
              />
              <label
                htmlFor="avatarFile"
                className="absolute bottom-0 right-0 rounded-full bg-primary-500 p-1.5 text-white hover:bg-primary-600 cursor-pointer shadow-md transition-all duration-200"
              >
                <FaCamera className="h-3 w-3" />
                <input
                  type="file"
                  id="avatarFile"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 font-semibold">
              Profile Photo (Optional)
            </span>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <FaUser className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Jane Doe"
                {...register('name', { required: 'Full name is required' })}
                className={`w-full rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 pl-11 pr-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-800 transition-all ${
                  errors.name ? 'border-red-500 focus:border-red-500' : ''
                }`}
              />
            </div>
            {errors.name && (
              <span className="text-[10px] text-red-500 mt-1 block font-semibold pl-1">
                {errors.name.message}
              </span>
            )}
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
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
                className={`w-full rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 pl-11 pr-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-800 transition-all ${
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

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Password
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
                className={`w-full rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 pl-11 pr-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-800 transition-all ${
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
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Confirm Password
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
                className={`w-full rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 pl-11 pr-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-800 transition-all ${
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
            className="w-full rounded-2xl bg-gradient-to-r from-primary-500 to-indigo-500 py-3.5 font-bold text-sm text-white shadow-lg shadow-primary-500/20 hover:shadow-indigo-500/20 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 transition-all mt-2"
          >
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-primary-500 hover:text-primary-600">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
