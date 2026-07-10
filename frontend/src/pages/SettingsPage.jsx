import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { FaUser, FaEnvelope, FaLock, FaCamera } from 'react-icons/fa';

export const SettingsPage = () => {
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar);
  const [avatarFile, setAvatarFile] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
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
    if (data.password) {
      formData.append('password', data.password);
    }
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    const result = await updateProfile(formData);
    setLoading(false);

    if (result.success) {
      toast.success('Profile details updated successfully!');
    } else {
      toast.error(result.message || 'Profile update failed.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Profile Settings</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Customize your public card, upload avatars, and modify login passwords
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-6 shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Avatar Upload block */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative h-24 w-24">
              <img
                src={avatarPreview || 'https://ui-avatars.com/api/?name=User&background=8b5cf6&color=fff&size=128'}
                alt="Profile Avatar"
                className="h-full w-full rounded-full object-cover border border-slate-200 dark:border-slate-800 ring-2 ring-primary-500/20"
              />
              <label
                htmlFor="avatarUploadInput"
                className="absolute bottom-0 right-0 rounded-full bg-primary-500 p-2 text-white hover:bg-primary-600 cursor-pointer shadow-md transition-all duration-200"
              >
                <FaCamera className="h-4.5 w-4.5" />
                <input
                  type="file"
                  id="avatarUploadInput"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 font-semibold">
              Click camera to change profile avatar
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Full Name
              </label>
              <div className="relative">
                <FaUser className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-450" />
                <input
                  type="text"
                  placeholder="Jane Doe"
                  {...register('name', { required: 'Full name is required' })}
                  className={`w-full rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 pl-11 pr-4 py-3.5 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-800 dark:text-white ${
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
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Email Address
              </label>
              <div className="relative">
                <FaEnvelope className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-450" />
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
                  className={`w-full rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 pl-11 pr-4 py-3.5 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-800 dark:text-white ${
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
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800/40 pt-6">
            <h3 className="text-sm font-bold text-slate-850 dark:text-white mb-4">Change Password</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* New Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  New Password (Optional)
                </label>
                <div className="relative">
                  <FaLock className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-450" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...register('password', {
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters long',
                      },
                    })}
                    className={`w-full rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 pl-11 pr-4 py-3.5 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-800 dark:text-white ${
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
                  Confirm Password
                </label>
                <div className="relative">
                  <FaLock className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-450" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...register('confirmPassword', {
                      validate: (val) => {
                        if (val !== watchPassword) {
                          return 'Passwords do not match';
                        }
                      },
                    })}
                    className={`w-full rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 pl-11 pr-4 py-3.5 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-800 dark:text-white ${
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
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs px-6 py-4 shadow-md shadow-primary-500/10 transition-all duration-200"
          >
            {loading ? 'Saving details...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SettingsPage;
