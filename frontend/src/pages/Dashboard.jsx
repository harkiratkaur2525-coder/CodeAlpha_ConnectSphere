import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCall } from '../contexts/CallContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  FaVideo,
  FaKeyboard,
  FaCalendarPlus,
  FaClock,
  FaCopy,
  FaChevronRight,
  FaUserFriends,
} from 'react-icons/fa';

export const Dashboard = () => {
  const { user } = useAuth();
  const { joinMeeting: joinCallContext } = useCall();
  const navigate = useNavigate();

  const [historyMeetings, setHistoryMeetings] = useState([]);
  const [scheduledMeetings, setScheduledMeetings] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Forms states
  const [joinId, setJoinId] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  const [scheduleTitle, setScheduleTitle] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [schedulePassword, setSchedulePassword] = useState('');

  useEffect(() => {
    fetchMeetingLists();
  }, []);

  const fetchMeetingLists = async () => {
    setLoadingHistory(true);
    try {
      const historyRes = await api.get('/meetings/user/history');
      setHistoryMeetings(historyRes.data);

      const scheduledRes = await api.get('/meetings/user/scheduled');
      setScheduledMeetings(scheduledRes.data);
    } catch (err) {
      console.error('Failed to load meeting lists:', err.message);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleStartInstantMeeting = async () => {
    try {
      const { data } = await api.post('/meetings', {
        title: `${user.name}'s Meeting Space`,
      });
      toast.success('Instant meeting generated!');
      await joinCallContext(data);
      navigate(`/meeting/${data.meetingId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start meeting');
    }
  };

  const handleJoinMeetingSubmit = async (e) => {
    e.preventDefault();
    if (!joinId) return;

    try {
      const { data } = await api.post('/meetings/join', {
        meetingId: joinId,
        password: joinPassword,
      });

      toast.success('Joined meeting room successfully!');
      setShowJoinModal(false);
      setJoinId('');
      setJoinPassword('');

      await joinCallContext(data);
      navigate(`/meeting/${data.meetingId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to join meeting. Check ID/Password.');
    }
  };

  const handleScheduleMeetingSubmit = async (e) => {
    e.preventDefault();
    if (!scheduleTitle || !scheduleDate) return;

    try {
      await api.post('/meetings', {
        title: scheduleTitle,
        scheduledAt: new Date(scheduleDate),
        password: schedulePassword,
      });

      toast.success('Meeting scheduled successfully!');
      setShowScheduleModal(false);
      setScheduleTitle('');
      setScheduleDate('');
      setSchedulePassword('');
      fetchMeetingLists();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule meeting');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-primary-500 to-indigo-600 p-8 text-white shadow-xl shadow-primary-500/10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-white/5 blur-2xl" />
        <div>
          <h1 className="text-3xl font-bold">Hello, {user?.name}!</h1>
          <p className="text-primary-100 mt-2 text-sm max-w-xl">
            Start a quick video conference, schedule a collaborative brainstorming session, or connect with your team instantly.
          </p>
        </div>
        <div className="flex flex-shrink-0 gap-3.5">
          <button
            onClick={handleStartInstantMeeting}
            className="rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-primary-600 hover:bg-slate-50 transition-colors shadow-md flex items-center gap-2"
          >
            <FaVideo /> Start Instant Call
          </button>
          <button
            onClick={() => setShowJoinModal(true)}
            className="rounded-2xl bg-white/10 border border-white/20 px-5 py-3.5 text-sm font-bold text-white hover:bg-white/15 transition-colors flex items-center gap-2"
          >
            <FaKeyboard /> Join with Code
          </button>
        </div>
      </div>

      {/* Grid of actions and summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Schedule box shortcut */}
        <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-6 flex flex-col justify-between shadow-sm relative overflow-hidden">
          <div>
            <div className="inline-flex rounded-xl p-3 bg-indigo-500/10 text-indigo-500 mb-4">
              <FaCalendarPlus className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-950 dark:text-white">Schedule Meeting</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Set up a future room with passwords, durations, calendar reminders, and participant caps.
            </p>
          </div>
          <button
            onClick={() => setShowScheduleModal(true)}
            className="mt-6 w-full rounded-xl bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500 hover:text-white py-3 text-xs font-bold transition-all duration-200"
          >
            Create Schedule
          </button>
        </div>

        {/* Stats card 1 */}
        <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="inline-flex rounded-xl p-3 bg-primary-500/10 text-primary-500 mb-4">
              <FaClock className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-950 dark:text-white">Recent Activities</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              You hosted and joined a total of {historyMeetings.length} calls. Keep tracks of historical data logs.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/40 pt-4">
            <span className="text-xs text-slate-400">Total calls logged</span>
            <span className="text-base font-bold text-slate-900 dark:text-white">{historyMeetings.length}</span>
          </div>
        </div>

        {/* Stats card 2 */}
        <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="inline-flex rounded-xl p-3 bg-emerald-500/10 text-emerald-500 mb-4">
              <FaUserFriends className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-950 dark:text-white">Scheduled Spaces</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              You have {scheduledMeetings.length} upcoming meetings. Invite participants via codes.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/40 pt-4">
            <span className="text-xs text-slate-400">Upcoming slots</span>
            <span className="text-base font-bold text-slate-900 dark:text-white">{scheduledMeetings.length}</span>
          </div>
        </div>
      </div>

      {/* Lists of meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Scheduled list */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
            Upcoming Meetings
          </h2>
          <div className="space-y-3">
            {scheduledMeetings.length === 0 ? (
              <div className="rounded-2xl border border-slate-200/40 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/30 p-8 text-center text-slate-400 text-xs">
                No upcoming scheduled meetings.
              </div>
            ) : (
              scheduledMeetings.map((meet) => (
                <div
                  key={meet._id}
                  className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md p-4 flex items-center justify-between gap-4 shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{meet.title}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(meet.scheduledAt).toLocaleString()}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] bg-indigo-500/10 text-indigo-500 font-semibold px-2 py-0.5 rounded-full">
                        ID: {meet.meetingId}
                      </span>
                      <button
                        onClick={() => copyToClipboard(meet.meetingId)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        title="Copy Code"
                      >
                        <FaCopy className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setJoinId(meet.meetingId);
                      setShowJoinModal(true);
                    }}
                    className="flex-shrink-0 rounded-xl bg-primary-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-primary-500/10 hover:bg-primary-600 transition-all flex items-center gap-1"
                  >
                    Start <FaChevronRight className="h-3 w-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* History list */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Recent Meeting History</h2>
          <div className="space-y-3">
            {loadingHistory ? (
              <div className="h-40 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/30 flex items-center justify-center">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"></div>
              </div>
            ) : historyMeetings.length === 0 ? (
              <div className="rounded-2xl border border-slate-200/40 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/30 p-8 text-center text-slate-400 text-xs">
                No meeting history found. Start your first session now.
              </div>
            ) : (
              historyMeetings.slice(0, 5).map((meet) => (
                <div
                  key={meet._id}
                  className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md p-4 flex items-center justify-between gap-4 shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{meet.title}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Host: {meet.host?.name || 'Unknown'}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1.5">
                      {meet.startTime ? new Date(meet.startTime).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                  <span
                    className={`flex-shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-full ${
                      meet.status === 'active'
                        ? 'bg-emerald-500/10 text-emerald-500'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {meet.status === 'active' ? 'Active' : 'Ended'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal - Join meeting */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-sm rounded-3xl border border-slate-200/50 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-4">Join Meeting Space</h3>
            <form onSubmit={handleJoinMeetingSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Meeting Code (ID)
                </label>
                <input
                  type="text"
                  placeholder="abc-defg-hij"
                  value={joinId}
                  onChange={(e) => setJoinId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-850 dark:text-white font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Password (Optional)
                </label>
                <input
                  type="password"
                  placeholder="••••"
                  value={joinPassword}
                  onChange={(e) => setJoinPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-850 dark:text-white font-medium"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowJoinModal(false);
                    setJoinId('');
                    setJoinPassword('');
                  }}
                  className="w-1/2 rounded-xl border border-slate-200 dark:border-slate-850 py-3 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 rounded-xl bg-primary-500 text-white hover:bg-primary-600 py-3 text-xs font-bold shadow-md shadow-primary-500/10 transition-colors"
                >
                  Join Call
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Schedule meeting */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-sm rounded-3xl border border-slate-200/50 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-4">Schedule Meeting Room</h3>
            <form onSubmit={handleScheduleMeetingSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Meeting Title
                </label>
                <input
                  type="text"
                  placeholder="Design Sprint Team Sync"
                  value={scheduleTitle}
                  onChange={(e) => setScheduleTitle(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-850 dark:text-white font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Date and Time
                </label>
                <input
                  type="datetime-local"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-850 dark:text-white font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Room Password (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1234"
                  value={schedulePassword}
                  onChange={(e) => setSchedulePassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-850 dark:text-white font-medium"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowScheduleModal(false);
                    setScheduleTitle('');
                    setScheduleDate('');
                    setSchedulePassword('');
                  }}
                  className="w-1/2 rounded-xl border border-slate-200 dark:border-slate-850 py-3 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 rounded-xl bg-primary-500 text-white hover:bg-primary-600 py-3 text-xs font-bold shadow-md shadow-primary-500/10 transition-colors"
                >
                  Confirm Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
