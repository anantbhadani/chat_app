'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { chatAPI, friendAPI, authAPI } from '@/services/api';
import { formatDate } from '@/utils/formatDate';
import Loader from './Loader';
import SendMessageModal from './SendMessageModal';
import RequestBox from './RequestBox';

export default function Sidebar() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const {
    chats,
    selectedChat,
    isLoadingChats,
    setChats,
    setSelectedChat,
    setLoadingChats,
  } = useChatStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showUsers, setShowUsers] = useState(false);
  const [showRequests, setShowRequests] = useState(false);
  const [showRequestBox, setShowRequestBox] = useState(false);
  const [activeSection, setActiveSection] = useState<'chats' | 'contacts' | 'settings'>('chats');
  const [users, setUsers] = useState<any[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [friendRequests, setFriendRequests] = useState<any[]>([]);
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);
  const [friends, setFriends] = useState<any[]>([]);
  const [isLoadingFriends, setIsLoadingFriends] = useState(false);
  const [showSendMessageModal, setShowSendMessageModal] = useState(false);
  const [selectedUserForMessage, setSelectedUserForMessage] = useState<any>(null);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showManageFriends, setShowManageFriends] = useState(false);

  useEffect(() => {
    loadChats();
    loadFriends();
  }, []);

  useEffect(() => {
    if (showUsers || activeSection === 'contacts') {
      loadUsers();
    }
  }, [showUsers, userSearchQuery, activeSection]);

  useEffect(() => {
    if (showRequests || activeSection === 'contacts') {
      loadFriendRequests();
      loadFriends();
    }
  }, [showRequests, activeSection]);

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

  const loadFriendRequests = async () => {
    setIsLoadingRequests(true);
    try {
      const response = await friendAPI.getFriendRequests('received');
      setFriendRequests(response.requests || []);
    } catch (error) {
      console.error('Failed to load friend requests:', error);
    } finally {
      setIsLoadingRequests(false);
    }
  };

  const loadFriends = async () => {
    setIsLoadingFriends(true);
    try {
      const response = await friendAPI.getFriends();
      setFriends(response.friends || []);
    } catch (error) {
      console.error('Failed to load friends:', error);
    } finally {
      setIsLoadingFriends(false);
    }
  };

  const handleRemoveFriend = async (friendId: string) => {
    if (!confirm('Are you sure you want to remove this friend? This will also delete your chat history.')) {
      return;
    }

    try {
      await friendAPI.removeFriend(friendId);
      await loadFriends();
      await loadChats();
      alert('Friend removed successfully');
    } catch (error: any) {
      console.error('Failed to remove friend:', error);
      alert(error.response?.data?.error || 'Failed to remove friend');
    }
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

  const handleAcceptFriendRequest = async (requestId: string) => {
    try {
      await friendAPI.acceptFriendRequest(requestId);
      await loadFriendRequests();
      await loadFriends();
      await loadChats();
    } catch (error: any) {
      console.error('Failed to accept friend request:', error);
      alert(error.response?.data?.error || 'Failed to accept friend request');
    }
  };

  const handleRejectFriendRequest = async (requestId: string) => {
    try {
      await friendAPI.rejectFriendRequest(requestId);
      await loadFriendRequests();
    } catch (error: any) {
      console.error('Failed to reject friend request:', error);
      alert(error.response?.data?.error || 'Failed to reject friend request');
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
      setShowUsers(false);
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

  const handleChatSelect = (chat: any) => {
    setSelectedChat(chat);
    router.push(`/chat/${chat.id}`);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your account? This will permanently delete all your data, chats, and messages. This action cannot be undone.')) {
      return;
    }

    if (!confirm('This is your final warning. All your data will be lost forever. Are you absolutely sure?')) {
      return;
    }

    setIsDeletingAccount(true);
    try {
      await authAPI.deleteAccount();
      alert('Account deleted successfully');
      logout();
      router.push('/login');
    } catch (error: any) {
      console.error('Failed to delete account:', error);
      alert(error.response?.data?.error || 'Failed to delete account');
    } finally {
      setIsDeletingAccount(false);
      setShowAccountMenu(false);
    }
  };

  const accountMenuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setShowAccountMenu(false);
      }
    };

    if (showAccountMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showAccountMenu]);

  const filteredChats = chats.filter((chat) =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFriends = showManageFriends
    ? friends.filter((friend) =>
        friend.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        friend.email.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : friends;

  return (
    <div className="flex h-full">
      {/* Narrow Left Sidebar - Navigation */}
      <div className="w-20 bg-dark-sidebar flex flex-col items-center py-6 relative">
        {/* User Avatar */}
        <div className="relative mb-8">
          {user?.avatar ? (
            <Image
              src={user.avatar}
              alt={user.username}
              width={48}
              height={48}
              className="rounded-full"
            />
          ) : (
            <div className="w-12 h-12 bg-gradient-to-br from-dark-purple-medium to-dark-purple-bright rounded-full flex items-center justify-center text-white font-semibold text-lg">
              {user?.username.charAt(0).toUpperCase() || 'U'}
            </div>
          )}
          <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-dark-sidebar rounded-full"></div>
        </div>

        {/* Navigation Icons */}
        <div className="flex flex-col gap-6 flex-1">
          {/* Chats Icon */}
          <button
            onClick={() => {
              setActiveSection('chats');
              setShowUsers(false);
              setShowRequests(false);
              setShowRequestBox(false);
              setShowManageFriends(false);
            }}
            className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-all ${
              activeSection === 'chats' && !showUsers && !showRequests && !showRequestBox && !showManageFriends
                ? 'bg-gradient-to-b from-dark-purple-medium to-dark-purple-bright'
                : 'text-gray-400 hover:text-gray-300'
            }`}
            title="Chats"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </button>

          {/* Contacts Icon */}
          <button
            onClick={() => {
              setActiveSection('contacts');
              setShowUsers(true);
              setShowRequests(false);
              setShowRequestBox(false);
              setShowManageFriends(false);
            }}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
              activeSection === 'contacts' || showUsers || showRequests
                ? 'text-white'
                : 'text-gray-400 hover:text-gray-300'
            }`}
            title="Contacts"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          </button>

          {/* Settings Icon */}
          <button
            onClick={() => {
              setActiveSection('settings');
              setShowAccountMenu(!showAccountMenu);
            }}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
              activeSection === 'settings'
                ? 'text-white'
                : 'text-gray-400 hover:text-gray-300'
            }`}
            title="Settings"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </button>
        </div>

        {/* Dark Mode Toggle (Bottom) */}
        <button
          className="text-gray-400 hover:text-gray-300 transition-colors"
          title="Dark mode"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
            />
          </svg>
        </button>

        {/* Account Menu Dropdown */}
        {showAccountMenu && (
          <div className="absolute left-full top-4 ml-4 bg-dark-panel border border-gray-700 rounded-lg shadow-xl z-50 min-w-[200px]" ref={accountMenuRef}>
            <div className="p-2">
              <button
                onClick={() => {
                  setShowAccountMenu(false);
                  setShowManageFriends(true);
                  loadFriends();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-300 hover:bg-dark-bubble rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <span>Manage Friends</span>
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={isDeletingAccount}
                className="w-full flex items-center gap-3 px-4 py-3 text-left text-red-400 hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50 mt-1"
              >
                {isDeletingAccount ? (
                  <>
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    <span>Delete Account</span>
                  </>
                )}
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-300 hover:bg-dark-bubble rounded-lg transition-colors mt-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Wider Chat List Panel */}
      <div className="flex-1 bg-dark-panel flex flex-col h-full overflow-hidden min-w-0">
        {/* Header */}
        <div className="px-6 py-6 border-b border-gray-700/50">
          <h2 className="text-2xl font-semibold text-gray-200">Chats</h2>
        </div>

        {/* Search Bar */}
        <div className="px-6 py-4 border-b border-gray-700/50">
          <div className="relative">
            <input
              type="text"
              placeholder={showUsers ? "Search users..." : showManageFriends ? "Search friends..." : "Search chats..."}
              value={showUsers ? userSearchQuery : searchQuery}
              onChange={(e) => {
                if (showUsers) {
                  setUserSearchQuery(e.target.value);
                } else {
                  setSearchQuery(e.target.value);
                }
              }}
              className="w-full pl-10 pr-4 py-3 bg-dark-bubble/50 border border-gray-700/50 rounded-xl text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-dark-purple-medium focus:border-transparent"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>

        {/* Toggle Buttons */}
        <div className="px-6 py-3 border-b border-gray-700/50 flex gap-2 flex-wrap">
          <button
            onClick={() => {
              setShowUsers(false);
              setShowRequests(false);
              setShowRequestBox(false);
              setShowManageFriends(false);
            }}
            className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-colors text-sm font-medium ${
              !showUsers && !showRequests && !showRequestBox && !showManageFriends
                ? 'bg-gradient-to-r from-dark-purple-light to-dark-purple-medium text-white'
                : 'bg-dark-bubble/50 text-gray-400 hover:text-gray-300'
            }`}
          >
            <span>Chats</span>
          </button>
          <button
            onClick={() => {
              setShowUsers(true);
              setShowRequests(false);
              setShowRequestBox(false);
              setShowManageFriends(false);
            }}
            className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-colors text-sm font-medium ${
              showUsers && !showRequests && !showRequestBox && !showManageFriends
                ? 'bg-gradient-to-r from-dark-purple-light to-dark-purple-medium text-white'
                : 'bg-dark-bubble/50 text-gray-400 hover:text-gray-300'
            }`}
          >
            <span>Users</span>
          </button>
          <button
            onClick={() => {
              setShowUsers(false);
              setShowRequests(true);
              setShowRequestBox(false);
              setShowManageFriends(false);
            }}
            className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-colors text-sm font-medium ${
              showRequests && !showUsers && !showRequestBox && !showManageFriends
                ? 'bg-gradient-to-r from-dark-purple-light to-dark-purple-medium text-white'
                : 'bg-dark-bubble/50 text-gray-400 hover:text-gray-300'
            }`}
          >
            <span>Requests</span>
          </button>
          <button
            onClick={() => {
              setShowUsers(false);
              setShowRequests(false);
              setShowRequestBox(true);
              setShowManageFriends(false);
            }}
            className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-colors text-sm font-medium ${
              showRequestBox && !showUsers && !showRequests && !showManageFriends
                ? 'bg-gradient-to-r from-dark-purple-light to-dark-purple-medium text-white'
                : 'bg-dark-bubble/50 text-gray-400 hover:text-gray-300'
            }`}
          >
            <span>Request Box</span>
          </button>
          <button
            onClick={() => {
              setShowUsers(false);
              setShowRequests(false);
              setShowRequestBox(false);
              setShowManageFriends(true);
              loadFriends();
            }}
            className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-colors text-sm font-medium ${
              showManageFriends && !showUsers && !showRequests && !showRequestBox
                ? 'bg-gradient-to-r from-dark-purple-light to-dark-purple-medium text-white'
                : 'bg-dark-bubble/50 text-gray-400 hover:text-gray-300'
            }`}
          >
            <span>Manage Friends</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          {showRequestBox ? (
            <RequestBox />
          ) : showManageFriends ? (
            isLoadingFriends ? (
              <div className="flex items-center justify-center h-64">
                <Loader />
              </div>
            ) : filteredFriends.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 p-4">
                <p className="text-gray-400 mb-2">{searchQuery ? 'No friends found' : 'No friends yet'}</p>
                {!searchQuery && (
                  <button
                    onClick={() => {
                      setShowManageFriends(false);
                      setShowUsers(true);
                    }}
                    className="text-dark-purple-medium hover:text-dark-purple-bright text-sm font-medium mt-2"
                  >
                    Find users to add →
                  </button>
                )}
              </div>
            ) : (
              <div>
                {filteredFriends.map((friend) => (
                  <div
                    key={friend.id}
                    className="px-6 py-4 border-b border-gray-700/30 hover:bg-dark-bubble/30 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center flex-1 min-w-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-dark-purple-medium to-dark-purple-bright rounded-full flex items-center justify-center text-white font-semibold">
                          {friend.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-3 flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-200 truncate">{friend.username}</h4>
                          <p className="text-sm text-gray-400 truncate">{friend.email}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveFriend(friend.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors ml-2 whitespace-nowrap"
                      >
                        Remove Friend
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : showRequests ? (
            isLoadingRequests ? (
              <Loader />
            ) : friendRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 p-4">
                <p className="text-gray-400 mb-2">No pending friend requests</p>
              </div>
            ) : (
              <div>
                {friendRequests.map((request) => (
                  <div
                    key={request.id}
                    className="px-6 py-4 border-b border-gray-700/30 hover:bg-dark-bubble/30 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center flex-1 min-w-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-dark-purple-medium to-dark-purple-bright rounded-full flex items-center justify-center text-white font-semibold">
                          {request.sender.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-3 flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-200 truncate">{request.sender.username}</h4>
                          <p className="text-sm text-gray-400 truncate">{request.sender.email}</p>
                          <p className="text-xs text-gray-500 mt-1">{new Date(request.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-2">
                        <button
                          onClick={() => handleAcceptFriendRequest(request.id)}
                          className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleRejectFriendRequest(request.id)}
                          className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : showUsers ? (
            isLoadingUsers ? (
              <Loader />
            ) : users.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 p-4">
                <p className="text-gray-400 mb-2">{userSearchQuery ? 'No users found' : 'No other users available'}</p>
              </div>
            ) : (
              <div>
                {users.map((userItem) => (
                  <div
                    key={userItem.id}
                    className="px-6 py-4 border-b border-gray-700/30 hover:bg-dark-bubble/30 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center flex-1 min-w-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-dark-purple-medium to-dark-purple-bright rounded-full flex items-center justify-center text-white font-semibold">
                          {userItem.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-3 flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-200 truncate">{userItem.username}</h4>
                          <p className="text-sm text-gray-400 truncate">{userItem.email}</p>
                        </div>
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
                              onClick={() => {
                                setSelectedUserForMessage(userItem);
                                setShowSendMessageModal(true);
                              }}
                              className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                            >
                              Send Message
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            isLoadingChats ? (
              <Loader />
            ) : filteredChats.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 p-4">
                <p className="text-gray-400 mb-2">No chats found</p>
                <button
                  onClick={() => setShowUsers(true)}
                  className="text-dark-purple-medium hover:text-dark-purple-bright text-sm font-medium"
                >
                  Find users to chat with →
                </button>
              </div>
            ) : (
              <div>
                {filteredChats.map((chat) => (
                  <div
                    key={chat.id}
                    onClick={() => handleChatSelect(chat)}
                    className={`px-6 py-4 border-b border-gray-700/30 cursor-pointer transition-colors ${
                      selectedChat?.id === chat.id
                        ? 'bg-gradient-to-r from-dark-purple-light to-dark-purple-medium'
                        : 'hover:bg-dark-bubble/30'
                    }`}
                  >
                    <div className="flex items-center">
                      {chat.avatar ? (
                        <div className="relative">
                          <Image
                            src={chat.avatar}
                            alt={chat.name}
                            width={50}
                            height={50}
                            className="rounded-full"
                          />
                          {chat.isOnline && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-dark-panel rounded-full"></div>
                          )}
                        </div>
                      ) : (
                        <div className="relative">
                          <div className="w-12 h-12 bg-gradient-to-br from-dark-purple-medium to-dark-purple-bright rounded-full flex items-center justify-center text-white font-semibold">
                            {chat.name.charAt(0).toUpperCase()}
                          </div>
                          {chat.isOnline && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-dark-panel rounded-full"></div>
                          )}
                        </div>
                      )}
                      <div className="ml-3 flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className={`font-semibold truncate ${selectedChat?.id === chat.id ? 'text-white' : 'text-gray-200'}`}>
                            {chat.name}
                          </h4>
                          {chat.lastMessageAt && (
                            <span className={`text-xs whitespace-nowrap ml-2 ${selectedChat?.id === chat.id ? 'text-gray-200' : 'text-gray-400'}`}>
                              {formatDate(chat.lastMessageAt)}
                            </span>
                          )}
                        </div>
                        {chat.lastMessage && (
                          <p className={`text-sm truncate mt-1 ${selectedChat?.id === chat.id ? 'text-gray-200' : 'text-gray-400'}`}>
                            {chat.lastMessage}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>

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
    </div>
  );
}
