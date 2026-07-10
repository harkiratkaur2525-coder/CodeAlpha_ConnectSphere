import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCall } from '../contexts/CallContext';
import { useSocket } from '../contexts/SocketContext';
import WhiteboardCanvas from '../components/WhiteboardCanvas';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  FaMicrophone,
  FaMicrophoneSlash,
  FaVideo,
  FaVideoSlash,
  FaDesktop,
  FaHandPaper,
  FaComments,
  FaPalette,
  FaUsers,
  FaPhoneSlash,
  FaCopy,
  FaExpand,
  FaCompress,
  FaShieldAlt,
  FaVolumeMute,
  FaUserMinus,
  FaPaperPlane,
} from 'react-icons/fa';

// Separate Video Tile component to manage local rendering
const VideoTile = ({ stream, name, isLocal = false, isMuted = false, isVideoOff = false, isHandRaised = false }) => {
  const videoRef = useRef(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (!fullscreen) {
      videoRef.current.requestFullscreen?.() || videoRef.current.webkitRequestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
    setFullscreen(!fullscreen);
  };

  return (
    <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800/40 shadow-lg aspect-video flex items-center justify-center group transition-all duration-300">
      {isVideoOff || !stream ? (
        <div className="flex flex-col items-center justify-center">
          <div className="h-16 w-16 rounded-full bg-slate-800 flex items-center justify-center text-xl font-bold text-slate-300 border border-slate-700/50">
            {name.split(' ').map((n) => n[0]).join('')}
          </div>
          <p className="text-xs text-slate-400 mt-3 font-medium">{name} {isLocal && '(You)'}</p>
        </div>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className="h-full w-full object-cover"
        />
      )}

      {/* Overlays */}
      <div className="absolute bottom-3 left-3 bg-slate-950/60 backdrop-blur-md px-3 py-1.5 rounded-xl text-[10px] font-bold text-white flex items-center gap-1.5 border border-white/5">
        <span>{name} {isLocal && '(You)'}</span>
        {isMuted && <FaMicrophoneSlash className="text-red-500" />}
      </div>

      <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={toggleFullscreen}
          className="rounded-xl bg-slate-950/60 backdrop-blur-md p-2 text-white hover:bg-slate-950 border border-white/5"
          title="Fullscreen"
        >
          <FaExpand className="h-3 w-3" />
        </button>
      </div>

      {isHandRaised && (
        <div className="absolute top-3 left-3 bg-amber-500 text-white rounded-full p-2 animate-bounce border border-amber-400">
          <FaHandPaper className="h-3.5 w-3.5" />
        </div>
      )}
    </div>
  );
};

export const MeetingRoom = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();

  const {
    localStream,
    peers,
    isMuted,
    isVideoOff,
    isScreenSharing,
    isHandRaised,
    meetingDetails,
    meetingTimer,
    leaveMeeting,
    toggleMic,
    toggleCamera,
    toggleScreenShare,
    toggleHandRaise,
    muteParticipant,
    removeParticipant,
  } = useCall();

  // Drawers controls
  const [activeTab, setActiveTab] = useState(null); // 'chat', 'whiteboard', 'participants', or null
  const [meetingMessages, setMeetingMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);

  const sidebarEndRef = useRef(null);

  // Sync meeting chat messages
  useEffect(() => {
    if (!socket || !meetingDetails) return;

    // Load initial meeting messages
    const fetchMeetingMessages = async () => {
      try {
        const { data } = await api.get(`/messages/${meetingDetails.meetingId}?type=meeting`);
        setMeetingMessages(data);
      } catch (err) {
        console.error('Failed to load meeting chats:', err.message);
      }
    };
    fetchMeetingMessages();

    // Listen for real-time messages in this room
    socket.on('message-received', (msg) => {
      if (msg.chatType === 'meeting' && msg.meetingId === meetingDetails.meetingId) {
        setMeetingMessages((prev) => [...prev, msg]);
      }
    });

    socket.on('system-message', (sysMsg) => {
      setMeetingMessages((prev) => [...prev, {
        _id: Math.random().toString(),
        sender: { name: 'System', avatar: '' },
        text: sysMsg.text,
        chatType: 'meeting',
        createdAt: sysMsg.createdAt,
      }]);
    });

    return () => {
      socket.off('message-received');
      socket.off('system-message');
    };
  }, [socket, meetingDetails]);

  // Scroll meeting chat drawer
  useEffect(() => {
    sidebarEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [meetingMessages, activeTab]);

  // Safeguard - if no meeting loaded, redirect to dashboard
  if (!meetingDetails) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-950 text-white gap-4">
        <h3 className="text-lg font-bold">No active meeting space detected</h3>
        <button
          onClick={() => navigate('/dashboard')}
          className="rounded-xl bg-primary-500 px-5 py-3 text-xs font-bold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const isHost = meetingDetails.host?._id === user._id || meetingDetails.host === user._id;

  const handleLeaveMeeting = async () => {
    if (isHost) {
      const confirmEnd = window.confirm('Would you like to close this meeting for all participants?');
      if (confirmEnd) {
        try {
          await api.put(`/meetings/${meetingDetails.meetingId}/status`, { status: 'completed' });
        } catch (err) {
          console.error(err);
        }
      }
    }
    leaveMeeting();
    toast.success('You left the meeting.');
    navigate('/dashboard');
  };

  const handleSendChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const payload = {
      text: chatInput,
      meetingId: meetingDetails.meetingId,
      chatType: 'meeting',
    };

    try {
      const { data } = await api.post('/messages', payload);
      setMeetingMessages((prev) => [...prev, data]);
      setChatInput('');

      if (socket) {
        socket.emit('new-message', data);
      }
    } catch (err) {
      toast.error('Failed to send message');
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    toast.success(!isRecording ? 'Meeting recording started.' : 'Meeting recording stopped.');
  };

  const copyInviteLink = () => {
    const inviteUrl = `${window.location.origin}/dashboard?join=${meetingDetails.meetingId}`;
    navigator.clipboard.writeText(inviteUrl);
    toast.success('Invite link copied to clipboard!');
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-slate-950 text-white font-sans overflow-hidden">
      {/* Top Header navbar */}
      <header className="flex h-16 items-center justify-between border-b border-slate-900 px-6 bg-slate-950/70 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="text-lg font-extrabold bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">
            ConnectSphere
          </span>
          <span className="h-4 w-px bg-slate-800" />
          <h2 className="text-xs font-bold text-slate-300 truncate max-w-xs">{meetingDetails.title}</h2>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 border border-slate-800 px-2.5 py-1 text-[10px] text-slate-400">
            {formatTimer(meetingTimer)}
          </span>
          {isRecording && (
            <span className="inline-flex items-center gap-1 rounded-md bg-red-500/10 border border-red-500/20 px-2 py-0.5 text-[9px] text-red-500 animate-pulse font-bold">
              REC
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={copyInviteLink}
            className="rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-bold text-slate-300 px-3.5 py-2 flex items-center gap-1.5 transition-colors"
          >
            <FaCopy /> Invite Link
          </button>
        </div>
      </header>

      {/* Main split work space */}
      <div className="flex-grow flex overflow-hidden relative">
        {/* Left Side: Video feeds or Fullscreen Whiteboard */}
        <div className="flex-grow p-6 flex flex-col justify-center overflow-y-auto relative">
          {activeTab === 'whiteboard' ? (
            <div className="h-full w-full">
              <WhiteboardCanvas />
            </div>
          ) : (
            /* Videos Feed Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto w-full">
              {/* Local video feed */}
              <VideoTile
                stream={localStream}
                name={user.name}
                isLocal
                isMuted={isMuted}
                isVideoOff={isVideoOff}
                isHandRaised={isHandRaised}
              />

              {/* Remote video feeds */}
              {peers.map((peer) => (
                <VideoTile
                  key={peer.socketId}
                  stream={peer.stream}
                  name={peer.name}
                  isHandRaised={peer.isHandRaised}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Side Drawers (Chat, Participants, Whiteboard control placeholder) */}
        {activeTab && activeTab !== 'whiteboard' && (
          <div className="w-80 border-l border-slate-900 bg-slate-950 flex flex-col flex-shrink-0">
            {/* Tab header */}
            <div className="p-4 border-b border-slate-900 flex items-center justify-between">
              <h3 className="text-xs font-bold capitalize text-slate-200">{activeTab}</h3>
              <button
                onClick={() => setActiveTab(null)}
                className="text-slate-450 hover:text-white rounded-lg p-1.5 hover:bg-slate-900 text-xs"
              >
                Close
              </button>
            </div>

            {/* Tab contents */}
            <div className="flex-grow overflow-y-auto p-4">
              {activeTab === 'chat' && (
                <div className="flex flex-col h-full">
                  {/* Messages list */}
                  <div className="flex-grow overflow-y-auto space-y-3 pr-1 text-xs">
                    {meetingMessages.map((msg) => {
                      const isSystem = msg.sender.name === 'System';
                      return (
                        <div key={msg._id} className={isSystem ? 'text-center' : ''}>
                          {isSystem ? (
                            <span className="inline-block bg-slate-900/60 border border-slate-800 text-[10px] text-slate-400 px-3 py-1 rounded-full">
                              {msg.text}
                            </span>
                          ) : (
                            <div className="space-y-1">
                              <p className="font-bold text-[10px] text-primary-400">{msg.sender.name}</p>
                              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-slate-200">
                                {msg.text}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    <div ref={sidebarEndRef} />
                  </div>

                  {/* Message submit */}
                  <form onSubmit={handleSendChatSubmit} className="mt-4 flex items-center gap-2 pt-3 border-t border-slate-900">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-grow bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-primary-500 text-white"
                    />
                    <button type="submit" className="rounded-xl bg-primary-500 p-2.5 hover:bg-primary-600">
                      <FaPaperPlane className="h-3 w-3" />
                    </button>
                  </form>
                </div>
              )}

              {activeTab === 'participants' && (
                <div className="space-y-4">
                  {/* Local user entry */}
                  <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900/40 border border-slate-900">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={user.avatar} className="h-7 w-7 rounded-full" alt={user.name} />
                      <span className="text-xs font-semibold truncate text-slate-200">{user.name} (You)</span>
                    </div>
                    {isHandRaised && <FaHandPaper className="text-amber-500 h-3.5 w-3.5" />}
                  </div>

                  {/* Remote user entries */}
                  {peers.map((peer) => (
                    <div
                      key={peer.socketId}
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-900/40 border border-slate-900"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-7 w-7 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold">
                          {peer.name.split(' ').map((n) => n[0]).join('')}
                        </div>
                        <span className="text-xs font-semibold truncate text-slate-300">{peer.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {peer.isHandRaised && <FaHandPaper className="text-amber-500 h-3 w-3.5" />}
                        {isHost && (
                          <>
                            <button
                              onClick={() => muteParticipant(peer.socketId)}
                              className="rounded-lg p-1 text-slate-500 hover:text-red-500 hover:bg-slate-900"
                              title="Force Mute"
                            >
                              <FaVolumeMute className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => removeParticipant(peer.socketId)}
                              className="rounded-lg p-1 text-slate-500 hover:text-red-500 hover:bg-slate-900"
                              title="Remove Participant"
                            >
                              <FaUserMinus className="h-3 w-3" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom control panel deck */}
      <footer className="h-20 border-t border-slate-900 bg-slate-950 flex items-center justify-between px-6 flex-shrink-0">
        {/* Toggle recording status helper */}
        <button
          onClick={toggleRecording}
          className={`rounded-2xl border text-xs font-bold px-4 py-2.5 flex items-center gap-2 transition-all ${
            isRecording
              ? 'border-red-500 bg-red-500/10 text-red-500 hover:bg-red-500/20'
              : 'border-slate-850 bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <span className={`h-2.5 w-2.5 rounded-full ${isRecording ? 'bg-red-500 animate-ping' : 'bg-slate-500'}`} />
          {isRecording ? 'Stop Recording' : 'Record'}
        </button>

        {/* Core calling control triggers */}
        <div className="flex items-center gap-3">
          {/* Mute Mic */}
          <button
            onClick={() => toggleMic()}
            className={`rounded-2xl p-4 transition-all hover:scale-[1.03] ${
              isMuted
                ? 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/10'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
            title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {isMuted ? <FaMicrophoneSlash className="h-4.5 w-4.5" /> : <FaMicrophone className="h-4.5 w-4.5" />}
          </button>

          {/* Camera toggle */}
          <button
            onClick={() => toggleCamera()}
            className={`rounded-2xl p-4 transition-all hover:scale-[1.03] ${
              isVideoOff
                ? 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/10'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
            title={isVideoOff ? 'Enable camera' : 'Disable camera'}
          >
            {isVideoOff ? <FaVideoSlash className="h-4.5 w-4.5" /> : <FaVideo className="h-4.5 w-4.5" />}
          </button>

          {/* Screen Share */}
          <button
            onClick={toggleScreenShare}
            className={`rounded-2xl p-4 transition-all hover:scale-[1.03] ${
              isScreenSharing
                ? 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/10'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
            title="Share Screen"
          >
            <FaDesktop className="h-4.5 w-4.5" />
          </button>

          {/* Raise Hand */}
          <button
            onClick={toggleHandRaise}
            className={`rounded-2xl p-4 transition-all hover:scale-[1.03] ${
              isHandRaised
                ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-500/10'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
            title="Raise Hand"
          >
            <FaHandPaper className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Sidebar tabs and leave meeting triggers */}
        <div className="flex items-center gap-3">
          {/* Whiteboard Toggle */}
          <button
            onClick={() => setActiveTab(activeTab === 'whiteboard' ? null : 'whiteboard')}
            className={`rounded-2xl p-4 transition-all ${
              activeTab === 'whiteboard'
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/10'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Toggle Whiteboard"
          >
            <FaPalette className="h-4 w-4" />
          </button>

          {/* Chat Toggle */}
          <button
            onClick={() => setActiveTab(activeTab === 'chat' ? null : 'chat')}
            className={`rounded-2xl p-4 transition-all ${
              activeTab === 'chat'
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/10'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Meeting Chat"
          >
            <FaComments className="h-4 w-4" />
          </button>

          {/* Participants Toggle */}
          <button
            onClick={() => setActiveTab(activeTab === 'participants' ? null : 'participants')}
            className={`rounded-2xl p-4 transition-all ${
              activeTab === 'participants'
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/10'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Participants List"
          >
            <FaUsers className="h-4 w-4" />
          </button>

          {/* Exit Call */}
          <button
            onClick={handleLeaveMeeting}
            className="rounded-2xl bg-red-600 hover:bg-red-700 text-white px-5 py-4 text-xs font-bold flex items-center gap-2 shadow-lg shadow-red-500/10 active:scale-95 transition-all"
            title="Leave Meeting"
          >
            <FaPhoneSlash className="h-4 w-4" /> Leave
          </button>
        </div>
      </footer>
    </div>
  );
};

export default MeetingRoom;
