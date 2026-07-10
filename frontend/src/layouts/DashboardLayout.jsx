import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import {
  FaBars,
  FaTimes,
  FaHome,
  FaComments,
  FaFolderOpen,
  FaCalendarAlt,
  FaCog,
  FaUserShield,
  FaSignOutAlt,
  FaSun,
  FaMoon,
} from 'react-icons/fa';
import NotificationPanel from '../components/NotificationPanel';

export const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: FaHome },
    { name: 'Chats', href: '/chats', icon: FaComments },
    { name: 'Files', href: '/files', icon: FaFolderOpen },
    { name: 'Calendar', href: '/calendar', icon: FaCalendarAlt },
    { name: 'Settings', href: '/settings', icon: FaCog },
  ];

  if (user?.role === 'admin') {
    navigation.push({ name: 'Admin Control', href: '/admin', icon: FaUserShield });
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans">
      {/* Sidebar for Mobile */}
      <div
        className={`fixed inset-0 z-50 flex md:hidden transition-opacity duration-300 ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop overlay */}
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        
        <div className="relative flex w-full max-w-xs flex-1 flex-col bg-white dark:bg-slate-900 pt-5 pb-4 transition-transform duration-300">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              onClick={() => setSidebarOpen(false)}
              className="ml-1 flex h-10 w-10 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
            >
              <FaTimes className="h-5 w-5 text-white" />
            </button>
          </div>
          <div className="flex flex-shrink-0 items-center px-4">
            <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">
              ConnectSphere
            </span>
          </div>
          <div className="mt-8 h-0 flex-1 overflow-y-auto px-2 space-y-1">
            {navigation.map((item) => {
              const active = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                    active
                      ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <item.icon className={`mr-3 h-5 w-5 ${active ? 'text-white' : 'text-slate-400 group-hover:text-slate-500'}`} />
                  {item.name}
                </Link>
              );
            })}
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center">
              <img className="h-10 w-10 rounded-full border border-slate-200 dark:border-slate-800" src={user?.avatar} alt={user?.name} />
              <div className="ml-3">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{user?.name}</p>
                <button onClick={handleLogout} className="text-xs font-semibold text-red-500 hover:text-red-600 flex items-center mt-1">
                  <FaSignOutAlt className="mr-1" /> Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Static Sidebar for Desktop */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex w-64 flex-col border-r border-slate-200/50 bg-white/70 backdrop-blur-md dark:border-slate-800/50 dark:bg-slate-900/50">
          <div className="flex h-16 flex-shrink-0 items-center px-6">
            <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">
              ConnectSphere
            </span>
          </div>
          <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
            <nav className="flex-1 space-y-1.5 px-4">
              {navigation.map((item) => {
                const active = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                      active
                        ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <item.icon className={`mr-3 h-5 w-5 transition-transform duration-200 group-hover:scale-110 ${active ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="border-t border-slate-200/50 dark:border-slate-800/50 p-4">
            <div className="flex items-center justify-between rounded-xl bg-slate-100/50 dark:bg-slate-800/30 p-3">
              <div className="flex items-center min-w-0">
                <img className="h-9 w-9 rounded-full border border-slate-200 dark:border-slate-700" src={user?.avatar} alt={user?.name} />
                <div className="ml-3 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{user?.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="rounded-lg p-1.5 hover:bg-red-50 text-red-500 dark:hover:bg-red-950/20"
                title="Logout"
              >
                <FaSignOutAlt className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Panel Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Navbar Header */}
        <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-200/50 bg-white/70 backdrop-blur-md px-6 dark:border-slate-800/50 dark:bg-slate-900/50">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
          >
            <FaBars className="h-5 w-5" />
          </button>

          <div className="flex items-center ml-auto gap-4">
            {/* Dark Mode toggle */}
            <button
              onClick={toggleTheme}
              className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 border border-slate-200/40 dark:border-slate-800"
              title="Toggle Dark Mode"
            >
              {isDark ? <FaSun className="h-4 w-4 text-amber-500" /> : <FaMoon className="h-4 w-4 text-indigo-500" />}
            </button>

            {/* Notifications */}
            <NotificationPanel />
          </div>
        </header>

        {/* Dynamic page content */}
        <main className="flex-1 overflow-y-auto p-6 focus:outline-none">
          <div className="mx-auto max-w-7xl h-full">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
