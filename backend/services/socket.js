import { Server } from 'socket.io';
import User from '../models/User.js';
import Whiteboard from '../models/Whiteboard.js';

const socketService = (server) => {
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // Track online users mapping: userId -> socketId
  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Set user online
    socket.on('setup', async (userData) => {
      if (!userData || !userData._id) return;
      socket.join(userData._id);
      onlineUsers.set(userData._id, socket.id);
      
      try {
        await User.findByIdAndUpdate(userData._id, { status: 'online' });
      } catch (err) {
        console.error('Setup error in socket status update:', err.message);
      }

      socket.emit('connected');
      io.emit('user-status-changed', { userId: userData._id, status: 'online' });
    });

    // Join personal chat / group room
    socket.on('join-chat', (room) => {
      socket.join(room);
      console.log(`User joined Chat Room: ${room}`);
    });

    // Typing Indicators
    socket.on('typing', (room) => {
      socket.in(room).emit('typing', room);
    });

    socket.on('stop-typing', (room) => {
      socket.in(room).emit('stop-typing', room);
    });

    // New Message handler
    socket.on('new-message', (newMessageReceived) => {
      const chat = newMessageReceived.chat;
      if (!chat) return;

      if (!chat.users) return console.log('chat.users not defined');

      chat.users.forEach((user) => {
        const userId = typeof user === 'object' ? user._id : user;
        if (userId === newMessageReceived.sender._id) return;

        socket.in(userId).emit('message-received', newMessageReceived);
      });
    });

    // ==========================================
    // WEBRTC SIGNALING & MEETING COORDINATION
    // ==========================================

    // Join Meeting Space
    socket.on('join-meeting', async ({ meetingId, user }) => {
      socket.join(meetingId);
      console.log(`User ${user.name} joined meeting: ${meetingId}`);

      // Associate socket metadata
      socket.meetingId = meetingId;
      socket.userId = user._id;
      socket.userName = user.name;

      // Get sockets in room
      const clients = await io.in(meetingId).fetchSockets();
      const otherUsers = clients
        .filter((c) => c.id !== socket.id)
        .map((c) => ({
          socketId: c.id,
          userId: c.userId,
          name: c.userName,
        }));

      // Send the list of current participants to the newcomer
      socket.emit('meeting-users', otherUsers);

      // Tell existing participants that a new peer joined
      socket.to(meetingId).emit('user-joined-meeting', {
        socketId: socket.id,
        userId: user._id,
        name: user.name,
      });

      // Send joining notification to room chat
      io.to(meetingId).emit('system-message', {
        meetingId,
        text: `${user.name} joined the meeting.`,
        createdAt: new Date(),
      });
    });

    // Relay WebRTC SDP Offer / Answer / ICE Candidates
    socket.on('send-signal', ({ to, signal, callerId, callerName }) => {
      io.to(to).emit('user-joined-signal', {
        signal,
        callerId,
        callerName,
      });
    });

    socket.on('return-signal', ({ to, signal, senderId }) => {
      io.to(to).emit('received-returned-signal', {
        signal,
        id: senderId,
      });
    });

    // Relay ICE candidates between peers
    socket.on('ice-candidate', ({ to, candidate }) => {
      io.to(to).emit('ice-candidate', { candidate, senderId: socket.id });
    });

    // Explicit leave meeting (without disconnecting socket)
    socket.on('leave-meeting', ({ meetingId }) => {
      if (meetingId) {
        socket.to(meetingId).emit('user-left-meeting', {
          socketId: socket.id,
          userId: socket.userId,
          name: socket.userName,
        });
        socket.leave(meetingId);
        socket.meetingId = null;
      }
    });

    // Participant raise/lower hand
    socket.on('raise-hand', ({ meetingId, isRaised }) => {
      socket.to(meetingId).emit('peer-hand-raised', {
        socketId: socket.id,
        userId: socket.userId,
        isRaised,
      });
    });

    // Host Admin Actions: Mute Others or Remove Participant
    socket.on('admin-mute-user', ({ meetingId, targetSocketId }) => {
      io.to(targetSocketId).emit('force-mute');
    });

    socket.on('admin-remove-user', ({ meetingId, targetSocketId }) => {
      io.to(targetSocketId).emit('force-remove');
    });

    // ==========================================
    // REAL-TIME COLLABORATIVE WHITEBOARD
    // ==========================================

    socket.on('whiteboard-draw', ({ meetingId, elements }) => {
      socket.to(meetingId).emit('whiteboard-draw', { elements });
    });

    socket.on('whiteboard-clear', ({ meetingId }) => {
      socket.to(meetingId).emit('whiteboard-clear');
    });

    socket.on('whiteboard-save', async ({ meetingId, elements }) => {
      try {
        await Whiteboard.findOneAndUpdate(
          { meetingId },
          { elements: JSON.stringify(elements), updatedAt: Date.now() },
          { upsert: true }
        );
      } catch (err) {
        console.error('Failed to auto-save whiteboard to db:', err.message);
      }
    });

    // ==========================================
    // SYSTEM DISCONNECT & CLEANUP
    // ==========================================

    socket.on('disconnect', async () => {
      console.log(`Socket disconnected: ${socket.id}`);

      // Handle meeting disconnection
      if (socket.meetingId) {
        socket.to(socket.meetingId).emit('user-left-meeting', {
          socketId: socket.id,
          userId: socket.userId,
          name: socket.userName,
        });

        io.to(socket.meetingId).emit('system-message', {
          meetingId: socket.meetingId,
          text: `${socket.userName || 'A user'} left the meeting.`,
          createdAt: new Date(),
        });
      }

      // Handle online status removal
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId);
          try {
            await User.findByIdAndUpdate(userId, { status: 'offline', lastActive: Date.now() });
          } catch (err) {
            console.error('Disconnect status update error:', err.message);
          }
          io.emit('user-status-changed', { userId, status: 'offline' });
          break;
        }
      }
    });
  });
};

export default socketService;
