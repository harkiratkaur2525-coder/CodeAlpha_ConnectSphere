import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useSocket } from './SocketContext';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CallContext = createContext();

export const CallProvider = ({ children }) => {
  const { socket } = useSocket();
  const { user } = useAuth();

  const [localStream, setLocalStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [peers, setPeers] = useState([]); // Array of { socketId, stream, name, isHandRaised }
  const [meetingDetails, setMeetingDetails] = useState(null);
  const [meetingTimer, setMeetingTimer] = useState(0);

  const peerConnectionsRef = useRef(new Map()); // Map of socketId -> RTCPeerConnection
  const localStreamRef = useRef(null);
  const peersRef = useRef([]);

  // Sync peersRef for closures
  useEffect(() => {
    peersRef.current = peers;
  }, [peers]);

  // Keep meeting timer going
  useEffect(() => {
    let timerId;
    if (meetingDetails) {
      timerId = setInterval(() => {
        setMeetingTimer((prev) => prev + 1);
      }, 1000);
    } else {
      setMeetingTimer(0);
    }
    return () => clearInterval(timerId);
  }, [meetingDetails]);

  // Handle Socket Events for Signaling
  useEffect(() => {
    if (!socket || !meetingDetails) return;

    // 1. Receive existing users in meeting room
    socket.on('meeting-users', async (usersInMeeting) => {
      console.log('Existing meeting users:', usersInMeeting);
      for (const u of usersInMeeting) {
        const pc = createPeerConnection(u.socketId, u.name);
        peerConnectionsRef.current.set(u.socketId, pc);

        // Add local tracks
        if (localStreamRef.current) {
          localStreamRef.current.getTracks().forEach((track) => {
            pc.addTrack(track, localStreamRef.current);
          });
        }

        // Create SDP Offer
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit('send-signal', {
            to: u.socketId,
            signal: offer,
            callerId: socket.id,
            callerName: user.name,
          });
        } catch (err) {
          console.error('Error creating offer:', err);
        }
      }
    });

    // 2. A new user joined, listen for their offer
    socket.on('user-joined-signal', async ({ signal, callerId, callerName }) => {
      console.log('Received signal offer from:', callerId);
      const pc = createPeerConnection(callerId, callerName);
      peerConnectionsRef.current.set(callerId, pc);

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current);
        });
      }

      try {
        await pc.setRemoteDescription(new RTCSessionDescription(signal));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socket.emit('return-signal', {
          to: callerId,
          signal: answer,
          senderId: socket.id,
        });
      } catch (err) {
        console.error('Error answering signal:', err);
      }
    });

    // 3. Receive answer back from peer
    socket.on('received-returned-signal', async ({ signal, id }) => {
      console.log('Received answer back from:', id);
      const pc = peerConnectionsRef.current.get(id);
      if (pc) {
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(signal));
        } catch (err) {
          console.error('Error setting remote description for answer:', err);
        }
      }
    });

    // 4. Peer raised/lowered hand
    socket.on('peer-hand-raised', ({ socketId, isRaised }) => {
      setPeers((prev) =>
        prev.map((p) => (p.socketId === socketId ? { ...p, isHandRaised: isRaised } : p))
      );
    });

    // 5. Peer left meeting
    socket.on('user-left-meeting', ({ socketId, name }) => {
      toast.success(`${name || 'A user'} left the meeting`);
      closePeer(socketId);
    });

    // 6. Host admin forces mute
    socket.on('force-mute', () => {
      toggleMic(true); // force mute local mic
      toast.error('You were muted by the Host');
    });

    // 7. Host admin forces remove/kick
    socket.on('force-remove', () => {
      leaveMeeting();
      toast.error('You have been removed from the meeting by the Host');
    });

    // 8. Receive ICE candidates from remote peers
    socket.on('ice-candidate', async ({ candidate, senderId }) => {
      const pc = peerConnectionsRef.current.get(senderId);
      if (pc && candidate) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error('Error adding ICE candidate:', err);
        }
      }
    });

    return () => {
      socket.off('meeting-users');
      socket.off('user-joined-signal');
      socket.off('received-returned-signal');
      socket.off('peer-hand-raised');
      socket.off('user-left-meeting');
      socket.off('force-mute');
      socket.off('force-remove');
      socket.off('ice-candidate');
    };
  }, [socket, meetingDetails]);

  // Create an RTCPeerConnection instance
  const createPeerConnection = (peerSocketId, name) => {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    });

    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit('ice-candidate', {
          to: peerSocketId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = (event) => {
      console.log('Received remote track from:', peerSocketId);
      const remoteStream = event.streams[0] || new MediaStream();
      
      setPeers((prev) => {
        const exists = prev.some((p) => p.socketId === peerSocketId);
        if (exists) {
          return prev.map((p) =>
            p.socketId === peerSocketId ? { ...p, stream: remoteStream } : p
          );
        } else {
          return [...prev, { socketId: peerSocketId, name, stream: remoteStream, isHandRaised: false }];
        }
      });
    };

    return pc;
  };

  const closePeer = (socketId) => {
    const pc = peerConnectionsRef.current.get(socketId);
    if (pc) {
      pc.close();
      peerConnectionsRef.current.delete(socketId);
    }
    setPeers((prev) => prev.filter((p) => p.socketId !== socketId));
  };

  const startLocalMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      setLocalStream(stream);
      setIsMuted(false);
      setIsVideoOff(false);
      return stream;
    } catch (err) {
      console.error('Error fetching user media:', err.message);
      // Fallback stream for environment testing (e.g. headless CI / systems without camera)
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 480;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(0, 0, 640, 480);
        ctx.fillStyle = '#8b5cf6';
        ctx.font = '24px sans-serif';
        ctx.fillText('Camera Input Simulation', 180, 240);

        const canvasStream = canvas.captureStream(10);
        localStreamRef.current = canvasStream;
        setLocalStream(canvasStream);
        setIsVideoOff(false);
        return canvasStream;
      } catch (fallbackErr) {
        console.error('Fallback canvas stream failed:', fallbackErr);
        toast.error('Could not connect to microphone or camera');
      }
    }
  };

  const stopLocalMedia = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    setLocalStream(null);
    if (screenStream) {
      screenStream.getTracks().forEach((track) => track.stop());
      setScreenStream(null);
    }
    setIsScreenSharing(false);
  };

  const joinMeeting = async (meetingObj) => {
    setMeetingDetails(meetingObj);
    const stream = await startLocalMedia();

    if (socket) {
      socket.emit('join-meeting', {
        meetingId: meetingObj.meetingId,
        user: {
          _id: user._id,
          name: user.name,
        },
      });
    }
  };

  const leaveMeeting = () => {
    stopLocalMedia();
    
    // Close peer connections
    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();
    setPeers([]);

    if (socket && meetingDetails) {
      socket.emit('leave-meeting', { meetingId: meetingDetails.meetingId });
    }

    setMeetingDetails(null);
    setIsHandRaised(false);
  };

  const toggleMic = (forceState = null) => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        const nextState = forceState !== null ? forceState : !isMuted;
        audioTrack.enabled = !nextState;
        setIsMuted(nextState);
      }
    }
  };

  const toggleCamera = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = isVideoOff;
        setIsVideoOff(!isVideoOff);
      }
    }
  };

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      // Stop screen share, revert to camera
      if (screenStream) {
        screenStream.getTracks().forEach((t) => t.stop());
      }
      setScreenStream(null);
      setIsScreenSharing(false);

      // Re-add camera track
      const stream = await startLocalMedia();
      const videoTrack = stream.getVideoTracks()[0];

      peerConnectionsRef.current.forEach((pc) => {
        const senders = pc.getSenders();
        const sender = senders.find((s) => s.track && s.track.kind === 'video');
        if (sender && videoTrack) {
          sender.replaceTrack(videoTrack);
        }
      });
    } else {
      // Start sharing
      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        setScreenStream(displayStream);
        setIsScreenSharing(true);

        const screenVideoTrack = displayStream.getVideoTracks()[0];

        // Replace track for all peers
        peerConnectionsRef.current.forEach((pc) => {
          const senders = pc.getSenders();
          const sender = senders.find((s) => s.track && s.track.kind === 'video');
          if (sender && screenVideoTrack) {
            sender.replaceTrack(screenVideoTrack);
          }
        });

        // Revert when user stops sharing screen via native browser bar
        screenVideoTrack.onended = () => {
          toggleScreenShare();
        };
      } catch (err) {
        console.error('Screen sharing error:', err);
      }
    }
  };

  const toggleHandRaise = () => {
    const nextState = !isHandRaised;
    setIsHandRaised(nextState);
    if (socket && meetingDetails) {
      socket.emit('raise-hand', {
        meetingId: meetingDetails.meetingId,
        isRaised: nextState,
      });
    }
  };

  // Host Admin Actions: Mute User
  const muteParticipant = (targetSocketId) => {
    if (socket && meetingDetails) {
      socket.emit('admin-mute-user', {
        meetingId: meetingDetails.meetingId,
        targetSocketId,
      });
    }
  };

  // Host Admin Actions: Remove User
  const removeParticipant = (targetSocketId) => {
    if (socket && meetingDetails) {
      socket.emit('admin-remove-user', {
        meetingId: meetingDetails.meetingId,
        targetSocketId,
      });
    }
  };

  return (
    <CallContext.Provider
      value={{
        localStream,
        screenStream,
        peers,
        isMuted,
        isVideoOff,
        isScreenSharing,
        isHandRaised,
        meetingDetails,
        meetingTimer,
        joinMeeting,
        leaveMeeting,
        toggleMic,
        toggleCamera,
        toggleScreenShare,
        toggleHandRaise,
        muteParticipant,
        removeParticipant,
      }}
    >
      {children}
    </CallContext.Provider>
  );
};

export const useCall = () => useContext(CallContext);
export default CallContext;
