import axios, { AxiosError } from 'axios';
import { useAuthStore } from '@/store/authStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    // Ensure store is hydrated before getting token
    const state = useAuthStore.getState();
    if (!state.isHydrated) {
      state.hydrate();
    }
    
    const { token } = useAuthStore.getState();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      // Log warning if no token is available for protected routes
      console.warn('No token available for request:', config.url);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Unauthorized - logout user
      useAuthStore.getState().logout();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await api.post('/api/auth/login', { email, password });
    return response.data;
  },
  register: async (username: string, email: string, password: string) => {
    const response = await api.post('/api/auth/register', {
      username,
      email,
      password,
    });
    return response.data;
  },
  deleteAccount: async () => {
    const response = await api.delete('/api/auth/account');
    return response.data;
  },
};

// Chat endpoints
export const chatAPI = {
  getChatList: async () => {
    const response = await api.get('/api/chat/list');
    return response.data;
  },
  getMessages: async (chatId: string) => {
    const response = await api.get(`/api/chat/${chatId}/messages`);
    return response.data;
  },
  sendMessage: async (chatId: string, content: string, type: 'text' | 'image' | 'file', fileUrl?: string, fileName?: string, receiverId?: string) => {
    const response = await api.post(`/api/chat/${chatId}/message`, {
      content,
      type,
      fileUrl,
      fileName,
      receiverId,
    });
    return response.data;
  },
  getAllUsers: async (search?: string) => {
    const params = search ? { search } : {};
    const response = await api.get('/api/chat/users', { params });
    return response.data;
  },
  createChatWithUser: async (userId: string) => {
    const response = await api.post('/api/chat/create', { userId });
    return response.data;
  },
  deleteChat: async (chatId: string) => {
    const response = await api.delete(`/api/chat/${chatId}`);
    return response.data;
  },
  clearChat: async (chatId: string) => {
    const response = await api.delete(`/api/chat/${chatId}/clear`);
    return response.data;
  },
  removeChatMember: async (chatId: string, memberId: string) => {
    const response = await api.delete(`/api/chat/${chatId}/member`, { data: { memberId } });
    return response.data;
  },
};

// Upload endpoint
export const uploadAPI = {
  uploadFile: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

// Friend endpoints
export const friendAPI = {
  sendFriendRequest: async (receiverId: string) => {
    const response = await api.post('/api/friend/request', { receiverId });
    return response.data;
  },
  acceptFriendRequest: async (requestId: string) => {
    const response = await api.post('/api/friend/accept', { requestId });
    return response.data;
  },
  rejectFriendRequest: async (requestId: string) => {
    const response = await api.post('/api/friend/reject', { requestId });
    return response.data;
  },
  getFriendRequests: async (type?: 'sent' | 'received') => {
    const params = type ? { type } : {};
    const response = await api.get('/api/friend/requests', { params });
    return response.data;
  },
  getFriends: async () => {
    const response = await api.get('/api/friend/list');
    return response.data;
  },
  getRequestBoxMessages: async () => {
    const response = await api.get('/api/friend/request-box');
    return response.data;
  },
  approveMessage: async (messageId: string) => {
    const response = await api.post('/api/friend/approve-message', { messageId });
    return response.data;
  },
  markMessageViewed: async (messageId: string) => {
    const response = await api.post('/api/friend/mark-viewed', { messageId });
    return response.data;
  },
  removeFriend: async (friendId: string) => {
    const response = await api.post('/api/friend/remove', { friendId });
    return response.data;
  },
};

