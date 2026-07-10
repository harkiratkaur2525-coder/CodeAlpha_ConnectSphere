import React, { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FaCalendarAlt, FaClock, FaPlus, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

export const CalendarPage = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/meetings/user/scheduled');
      setMeetings(data);
    } catch (err) {
      toast.error('Failed to load scheduled calendar');
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !dateStr) return;

    try {
      await api.post('/meetings', {
        title,
        scheduledAt: new Date(dateStr),
        password,
      });

      toast.success('Meeting scheduled successfully!');
      setShowModal(false);
      setTitle('');
      setDateStr('');
      setPassword('');
      fetchMeetings();
    } catch (err) {
      toast.error('Failed to schedule meeting room');
    }
  };

  // Generate calendar days for current month
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const days = [];
    // Padding days for offset
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= totalDays; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const calendarDays = getDaysInMonth(selectedDate);
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const meetingsOnDay = (day) => {
    if (!day) return [];
    return meetings.filter((m) => {
      const mDate = new Date(m.scheduledAt);
      return (
        mDate.getDate() === day.getDate() &&
        mDate.getMonth() === day.getMonth() &&
        mDate.getFullYear() === day.getFullYear()
      );
    });
  };

  const changeMonth = (offset) => {
    setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + offset, 1));
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Meetings Scheduler</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Plan, organize, and invite team members to scheduled video call rooms
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="rounded-2xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs px-5 py-3.5 flex items-center gap-2 shadow-md shadow-primary-500/10"
        >
          <FaPlus /> Schedule Room
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Calendar Grid */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {selectedDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex gap-1.5">
              <button
                onClick={() => changeMonth(-1)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <FaChevronLeft className="h-3 w-3" />
              </button>
              <button
                onClick={() => changeMonth(1)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <FaChevronRight className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 mb-4">
            {weekDays.map((wd) => (
              <div key={wd}>{wd}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="h-16 bg-slate-50/20 dark:bg-slate-900/20 rounded-xl" />;
              
              const dayMeetings = meetingsOnDay(day);
              const isToday =
                new Date().getDate() === day.getDate() &&
                new Date().getMonth() === day.getMonth() &&
                new Date().getFullYear() === day.getFullYear();

              return (
                <div
                  key={idx}
                  className={`h-16 p-2 rounded-xl flex flex-col justify-between items-end border text-xs font-bold relative transition-all duration-200 hover:border-primary-500/55 ${
                    isToday
                      ? 'border-primary-500 bg-primary-500/5 text-primary-500'
                      : 'border-slate-200/40 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 text-slate-850 dark:text-slate-300'
                  }`}
                >
                  <span>{day.getDate()}</span>
                  {dayMeetings.length > 0 && (
                    <div className="flex gap-1 w-full justify-start mt-1">
                      <span className="h-2 w-2 rounded-full bg-primary-500" title={`${dayMeetings.length} meetings`} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: List of Scheduled items */}
        <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Upcoming Agenda</h3>
          <div className="space-y-4">
            {loading ? (
              <div className="flex justify-center py-6">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"></div>
              </div>
            ) : meetings.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                <FaCalendarAlt className="h-8 w-8 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                No meetings scheduled.
              </div>
            ) : (
              meetings.map((m) => (
                <div
                  key={m._id}
                  className="rounded-xl border border-slate-100 dark:border-slate-800/60 p-3.5 space-y-2 bg-slate-50/40 dark:bg-slate-950/20"
                >
                  <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{m.title}</p>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-450">
                    <FaClock className="text-primary-500" />
                    <span>{new Date(m.scheduledAt).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[9px] bg-primary-500/10 text-primary-500 font-bold px-2 py-0.5 rounded">
                      Code: {m.meetingId}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal - Schedule meeting */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-sm rounded-3xl border border-slate-200/50 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-4">Schedule Meeting Room</h3>
            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Meeting Title
                </label>
                <input
                  type="text"
                  placeholder="Design Sprint Team Sync"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-800 dark:text-white font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Date and Time
                </label>
                <input
                  type="datetime-local"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-800 dark:text-white font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Room Password (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1234"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-800 dark:text-white font-medium"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setTitle('');
                    setDateStr('');
                    setPassword('');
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

export default CalendarPage;
