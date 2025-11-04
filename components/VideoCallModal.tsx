'use client';

import { useEffect, useRef, useState } from 'react';
import { socketService } from '@/services/socket';
import { useAuthStore } from '@/store/authStore';

interface VideoCallModalProps {
  chat: {
    id: string;
    name: string;
    participants?: Array<{
      id: string;
      username: string;
    }>;
  };
  callType?: 'video' | 'audio';
  onClose: () => void;
}

export default function VideoCallModal({ chat, callType = 'video', onClose }: VideoCallModalProps) {
  const { user } = useAuthStore();
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callStatus, setCallStatus] = useState<'calling' | 'ringing' | 'connected' | 'ended'>('calling');
  
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);

  useEffect(() => {
    const socket = socketService.socket;
    if (!socket) {
      alert('Socket not connected. Please refresh the page.');
      onClose();
      return;
    }

    // Ensure user has joined the chat room for signaling
    socketService.joinChat(chat.id);

    // WebRTC Configuration
    const configuration: RTCConfiguration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    };

    const pc = new RTCPeerConnection(configuration);
    peerConnectionRef.current = pc;

    // Handle incoming ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit('ice-candidate', {
          chatId: chat.id,
          candidate: event.candidate,
        });
      }
    };

    // Handle remote stream
    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
        setRemoteStream(event.streams[0]);
        setCallStatus('connected');
        setIsCallActive(true);
      }
    };

    // Get user media based on call type
    const mediaConstraints = callType === 'audio' 
      ? { audio: true, video: false }
      : { video: true, audio: true };
    
    navigator.mediaDevices
      .getUserMedia(mediaConstraints)
      .then((stream) => {
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
          setLocalStream(stream);
          
          // Add tracks to peer connection
          stream.getTracks().forEach((track) => {
            pc.addTrack(track, stream);
          });
          
          // For audio-only calls, hide video by default
          if (callType === 'audio') {
            setIsVideoOff(true);
            stream.getVideoTracks().forEach((track) => {
              track.enabled = false;
            });
          }
        }

        // Start call by creating offer
        pc.createOffer()
          .then((offer) => pc.setLocalDescription(offer))
          .then(() => {
            if (socket) {
              socket.emit('video-call-offer', {
                chatId: chat.id,
                offer: pc.localDescription,
              });
              setCallStatus('ringing');
            }
          })
          .catch((error) => {
            console.error('Error creating offer:', error);
            alert('Failed to start video call');
            onClose();
          });
      })
      .catch((error) => {
        console.error('Error accessing media devices:', error);
        alert('Failed to access camera/microphone. Please check permissions.');
        onClose();
      });

    // Listen for offer from other user
    socket.on('video-call-offer', async (data: { offer: RTCSessionDescriptionInit; from: string }) => {
      if (data.offer) {
        await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('video-call-answer', {
          chatId: chat.id,
          answer: pc.localDescription,
          to: data.from,
        });
        setCallStatus('connected');
        setIsCallActive(true);
      }
    });

    // Listen for answer
    socket.on('video-call-answer', async (data: { answer: RTCSessionDescriptionInit }) => {
      if (data.answer && pc.signalingState !== 'closed') {
        await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
        setCallStatus('connected');
        setIsCallActive(true);
      }
    });

    // Listen for ICE candidates
    socket.on('ice-candidate', async (data: { candidate: RTCIceCandidateInit }) => {
      if (data.candidate && pc.remoteDescription) {
        await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
      }
    });

    // Listen for call end
    socket.on('video-call-end', () => {
      handleEndCall();
    });

    return () => {
      // Cleanup
      socket.off('video-call-offer');
      socket.off('video-call-answer');
      socket.off('ice-candidate');
      socket.off('video-call-end');
    };
  }, [chat.id, callType, onClose]);

  const handleEndCall = () => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }
    if (remoteStream) {
      remoteStream.getTracks().forEach((track) => track.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }
    if (socketService.socket) {
      socketService.socket.emit('video-call-end', { chatId: chat.id });
    }
    setCallStatus('ended');
    setIsCallActive(false);
    setTimeout(() => {
      onClose();
    }, 500);
  };

  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = isMuted;
      });
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = isVideoOff;
      });
      setIsVideoOff(!isVideoOff);
    }
  };

  const getOtherParticipant = () => {
    return chat.participants?.find((p) => p.id !== user?.id);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            {callType === 'audio' ? 'Audio' : 'Video'} Call with {getOtherParticipant()?.username || chat.name}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className={`relative bg-gray-900 rounded-lg overflow-hidden flex-1 ${callType === 'audio' ? 'min-h-[200px]' : 'min-h-[400px]'} mb-4 flex items-center justify-center`}>
          {callType === 'audio' ? (
            /* Audio Call UI */
            <div className="text-center">
              <div className="w-32 h-32 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </div>
              <p className="text-white text-lg">{getOtherParticipant()?.username || chat.name}</p>
            </div>
          ) : (
            <>
              {/* Remote Video */}
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className={`w-full h-full object-cover ${!remoteStream ? 'hidden' : ''}`}
              />

              {/* Local Video (Picture-in-Picture) */}
              {localStream && !isVideoOff && (
                <div className="absolute bottom-4 right-4 w-48 h-36 bg-gray-800 rounded-lg overflow-hidden border-2 border-white">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </>
          )}

          {/* Call Status Overlay */}
          {!isCallActive && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <div className="text-center">
                <div className="mb-4">
                  {callStatus === 'calling' && (
                    <div className="animate-pulse">
                      <svg className="w-16 h-16 mx-auto text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>
                <p className="text-white text-lg">
                  {callStatus === 'calling' && 'Starting call...'}
                  {callStatus === 'ringing' && 'Ringing...'}
                  {callStatus === 'ended' && 'Call ended'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-4">
          <button
            onClick={toggleMute}
            className={`p-3 rounded-full ${isMuted ? 'bg-red-500' : 'bg-gray-200'} hover:bg-opacity-80 transition-colors`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? (
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            )}
          </button>

          {callType === 'video' && (
            <button
              onClick={toggleVideo}
              className={`p-3 rounded-full ${isVideoOff ? 'bg-red-500' : 'bg-gray-200'} hover:bg-opacity-80 transition-colors`}
              title={isVideoOff ? 'Turn on video' : 'Turn off video'}
            >
              {isVideoOff ? (
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
              ) : (
                <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              )}
            </button>
          )}

          <button
            onClick={handleEndCall}
            className="p-3 rounded-full bg-red-500 hover:bg-red-600 transition-colors"
            title="End call"
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

