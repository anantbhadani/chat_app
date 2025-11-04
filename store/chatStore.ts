'use client';

import { create } from 'zustand';

export interface Chat {
  id: string;
  name: string;
  avatar?: string;
  lastMessage?: string;
  lastMessageAt?: Date;
  unreadCount?: number;
  isOnline?: boolean;
  participants?: Array<{
    id: string;
    username: string;
    avatar?: string;
  }>;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  content: string;
  type: 'text' | 'image' | 'file';
  fileUrl?: string;
  fileName?: string;
  createdAt: Date;
  isOwn?: boolean;
}

interface ChatState {
  chats: Chat[];
  selectedChat: Chat | null;
  messages: Message[];
  typingUsers: Set<string>;
  isLoadingChats: boolean;
  isLoadingMessages: boolean;
  setChats: (chats: Chat[]) => void;
  addChat: (chat: Chat) => void;
  setSelectedChat: (chat: Chat | null) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  updateChatLastMessage: (chatId: string, message: string, date: Date) => void;
  setTypingUser: (userId: string, isTyping: boolean) => void;
  setLoadingChats: (loading: boolean) => void;
  setLoadingMessages: (loading: boolean) => void;
  updateChatOnlineStatus: (userId: string, isOnline: boolean) => void;
  removeChat: (chatId: string) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  chats: [],
  selectedChat: null,
  messages: [],
  typingUsers: new Set(),
  isLoadingChats: false,
  isLoadingMessages: false,
  setChats: (chats) => set({ chats }),
  addChat: (chat) => set((state) => ({ chats: [...state.chats, chat] })),
  setSelectedChat: (chat) => set({ selectedChat: chat }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
  updateChatLastMessage: (chatId, message, date) =>
    set((state) => ({
      chats: state.chats.map((chat) =>
        chat.id === chatId ? { ...chat, lastMessage: message, lastMessageAt: date } : chat
      ),
    })),
  setTypingUser: (userId, isTyping) =>
    set((state) => {
      const newTypingUsers = new Set(state.typingUsers);
      if (isTyping) {
        newTypingUsers.add(userId);
      } else {
        newTypingUsers.delete(userId);
      }
      return { typingUsers: newTypingUsers };
    }),
  setLoadingChats: (loading) => set({ isLoadingChats: loading }),
  setLoadingMessages: (loading) => set({ isLoadingMessages: loading }),
  updateChatOnlineStatus: (userId, isOnline) =>
    set((state) => ({
      chats: state.chats.map((chat) => {
        // Check if this chat has the user as a participant (for 1-on-1 chats)
        const hasUser = chat.participants?.some((p) => p.id === userId);
        if (hasUser && !chat.isGroup) {
          return { ...chat, isOnline };
        }
        return chat;
      }),
      selectedChat:
        state.selectedChat &&
        state.selectedChat.participants?.some((p) => p.id === userId) &&
        !state.selectedChat.isGroup
          ? { ...state.selectedChat, isOnline }
          : state.selectedChat,
    })),
  removeChat: (chatId) =>
    set((state) => ({
      chats: state.chats.filter((chat) => chat.id !== chatId),
      selectedChat: state.selectedChat?.id === chatId ? null : state.selectedChat,
      messages: state.messages.filter((msg) => msg.chatId !== chatId),
    })),
  reset: () =>
    set({
      chats: [],
      selectedChat: null,
      messages: [],
      typingUsers: new Set(),
      isLoadingChats: false,
      isLoadingMessages: false,
    }),
}));
