'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useChatStore } from '@/store/chatStore';
import { chatAPI } from '@/services/api';
import VideoCallModal from './VideoCallModal';

interface ChatHeaderProps {
  chat: {
    id: string;
    name: string;
    avatar?: string;
    isOnline?: boolean;
    participants?: Array<{
      id: string;
      username: string;
      avatar?: string;
    }>;
  } | null;
}

export default function ChatHeader({ chat }: ChatHeaderProps) {
  const router = useRouter();
  const { removeChat, setSelectedChat } = useChatStore();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [showAudioCall, setShowAudioCall] = useState(false);
  const [callType, setCallType] = useState<'video' | 'audio'>('video');
  const [showMenu, setShowMenu] = useState(false);

  const handleDeleteChat = async () => {
    if (!chat || !confirm('Are you sure you want to delete this chat? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    try {
      await chatAPI.deleteChat(chat.id);
      removeChat(chat.id);
      setSelectedChat(null);
      router.push('/chat');
    } catch (error: any) {
      console.error('Failed to delete chat:', error);
      alert(error.response?.data?.error || 'Failed to delete chat');
    } finally {
      setIsDeleting(false);
      setShowMenu(false);
    }
  };

  const handleVideoCall = () => {
    if (!chat) return;
    setCallType('video');
    setShowVideoCall(true);
    setShowMenu(false);
  };

  const handleAudioCall = () => {
    if (!chat) return;
    setCallType('audio');
    setShowAudioCall(true);
    setShowMenu(false);
  };

  if (!chat) {
    return null;
  }

  const handleBack = () => {
    router.push('/chat');
    setSelectedChat(null);
  };

  return (
    <header className="flex-shrink-0 flex items-center justify-between p-4 border-b border-gray-200 bg-white">
      <div className="flex items-center gap-4">
        <button
          onClick={handleBack}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          aria-label="Back to chats"
          title="Back to chats"
        >
          <span className="material-symbols-outlined text-gray-900">arrow_back</span>
        </button>
        <div className="relative">
          <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full h-12 w-12 bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
            {chat.name.charAt(0).toUpperCase()}
          </div>
          {chat.isOnline && (
            <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-400 border-2 border-white"></span>
          )}
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">{chat.name}</h2>
          <p className={`text-sm ${chat.isOnline ? 'text-green-500' : 'text-gray-500'}`}>
            {chat.isOnline ? 'Online' : 'Offline'}
          </p>
        </div>
      </div>
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="p-2 text-gray-600 hover:text-gray-900 transition-colors rounded-full hover:bg-gray-100"
        >
          <span className="material-symbols-outlined">more_vert</span>
        </button>

        {showMenu && (
          <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl z-50 min-w-[180px]">
            <div className="p-2">
              <button
                onClick={handleVideoCall}
                className="w-full flex items-center gap-3 px-4 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="material-symbols-outlined text-lg">videocam</span>
                <span>Video Call</span>
              </button>
              <button
                onClick={handleAudioCall}
                className="w-full flex items-center gap-3 px-4 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="material-symbols-outlined text-lg">call</span>
                <span>Audio Call</span>
              </button>
              <button
                onClick={handleDeleteChat}
                disabled={isDeleting}
                className="w-full flex items-center gap-3 px-4 py-2 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 mt-1"
              >
                <span className="material-symbols-outlined text-lg">delete</span>
                <span>{isDeleting ? 'Deleting...' : 'Delete Chat'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Video/Audio Call Modal */}
      {(showVideoCall || showAudioCall) && (
        <VideoCallModal 
          chat={chat} 
          callType={callType}
          onClose={() => {
            setShowVideoCall(false);
            setShowAudioCall(false);
          }} 
        />
      )}
    </header>
  );
}
