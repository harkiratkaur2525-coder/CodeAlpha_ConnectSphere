import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import EmojiPicker from 'emoji-picker-react';
import {
  FaSearch,
  FaPaperPlane,
  FaSmile,
  FaPaperclip,
  FaPlus,
  FaCircle,
  FaFileAlt,
  FaChevronLeft,
  FaUsers,
  FaTimes,
  FaDownload,
} from 'react-icons/fa';

export const ChatPage = () => {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();

  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Search & Modals
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedGroupUsers, setSelectedGroupUsers] = useState([]);

  // Sockets & UI states
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [viewingSidebar, setViewingSidebar] = useState(true);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    fetchChats();
  }, []);

  // Sync WebSocket message logs
  useEffect(() => {
    if (!socket) return;

    socket.on('message-received', (message) => {
      // If message is for currently open chat, append it
      if (selectedChat && selectedChat._id === message.chat?._id) {
        setMessages((prev) => [...prev, message]);
        // Update read status
        api.put(`/messages/${selectedChat._id}/read`);
      } else {
        // Refresh chats list to update recent message previews
        fetchChats();
        toast(`New message from ${message.sender.name}`, { icon: '💬' });
      }
    });

    socket.on('typing', (chatId) => {
      if (selectedChat && selectedChat._id === chatId) {
        setIsTyping(true);
      }
    });

    socket.on('stop-typing', (chatId) => {
      if (selectedChat && selectedChat._id === chatId) {
        setIsTyping(false);
      }
    });

    return () => {
      socket.off('message-received');
      socket.off('typing');
      socket.off('stop-typing');
    };
  }, [socket, selectedChat]);

  // Scroll to bottom when message arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const fetchChats = async () => {
    setLoadingChats(true);
    try {
      const { data } = await api.get('/chats');
      setChats(data);
    } catch (err) {
      console.error('Failed to load chat channels:', err.message);
    } finally {
      setLoadingChats(false);
    }
  };

  const handleSelectChat = async (chat) => {
    setSelectedChat(chat);
    setViewingSidebar(false);
    setLoadingMessages(true);
    setIsTyping(false);

    if (socket) {
      socket.emit('join-chat', chat._id);
    }

    try {
      const { data } = await api.get(`/messages/${chat._id}?type=chat`);
      setMessages(data);
      // Mark read
      await api.put(`/messages/${chat._id}/read`);
      fetchChats(); // refresh counts
    } catch (err) {
      console.error('Failed to load messages:', err.message);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleUserSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (!query) {
      setSearchResults([]);
      return;
    }

    try {
      const { data } = await api.get(`/auth/users?search=${query}`);
      setSearchResults(data);
    } catch (err) {
      console.error('Search query failed:', err.message);
    }
  };

  const startDirectChat = async (targetUser) => {
    try {
      const { data } = await api.post('/chats', { userId: targetUser._id });
      // Add to list if not present, and select
      if (!chats.some((c) => c._id === data._id)) {
        setChats((prev) => [data, ...prev]);
      }
      setShowSearchModal(false);
      setSearchQuery('');
      setSearchResults([]);
      handleSelectChat(data);
    } catch (err) {
      toast.error('Failed to initiate conversation');
    }
  };

  const handleCreateGroupSubmit = async (e) => {
    e.preventDefault();
    if (!groupName || selectedGroupUsers.length < 2) {
      toast.error('Please select at least 2 users and enter a group name');
      return;
    }

    try {
      const userIds = selectedGroupUsers.map((u) => u._id);
      const { data } = await api.post('/chats/group', {
        name: groupName,
        users: JSON.stringify(userIds),
      });

      setChats((prev) => [data, ...prev]);
      setShowGroupModal(false);
      setGroupName('');
      setSelectedGroupUsers([]);
      handleSelectChat(data);
      toast.success('Group created successfully!');
    } catch (err) {
      toast.error('Failed to create group');
    }
  };

  const toggleGroupUserSelect = (targetUser) => {
    setSelectedGroupUsers((prev) =>
      prev.some((u) => u._id === targetUser._id)
        ? prev.filter((u) => u._id !== targetUser._id)
        : [...prev, targetUser]
    );
  };

  const handleTypingChange = (e) => {
    setNewMessage(e.target.value);

    if (!socket || !selectedChat) return;

    if (!typing) {
      setTyping(true);
      socket.emit('typing', selectedChat._id);
    }

    // Debounce typing indicator stops
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop-typing', selectedChat._id);
      setTyping(false);
    }, 2000);
  };

  const handleAttachmentUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingAttachment(true);
    const formData = new FormData();
    formData.append('file', file);
    if (selectedChat) {
      formData.append('chatId', selectedChat._id);
    }

    try {
      const { data } = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAttachment(data);
      toast.success('File uploaded successfully!');
    } catch (err) {
      toast.error('Failed to upload file');
    } finally {
      setUploadingAttachment(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && !attachment) return;

    const attachmentIds = attachment ? [attachment._id] : [];
    const payload = {
      text: newMessage,
      chatId: selectedChat._id,
      chatType: selectedChat.isGroupChat ? 'group' : 'direct',
      attachmentIds: JSON.stringify(attachmentIds),
    };

    if (socket) {
      socket.emit('stop-typing', selectedChat._id);
      setTyping(false);
    }

    try {
      const { data } = await api.post('/messages', payload);
      setMessages((prev) => [...prev, data]);
      setNewMessage('');
      setAttachment(null);
      setShowEmojiPicker(false);

      // Emit new-message over Sockets
      if (socket) {
        socket.emit('new-message', data);
      }

      fetchChats(); // refresh list sorting
    } catch (err) {
      toast.error('Message failed to deliver');
    }
  };

  const handleEmojiClick = (emojiObject) => {
    setNewMessage((prev) => prev + emojiObject.emoji);
  };

  const getChatPartner = (chat) => {
    if (chat.isGroupChat) return { name: chat.chatName, avatar: '' };
    return chat.users.find((u) => u._id !== user._id) || { name: 'Saved Messages', avatar: '' };
  };

  return (
    <div className="flex h-[calc(100vh-10rem)] overflow-hidden rounded-2xl glass-card relative border border-slate-200/40 dark:border-slate-800/40 shadow-premium">
      {/* Sidebar - Chats list */}
      <div
        className={`w-full md:w-80 flex-shrink-0 flex flex-col border-r border-slate-200/50 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 ${
          viewingSidebar ? 'flex' : 'hidden md:flex'
        }`}
      >
        <div className="p-4 border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-850 dark:text-white">Messages</h2>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowSearchModal(true)}
              className="rounded-lg p-2 bg-primary-500/10 text-primary-500 hover:bg-primary-500 hover:text-white transition-colors"
              title="New Chat"
            >
              <FaPlus className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setShowGroupModal(true)}
              className="rounded-lg p-2 bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500 hover:text-white transition-colors"
              title="New Group"
            >
              <FaUsers className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Chats channel list */}
        <div className="flex-grow overflow-y-auto p-2 space-y-1">
          {loadingChats ? (
            <div className="flex justify-center p-8">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"></div>
            </div>
          ) : chats.length === 0 ? (
            <div className="text-center p-8 text-xs text-slate-400">
              No conversations. Click "+" to find users.
            </div>
          ) : (
            chats.map((chat) => {
              const partner = getChatPartner(chat);
              const isPartnerOnline = !chat.isGroupChat && onlineUsers.has(partner._id);
              const selected = selectedChat?._id === chat._id;
              return (
                <button
                  key={chat._id}
                  onClick={() => handleSelectChat(chat)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                    selected
                      ? 'bg-primary-500 text-white shadow-md shadow-primary-500/15'
                      : 'hover:bg-slate-100/50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={partner.avatar || 'https://ui-avatars.com/api/?name=Group&background=4f46e5&color=fff&size=128'}
                      alt={partner.name}
                      className="h-10 w-10 rounded-full border border-slate-200 dark:border-slate-800"
                    />
                    {isPartnerOnline && (
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                    )}
                  </div>
                  <div className="min-w-0 text-left flex-grow">
                    <p className={`text-xs font-bold truncate ${selected ? 'text-white' : 'text-slate-900 dark:text-slate-100'}`}>
                      {partner.name}
                    </p>
                    <p className={`text-[10px] mt-0.5 truncate ${selected ? 'text-primary-100' : 'text-slate-400'}`}>
                      {chat.latestMessage ? chat.latestMessage.text : 'No messages yet'}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Main chat window container */}
      <div className={`flex-grow flex flex-col ${!viewingSidebar ? 'flex' : 'hidden md:flex'}`}>
        {selectedChat ? (
          <>
            {/* Thread Header */}
            <div className="px-6 py-3.5 border-b border-slate-200/50 dark:border-slate-800/50 bg-white/20 dark:bg-slate-900/20 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={() => setViewingSidebar(true)}
                  className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 md:hidden"
                >
                  <FaChevronLeft className="h-4 w-4" />
                </button>
                <div className="relative">
                  <img
                    src={getChatPartner(selectedChat).avatar || 'https://ui-avatars.com/api/?name=Group&background=4f46e5&color=fff&size=128'}
                    alt={getChatPartner(selectedChat).name}
                    className="h-9 w-9 rounded-full border border-slate-200 dark:border-slate-800"
                  />
                  {!selectedChat.isGroupChat && onlineUsers.has(getChatPartner(selectedChat)._id) && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {getChatPartner(selectedChat).name}
                  </h3>
                  <p className="text-[9px] text-slate-400 font-medium">
                    {selectedChat.isGroupChat
                      ? `${selectedChat.users.length} members`
                      : onlineUsers.has(getChatPartner(selectedChat)._id)
                      ? 'online'
                      : 'offline'}
                  </p>
                </div>
              </div>
            </div>

            {/* Messages body pane */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/20 dark:bg-slate-950/10">
              {loadingMessages ? (
                <div className="flex items-center justify-center h-full">
                  <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary-500 border-t-transparent"></div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.sender._id === user._id;
                  return (
                    <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`flex gap-3 max-w-[70%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                        {!isMe && (
                          <img
                            src={msg.sender.avatar}
                            alt={msg.sender.name}
                            className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-800 self-end"
                          />
                        )}
                        <div className="space-y-1">
                          <div
                            className={`rounded-2xl px-4 py-2.5 text-xs ${
                              isMe
                                ? 'bg-primary-500 text-white rounded-br-none shadow-md shadow-primary-500/10'
                                : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200/40 dark:border-slate-800/40'
                            }`}
                          >
                            {!isMe && selectedChat.isGroupChat && (
                              <p className="font-bold text-[9px] text-indigo-500 mb-1">
                                {msg.sender.name}
                              </p>
                            )}

                            {msg.text && <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>}

                            {/* Attachments rendering */}
                            {msg.attachments &&
                              msg.attachments.map((att) => (
                                <div
                                  key={att._id}
                                  className="mt-2.5 rounded-xl bg-slate-100/10 dark:bg-slate-800/40 border border-slate-200/10 p-2.5 flex items-center gap-2 max-w-xs"
                                >
                                  <FaFileAlt className="h-5 w-5 text-primary-500 flex-shrink-0" />
                                  <div className="min-w-0 flex-grow">
                                    <p className="text-[10px] font-bold truncate text-slate-800 dark:text-slate-200">
                                      {att.fileName}
                                    </p>
                                    <p className="text-[8px] text-slate-400 mt-0.5">
                                      {(att.fileSize / 1024).toFixed(1)} KB
                                    </p>
                                  </div>
                                  <a
                                    href={att.fileUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="rounded-lg p-1.5 hover:bg-slate-200/20 text-slate-500"
                                    title="Download"
                                  >
                                    <FaDownload className="h-3.5 w-3.5" />
                                  </a>
                                </div>
                              ))}
                          </div>
                          <span className="text-[8px] text-slate-400 block px-1 text-right">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Typing indicators */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex gap-2 items-center bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl px-4 py-2.5">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary-500" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary-500 [animation-delay:0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary-500 [animation-delay:0.4s]" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input typing board */}
            <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50 bg-white/20 dark:bg-slate-900/20 relative">
              {/* Emoji Picker Modal overlay */}
              {showEmojiPicker && (
                <div className="absolute bottom-20 left-4 z-40 shadow-xl border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden">
                  <EmojiPicker theme={isDark ? 'dark' : 'light'} onEmojiClick={handleEmojiClick} />
                </div>
              )}

              {/* Attachment preview banner */}
              {attachment && (
                <div className="mb-3 rounded-xl border border-slate-200/30 dark:border-slate-800/30 bg-slate-100/50 dark:bg-slate-800/40 p-2.5 flex items-center justify-between max-w-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <FaFileAlt className="h-4 w-4 text-primary-500 flex-shrink-0" />
                    <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 truncate">
                      {attachment.fileName}
                    </span>
                  </div>
                  <button
                    onClick={() => setAttachment(null)}
                    className="text-red-500 hover:text-red-600 rounded-full p-1"
                  >
                    <FaTimes className="h-3 w-3" />
                  </button>
                </div>
              )}

              <form onSubmit={handleSendMessage} className="flex items-center gap-3.5">
                {/* File Uploader */}
                <label className="rounded-xl border border-slate-200/40 dark:border-slate-800/40 p-3 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex-shrink-0 relative transition-all">
                  <FaPaperclip className="h-4 w-4" />
                  <input
                    type="file"
                    onChange={handleAttachmentUpload}
                    className="hidden"
                  />
                  {uploadingAttachment && (
                    <span className="absolute inset-0 bg-white/70 dark:bg-slate-900/70 rounded-xl flex items-center justify-center">
                      <span className="h-3 w-3 animate-spin rounded-full border border-primary-500 border-t-transparent" />
                    </span>
                  )}
                </label>

                {/* Emoji trigger */}
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="rounded-xl border border-slate-200/40 dark:border-slate-800/40 p-3 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex-shrink-0 transition-all"
                >
                  <FaSmile className="h-4 w-4" />
                </button>

                {/* Chat text box */}
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={handleTypingChange}
                  className="flex-grow rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-5 py-3 text-xs outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-800 dark:text-white"
                />

                {/* Send */}
                <button
                  type="submit"
                  className="rounded-2xl bg-primary-500 text-white hover:bg-primary-600 p-3.5 shadow-md shadow-primary-500/10 flex-shrink-0 transition-all active:scale-95"
                >
                  <FaPaperPlane className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center p-8 text-center bg-slate-50/10 dark:bg-slate-950/5">
            <div className="rounded-2xl p-4 bg-primary-500/10 text-primary-500 mb-4 animate-pulse">
              <FaComments className="h-8 w-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Your Chat Dashboard</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-sm leading-relaxed">
              Select a conversation channel from the side list, or search members directory to start instant real-time chats.
            </p>
            <button
              onClick={() => setShowSearchModal(true)}
              className="mt-6 rounded-xl bg-primary-500 text-white hover:bg-primary-600 px-5 py-2.5 text-xs font-bold shadow-md shadow-primary-500/10"
            >
              Start New Chat
            </button>
          </div>
        )}
      </div>

      {/* Modal - User Search Directory */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200/50 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-950 dark:text-white">Start Conversation</h3>
              <button onClick={() => setShowSearchModal(false)} className="text-slate-450 hover:text-slate-600">
                <FaTimes />
              </button>
            </div>
            <div className="relative mb-4">
              <FaSearch className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search name or email..."
                value={searchQuery}
                onChange={handleUserSearch}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 pl-11 pr-4 py-3.5 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-800 dark:text-white"
              />
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2">
              {searchResults.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-6">
                  {searchQuery ? 'No users found matching query' : 'Type to search platform directories'}
                </p>
              ) : (
                searchResults.map((userObj) => (
                  <button
                    key={userObj._id}
                    onClick={() => startDirectChat(userObj)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-slate-700 dark:text-slate-300"
                  >
                    <img src={userObj.avatar} alt={userObj.name} className="h-9 w-9 rounded-full" />
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{userObj.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{userObj.email}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal - Group chat creation */}
      {showGroupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200/50 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-950 dark:text-white">Create Group Chat</h3>
              <button onClick={() => setShowGroupModal(false)} className="text-slate-450 hover:text-slate-600">
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleCreateGroupSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Group Name
                </label>
                <input
                  type="text"
                  placeholder="Marketing Sprint Team"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Select Members (Min 2)
                </label>
                <div className="relative mb-2.5">
                  <FaSearch className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Find user to add..."
                    onChange={handleUserSearch}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 pl-11 pr-4 py-3 text-sm outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-slate-800 dark:text-white"
                  />
                </div>

                {/* Display Selected Users badges */}
                {selectedGroupUsers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {selectedGroupUsers.map((u) => (
                      <span
                        key={u._id}
                        className="inline-flex items-center gap-1 bg-primary-500 text-white rounded-full px-2.5 py-1 text-[10px] font-bold"
                      >
                        {u.name}
                        <button type="button" onClick={() => toggleGroupUserSelect(u)}>
                          <FaTimes className="h-2 w-2" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="max-h-40 overflow-y-auto space-y-1.5 border border-slate-200/40 dark:border-slate-800/40 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-800/20">
                  {searchResults.map((userObj) => {
                    const isSelected = selectedGroupUsers.some((u) => u._id === userObj._id);
                    return (
                      <button
                        type="button"
                        key={userObj._id}
                        onClick={() => toggleGroupUserSelect(userObj)}
                        className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs ${
                          isSelected ? 'bg-indigo-500/10 text-indigo-500 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350'
                        }`}
                      >
                        <span>{userObj.name} ({userObj.email})</span>
                        {isSelected && <span className="text-[10px]">Added</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-primary-500 hover:bg-primary-600 text-white py-3 text-xs font-bold shadow-md shadow-primary-500/10"
              >
                Create Group
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatPage;
