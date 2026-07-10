import React, { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  FaUsers,
  FaVideo,
  FaComments,
  FaFileAlt,
  FaTrash,
  FaUserShield,
  FaDownload,
  FaDatabase,
  FaFolder,
} from 'react-icons/fa';

export const AdminPanel = () => {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [files, setFiles] = useState([]);
  const [activeTab, setActiveTab] = useState('users'); // users, meetings, files, charts
  const [loading, setLoading] = useState(true);
  const [searchUser, setSearchUser] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const analyticsRes = await api.get('/admin/analytics');
      setAnalytics(analyticsRes.data);

      const usersRes = await api.get('/admin/users');
      setUsers(usersRes.data);

      const meetingsRes = await api.get('/admin/meetings');
      setMeetings(meetingsRes.data);

      const filesRes = await api.get('/admin/files');
      setFiles(filesRes.data);
    } catch (err) {
      toast.error('Failed to load administrative analytics');
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (targetUserId, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    const confirmChange = window.confirm(`Change this user's role to ${nextRole}?`);
    if (!confirmChange) return;

    try {
      await api.put(`/admin/users/${targetUserId}`, { role: nextRole });
      toast.success('User role updated successfully');
      fetchAdminData();
    } catch (err) {
      toast.error('Failed to update user role');
    }
  };

  const handleDeleteUser = async (targetUserId) => {
    const confirmDelete = window.confirm('Are you sure you want to permanently delete this user account?');
    if (!confirmDelete) return;

    try {
      await api.delete(`/admin/users/${targetUserId}`);
      toast.success('User account deleted');
      fetchAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleDeleteFile = async (fileId) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this file from storage?');
    if (!confirmDelete) return;

    try {
      await api.delete(`/files/${fileId}`);
      toast.success('File deleted successfully');
      fetchAdminData();
    } catch (err) {
      toast.error('Failed to delete file');
    }
  };

  const handleUserSearchChange = async (e) => {
    const q = e.target.value;
    setSearchUser(q);
    try {
      const { data } = await api.get(`/admin/users?search=${q}`);
      setUsers(data);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  const { summary } = analytics || {};

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Admin Control Console</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Monitor platform metrics, files volumes, sessions frequencies, and user roles
        </p>
      </div>

      {/* Analytics Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Users', val: summary?.totalUsers, icon: FaUsers, color: 'text-blue-500 bg-blue-500/10' },
          { label: 'Meetings Session', val: summary?.totalMeetings, icon: FaVideo, color: 'text-indigo-500 bg-indigo-500/10' },
          { label: 'System Messages', val: summary?.totalMessages, icon: FaComments, color: 'text-emerald-500 bg-emerald-500/10' },
          { label: 'Shared Files', val: summary?.totalFiles, icon: FaFileAlt, color: 'text-amber-500 bg-amber-500/10' },
        ].map((item, idx) => (
          <div key={idx} className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-5 flex items-center gap-4 shadow-sm">
            <div className={`rounded-xl p-3.5 ${item.color}`}>
              <item.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold">{item.label}</p>
              <p className="text-xl font-black text-slate-950 dark:text-white mt-1">{item.val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section (Vector SVGs) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* SVG user registrations bar chart */}
        <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Monthly Registrations Growth</h3>
          <div className="relative h-48 w-full flex items-end justify-between px-4 pb-2 border-b border-l border-slate-200 dark:border-slate-800">
            {/* Displaying simple bars representing registration distribution */}
            {[
              { month: 'Feb', val: 5 },
              { month: 'Mar', val: 12 },
              { month: 'Apr', val: 18 },
              { month: 'May', val: 26 },
              { month: 'Jun', val: 32 },
              { month: 'Jul', val: summary?.totalUsers || 40 },
            ].map((bar, i) => {
              const max = 50;
              const heightPct = Math.min((bar.val / max) * 100, 100);
              return (
                <div key={i} className="flex flex-col items-center gap-2 group w-8">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full bg-gradient-to-t from-primary-500 to-indigo-500 rounded-t-lg group-hover:from-primary-400 group-hover:to-indigo-400 transition-all duration-300 relative"
                  >
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-950 text-white rounded px-1.5 py-0.5 text-[8px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                      {bar.val}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold">{bar.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Storage stats */}
        <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Storage Volume Allocation</h3>
            <div className="space-y-4">
              {[
                { type: 'Images', count: 18, size: '25 MB', pct: '45%', color: 'bg-blue-500' },
                { type: 'Documents', count: 9, size: '12 MB', pct: '22%', color: 'bg-emerald-500' },
                { type: 'Media Clips', count: 4, size: '18 MB', pct: '33%', color: 'bg-amber-500' },
              ].map((row, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-350">{row.type} ({row.count})</span>
                    <span className="text-slate-400">{row.size}</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div style={{ width: row.pct }} className={`h-full rounded-full ${row.color}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 border-t border-slate-100 dark:border-slate-800/40 pt-4 mt-6">
            <FaDatabase className="text-primary-500" />
            <span className="text-[11px] text-slate-400 font-semibold">Database Engine: MongoDB Atlas (Mongoose drivers)</span>
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/60 dark:bg-slate-900/60 p-1 flex max-w-sm">
        {['users', 'meetings', 'files'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`w-1/3 rounded-xl py-2 text-xs font-bold capitalize transition-all duration-200 ${
              activeTab === tab ? 'bg-primary-500 text-white shadow' : 'text-slate-500 hover:text-slate-750 dark:hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md overflow-hidden shadow-sm">
        {activeTab === 'users' && (
          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center gap-4">
              <h3 className="text-sm font-bold text-slate-850 dark:text-white">Registered Users ({users.length})</h3>
              <input
                type="text"
                placeholder="Filter user name..."
                value={searchUser}
                onChange={handleUserSearchChange}
                className="max-w-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-2 text-xs outline-none focus:border-primary-500 text-slate-850 dark:text-white"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/50 dark:border-slate-800/50 text-slate-400">
                    <th className="pb-3 font-semibold">User Details</th>
                    <th className="pb-3 font-semibold">Role</th>
                    <th className="pb-3 font-semibold">Joined At</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {users.map((u) => (
                    <tr key={u._id} className="text-slate-700 dark:text-slate-300">
                      <td className="py-3.5 flex items-center gap-3">
                        <img src={u.avatar} className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-800" alt="" />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-100">{u.name}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{u.email}</p>
                        </div>
                      </td>
                      <td className="py-3.5 font-medium">
                        <button
                          onClick={() => handleUpdateRole(u._id, u.role)}
                          className={`rounded-lg px-2.5 py-1 text-[9px] font-bold border transition-colors ${
                            u.role === 'admin'
                              ? 'border-red-500/20 bg-red-500/10 text-red-500'
                              : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {u.role}
                        </button>
                      </td>
                      <td className="py-3.5 text-slate-400">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="rounded-lg p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                          title="Delete User"
                        >
                          <FaTrash className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'meetings' && (
          <div className="p-6">
            <h3 className="text-sm font-bold text-slate-850 dark:text-white mb-4">Meetings sessions database ({meetings.length})</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/50 dark:border-slate-800/50 text-slate-400">
                    <th className="pb-3 font-semibold">Host</th>
                    <th className="pb-3 font-semibold">Title (ID)</th>
                    <th className="pb-3 font-semibold">Created Date</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {meetings.map((m) => (
                    <tr key={m._id} className="text-slate-700 dark:text-slate-300">
                      <td className="py-3.5 flex items-center gap-2">
                        <img src={m.host?.avatar} className="h-6 w-6 rounded-full" alt="" />
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{m.host?.name || 'N/A'}</span>
                      </td>
                      <td className="py-3.5">
                        <p className="font-bold text-slate-900 dark:text-slate-100">{m.title}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{m.meetingId}</p>
                      </td>
                      <td className="py-3.5 text-slate-400">
                        {new Date(m.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold ${
                            m.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : m.status === 'scheduled'
                              ? 'bg-blue-500/10 text-blue-500'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'files' && (
          <div className="p-6">
            <h3 className="text-sm font-bold text-slate-850 dark:text-white mb-4">Files attachments registry ({files.length})</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/50 dark:border-slate-800/50 text-slate-400">
                    <th className="pb-3 font-semibold">Uploader</th>
                    <th className="pb-3 font-semibold">File details</th>
                    <th className="pb-3 font-semibold">Size</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {files.map((f) => (
                    <tr key={f._id} className="text-slate-700 dark:text-slate-300">
                      <td className="py-3.5 flex items-center gap-2">
                        <img src={f.uploader?.avatar} className="h-6 w-6 rounded-full" alt="" />
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{f.uploader?.name}</span>
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-1.5">
                          <FaFolder className="text-primary-500" />
                          <div>
                            <p className="font-bold text-slate-900 dark:text-slate-100">{f.fileName}</p>
                            <p className="text-[9px] text-slate-450 capitalize mt-0.5">{f.fileType}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 text-slate-400">
                        {(f.fileSize / 1024).toFixed(1)} KB
                      </td>
                      <td className="py-3.5 text-right flex justify-end gap-1">
                        <a
                          href={f.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        >
                          <FaDownload className="h-3.5 w-3.5" />
                        </a>
                        <button
                          onClick={() => handleDeleteFile(f._id)}
                          className="rounded-lg p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                          title="Delete File"
                        >
                          <FaTrash className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
