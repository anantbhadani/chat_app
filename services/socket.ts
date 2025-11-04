import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';
import { useChatStore, Message } from '@/store/chatStore';
import { convertToProxyUrl } from '@/utils/imageUrl';

class SocketService {
  private _socket: Socket | null = null;
  private currentChatId: string | null = null;
  
  get socket(): Socket | null {
    return this._socket;
  }

  connect() {
    const { token } = useAuthStore.getState();
    if (!token || this._socket?.connected) return;

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

    this._socket = io(API_URL, {
      auth: {
        token,
      },
      transports: ['websocket'],
    });

    this._socket.on('connect', () => {
      console.log('Socket connected');
    });

    this._socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.setupEventListeners();
  }

  private setupEventListeners() {
    if (!this._socket) return;

    // Listen for new messages
    this._socket.on('receive_message', (data: any) => {
      const message: Message = {
        id: data.id || Date.now().toString(),
        chatId: data.chatId,
        senderId: data.senderId,
        senderName: data.senderName,
        content: data.content,
        type: data.type || 'text',
        fileUrl: convertToProxyUrl(data.fileUrl || data.mediaUrl),
        fileName: data.fileName,
        createdAt: new Date(data.createdAt),
        isOwn: data.senderId === useAuthStore.getState().user?.id,
      };

      useChatStore.getState().addMessage(message);
      useChatStore.getState().updateChatLastMessage(data.chatId, data.content, new Date(data.createdAt));
    });

    // Listen for typing indicators
    this._socket.on('user_typing', (data: { userId: string; chatId: string; isTyping: boolean }) => {
      if (data.chatId === this.currentChatId) {
        useChatStore.getState().setTypingUser(data.userId, data.isTyping);
      }
    });

    // Listen for user online status
    this._socket.on('user_online', (data: { userId: string }) => {
      const { updateChatOnlineStatus } = useChatStore.getState();
      if (updateChatOnlineStatus) {
        updateChatOnlineStatus(data.userId, true);
      }
    });

    this._socket.on('user_offline', (data: { userId: string }) => {
      const { updateChatOnlineStatus } = useChatStore.getState();
      if (updateChatOnlineStatus) {
        updateChatOnlineStatus(data.userId, false);
      }
    });

    // Listen for chat deletion
    this._socket.on('chat_deleted', (data: { chatId: string }) => {
      const { removeChat, selectedChat, setSelectedChat } = useChatStore.getState();
      if (removeChat) {
        removeChat(data.chatId);
        // If deleted chat was selected, clear selection
        if (selectedChat?.id === data.chatId && setSelectedChat) {
          setSelectedChat(null);
        }
      }
    });

    // Listen for chat cleared (messages deleted but chat remains)
    this._socket.on('chat_cleared', (data: { chatId: string }) => {
      const { selectedChat, setMessages } = useChatStore.getState();
      // If the cleared chat is the currently selected chat, clear messages
      if (selectedChat && selectedChat.id === data.chatId && setMessages) {
        setMessages([]);
      }
    });

    // Listen for request messages (from non-friends)
    this._socket.on('request_message_received', (data: { message: any }) => {
      // Show notification that a new request message was received
      console.log('New request message received:', data.message);
      // You could show a toast notification here
    });

    // Listen for message approval
    this._socket.on('message_approved', (data: { chatId: string }) => {
      // Reload chats when a message is approved
      console.log('Message approved, new chat created:', data.chatId);
    });
  }

  joinChat(chatId: string) {
    if (this._socket && chatId) {
      this._socket.emit('join_chat', { chatId });
      this.currentChatId = chatId;
    }
  }

  leaveChat(chatId: string) {
    if (this._socket && chatId) {
      this._socket.emit('leave_chat', { chatId });
      if (this.currentChatId === chatId) {
        this.currentChatId = null;
      }
    }
  }

  sendMessage(chatId: string, content: string, type: 'text' | 'image' | 'file' = 'text', fileUrl?: string, fileName?: string) {
    if (this._socket) {
      this._socket.emit('send_message', {
        chatId,
        content,
        type,
        fileUrl,
        fileName,
      });
    }
  }

  sendTyping(chatId: string, isTyping: boolean) {
    if (this._socket && chatId) {
      this._socket.emit('typing', { chatId, isTyping });
    }
  }

  disconnect() {
    if (this._socket) {
      this._socket.disconnect();
      this._socket = null;
      this.currentChatId = null;
    }
  }
}

export const socketService = new SocketService();

