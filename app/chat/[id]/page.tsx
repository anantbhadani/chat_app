'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import ChatWindow from '@/components/ChatWindow';
import { useChatStore } from '@/store/chatStore';
import { socketService } from '@/services/socket';
import { chatAPI } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { convertToProxyUrl } from '@/utils/imageUrl';

export default function ChatDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const router = useRouter();
  const { setSelectedChat, setMessages, chats, isLoadingMessages, setLoadingMessages, setChats } = useChatStore();
  const { user } = useAuthStore();

  useEffect(() => {
    const loadChat = async () => {
      // Find chat in the list
      const chat = chats.find((c) => c.id === id);
      if (chat) {
        setSelectedChat(chat);
      }

      // Join socket room
      socketService.joinChat(id);

      // Load messages
      setLoadingMessages(true);
      try {
        const response = await chatAPI.getMessages(id);
        const formattedMessages = response.map((msg: any) => ({
          ...msg,
          createdAt: new Date(msg.createdAt),
          isOwn: msg.senderId === user?.id,
          fileUrl: convertToProxyUrl(msg.fileUrl || msg.mediaUrl),
        }));
        setMessages(formattedMessages);
      } catch (error: any) {
        console.error('Failed to load messages:', error);
        
        // If 403, try reloading chat list first (which will fix memberships), then retry
        if (error.response?.status === 403) {
          console.log('403 error detected - reloading chat list to fix memberships...');
          try {
            // Reload chat list which will auto-fix missing memberships
            const reloadedChats = await chatAPI.getChatList();
            setChats(reloadedChats.map((chat: any) => ({
              ...chat,
              lastMessageAt: chat.lastMessageAt ? new Date(chat.lastMessageAt) : undefined,
            })));
            
            // Wait a bit then retry
            setTimeout(async () => {
              try {
                const retryResponse = await chatAPI.getMessages(id);
                const formattedMessages = retryResponse.map((msg: any) => ({
                  ...msg,
                  createdAt: new Date(msg.createdAt),
                  isOwn: msg.senderId === user?.id,
                  fileUrl: convertToProxyUrl(msg.fileUrl || msg.mediaUrl),
                }));
                setMessages(formattedMessages);
              } catch (retryError) {
                console.error('Retry failed:', retryError);
                // If still failing, redirect to chat list
                router.push('/chat');
              }
            }, 500);
          } catch (reloadError) {
            console.error('Failed to reload chat list:', reloadError);
            router.push('/chat');
          }
        }
      } finally {
        setLoadingMessages(false);
      }
    };

    if (id) {
      loadChat();
    }

    // Cleanup: leave socket room when component unmounts
    return () => {
      socketService.leaveChat(id);
    };
  }, [id, chats, user, setSelectedChat, setMessages, setLoadingMessages, setChats, router]);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar: Hidden on small screens when viewing messages, visible on medium+ */}
      <div className="hidden md:block h-full overflow-hidden">
        <Sidebar />
      </div>
      {/* Chat Window: Full width on small screens, flex-1 on medium+ */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        <ChatWindow />
      </div>
    </div>
  );
}

