'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { chatAPI, friendAPI } from '@/services/api';
import { formatDate } from '@/utils/formatDate';
import Loader from './Loader';
import SendMessageModal from './SendMessageModal';
import ThemeToggle from './ThemeToggle';

export default function ChatSidebar() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { chats, selectedChat, isLoadingChats, setChats, setSelectedChat, setLoadingChats } = useChatStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showDiscoverUsers, setShowDiscoverUsers] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [showSendMessageModal, setShowSendMessageModal] = useState(false);
  const [selectedUserForMessage, setSelectedUserForMessage] = useState<any>(null);

  useEffect(() => {
    loadChats();
  }, []);

  useEffect(() => {
    if (showDiscoverUsers) {
      loadUsers();
    }
  }, [showDiscoverUsers, userSearchQuery]);

  const loadChats = async () => {
    setLoadingChats(true);
    try {
      const response = await chatAPI.getChatList();
      const formattedChats = response.map((chat: any) => ({
        ...chat,
        lastMessageAt: chat.lastMessageAt ? new Date(chat.lastMessageAt) : undefined,
      }));
      setChats(formattedChats);
    } catch (error) {
      console.error('Failed to load chats:', error);
    } finally {
      setLoadingChats(false);
    }
  };

  const loadUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const response = await chatAPI.getAllUsers(userSearchQuery || undefined);
      setUsers(response);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleChatSelect = (chat: any) => {
    setSelectedChat(chat);
    router.push(`/chat/${chat.id}`);
  };

  const handleSendFriendRequest = async (userId: string) => {
    try {
      await friendAPI.sendFriendRequest(userId);
      alert('Friend request sent!');
      await loadUsers();
    } catch (error: any) {
      console.error('Failed to send friend request:', error);
      alert(error.response?.data?.error || 'Failed to send friend request');
    }
  };

  const handleStartChat = async (userId: string) => {
    try {
      const newChat = await chatAPI.createChatWithUser(userId);
      await loadChats();
      const formattedChat = {
        ...newChat,
        lastMessageAt: newChat.lastMessageAt ? new Date(newChat.lastMessageAt) : undefined,
      };
      setSelectedChat(formattedChat);
      setShowDiscoverUsers(false);
      setUserSearchQuery('');
      router.push(`/chat/${newChat.id}`);
    } catch (error: any) {
      console.error('Failed to create chat:', error);
      const errorMsg = error.response?.data?.error || 'Failed to start chat';
      if (error.response?.data?.requiresFriendRequest) {
        if (confirm(`${errorMsg}. Would you like to send a friend request?`)) {
          await handleSendFriendRequest(userId);
        }
      } else {
        alert(errorMsg);
      }
    }
  };

  const filteredChats = chats.filter((chat) =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Left Sidebar (Glassmorphism Panel) */}
      <aside className="w-20 flex-shrink-0 bg-panel-light/50 dark:bg-panel-dark/50 backdrop-blur-xl border-r border-white/10 dark:border-white/5">
        <div className="flex h-full flex-col items-center justify-between py-6">
          <div className="flex flex-col items-center gap-8">
            <div className="relative">
              <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-12 bg-gradient-to-br from-primary to-cyber-cyan flex items-center justify-center text-white font-semibold">
                {user?.username?.charAt(0).toUpperCase() || 'U'}
              </div>
              <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-400 border-2 border-background-light dark:border-background-dark"></span>
            </div>
            <nav className="flex flex-col items-center gap-6">
              <button 
                className={`p-3 rounded-full ${!showDiscoverUsers ? 'bg-primary text-white' : 'text-text-light-secondary dark:text-dark-secondary hover:text-primary dark:hover:text-white transition-colors'}`} 
                onClick={() => setShowDiscoverUsers(false)}
              >
                <span className="material-symbols-outlined">chat</span>
              </button>
              <button 
                className={`p-3 rounded-full ${showDiscoverUsers ? 'bg-primary text-white' : 'text-text-light-secondary dark:text-dark-secondary hover:text-primary dark:hover:text-white transition-colors'}`} 
                onClick={() => setShowDiscoverUsers(true)}
              >
                <span className="material-symbols-outlined">person_add</span>
              </button>
              <button className="p-3 text-text-light-secondary dark:text-dark-secondary hover:text-primary dark:hover:text-white transition-colors" onClick={() => router.push('/settings')}>
                <span className="material-symbols-outlined">smart_toy</span>
              </button>
              <button className="p-3 text-text-light-secondary dark:text-dark-secondary hover:text-primary dark:hover:text-white transition-colors" onClick={() => router.push('/profile')}>
                <span className="material-symbols-outlined">settings</span>
              </button>
            </nav>
          </div>
          <div className="flex flex-col items-center gap-4">
            <ThemeToggle variant="icon" />
          </div>
        </div>
      </aside>

      {/* Chat List Panel / Discover Users Panel */}
      <aside className="w-80 flex-shrink-0 flex flex-col border-r border-white/10 dark:border-white/5">
        {!showDiscoverUsers ? (
          <>
            <div className="p-4">
              <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Chats</h1>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-light-secondary dark:text-dark-secondary">search</span>
                <input
                  className="w-full pl-10 pr-4 py-2.5 bg-background-light dark:bg-background-dark shadow-neumorphic-light-inset dark:shadow-neumorphic-dark-inset rounded-full border-none focus:ring-2 focus:ring-primary/50 transition-shadow text-sm text-text-light-primary dark:text-dark-primary placeholder:text-text-light-secondary dark:placeholder:text-dark-secondary"
                  placeholder="Search chats..."
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-2">
              {isLoadingChats ? (
                <div className="flex items-center justify-center h-64">
                  <Loader />
                </div>
              ) : filteredChats.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 p-4">
                  <p className="text-text-light-secondary dark:text-dark-secondary mb-2">No chats found</p>
                </div>
              ) : (
                filteredChats.map((chat) => (
                  <div
                    key={chat.id}
                    onClick={() => handleChatSelect(chat)}
                    className={`flex items-center gap-4 p-3 rounded-lg mb-2 cursor-pointer transition-colors ${
                      selectedChat?.id === chat.id
                        ? 'bg-primary/20 dark:bg-primary/20'
                        : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="relative">
                      <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full h-12 w-12 bg-gradient-to-br from-primary to-cyber-cyan flex items-center justify-center text-white font-semibold">
                        {chat.name.charAt(0).toUpperCase()}
                      </div>
                      {chat.isOnline && (
                        <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-400 border-2 border-primary/20 dark:border-primary/20"></span>
                      )}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <div className="flex justify-between items-baseline">
                        <p className="text-text-light-primary dark:text-dark-primary text-base font-medium truncate">{chat.name}</p>
                        {chat.lastMessageAt && (
                          <p className="text-text-light-secondary dark:text-dark-secondary text-xs font-normal">{formatDate(chat.lastMessageAt)}</p>
                        )}
                      </div>
                      {chat.lastMessage && (
                        <p className="text-text-light-secondary dark:text-dark-secondary text-sm font-normal truncate">{chat.lastMessage}</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            <div className="p-4 border-b border-white/10 dark:border-white/5">
              <div className="flex items-center gap-3 mb-4">
                <button 
                  onClick={() => setShowDiscoverUsers(false)}
                  className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
                >
                  <span className="material-symbols-outlined text-text-light-primary dark:text-dark-primary">arrow_back</span>
                </button>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Discover Users</h1>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-light-secondary dark:text-dark-secondary">search</span>
                <input
                  className="w-full pl-10 pr-4 py-2.5 bg-background-light dark:bg-background-dark shadow-neumorphic-light-inset dark:shadow-neumorphic-dark-inset rounded-full border-none focus:ring-2 focus:ring-primary/50 transition-shadow text-sm text-text-light-primary dark:text-dark-primary placeholder:text-text-light-secondary dark:placeholder:text-dark-secondary"
                  placeholder="Search users..."
                  type="text"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-2">
              {isLoadingUsers ? (
                <div className="flex items-center justify-center h-64">
                  <Loader />
                </div>
              ) : users.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 p-4">
                  <p className="text-text-light-secondary dark:text-dark-secondary mb-2">
                    {userSearchQuery ? 'No users found' : 'No users available'}
                  </p>
                </div>
              ) : (
                users.map((userItem) => (
                  <div
                    key={userItem.id}
                    className="flex items-center gap-4 p-3 rounded-lg mb-2 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <div className="relative">
                      <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full h-12 w-12 bg-gradient-to-br from-primary to-cyber-cyan flex items-center justify-center text-white font-semibold">
                        {userItem.username.charAt(0).toUpperCase()}
                      </div>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <div className="flex justify-between items-baseline">
                        <p className="text-text-light-primary dark:text-dark-primary text-base font-medium truncate">{userItem.username}</p>
                      </div>
                      <p className="text-text-light-secondary dark:text-dark-secondary text-sm font-normal truncate">{userItem.email}</p>
                    </div>
                    <div className="flex gap-2">
                      {!userItem.hasExistingChat && (
                        <>
                          <button
                            onClick={() => handleSendFriendRequest(userItem.id)}
                            className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                          >
                            Add Friend
                          </button>
                          <button
                            onClick={() => handleStartChat(userItem.id)}
                            className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                          >
                            Message
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </aside>

      {/* Send Message Modal */}
      {showSendMessageModal && selectedUserForMessage && (
        <SendMessageModal
          user={selectedUserForMessage}
          onClose={() => {
            setShowSendMessageModal(false);
            setSelectedUserForMessage(null);
          }}
          onSent={() => {}}
        />
      )}
    </>
  );
}
