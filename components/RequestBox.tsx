'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { friendAPI } from '@/services/api';
import { chatAPI } from '@/services/api';
import { useChatStore } from '@/store/chatStore';
import Loader from './Loader';

interface RequestMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  type: string;
  fileUrl?: string;
  fileName?: string;
  isTemp?: boolean;
  createdAt: string;
}

export default function RequestBox() {
  const router = useRouter();
  const { setChats } = useChatStore();
  const [messages, setMessages] = useState<RequestMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingMessageId, setProcessingMessageId] = useState<string | null>(null);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const response = await friendAPI.getRequestBoxMessages();
      setMessages(response.messages || []);
    } catch (error) {
      console.error('Failed to load request box messages:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initializeRequestBox = async () => {
      try {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/friend/request-box?cleanup=true`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json',
          },
        });
        
        await loadMessages();
      } catch (error) {
        console.error('Failed to initialize request box:', error);
        await loadMessages();
      }
    };

    initializeRequestBox();
  }, []);

  const handleApproveMessage = async (messageId: string) => {
    try {
      setProcessingMessageId(messageId);
      const response = await friendAPI.approveMessage(messageId);
      
      await chatAPI.getChatList().then((chats) => {
        const formattedChats = chats.map((chat: any) => ({
          ...chat,
          lastMessageAt: chat.lastMessageAt ? new Date(chat.lastMessageAt) : undefined,
        }));
        setChats(formattedChats);
      });
      
      setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
      
      if (response.chatId) {
        router.push(`/chat/${response.chatId}`);
      }
      
      alert('Message approved! You are now friends and can chat normally.');
    } catch (error: any) {
      console.error('Failed to approve message:', error);
      alert(error.response?.data?.error || 'Failed to approve message');
    } finally {
      setProcessingMessageId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <Loader />
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-2 text-gray-200">Request Box</h2>
      <p className="text-sm text-gray-400 mb-4">
        Messages from users who are not your friends.
        <br />
        <span className="text-xs text-gray-500">Messages will be cleared when you refresh the page.</span>
      </p>

      {messages.length === 0 ? (
        <div className="text-center text-gray-400 py-8">
          <p>No request messages</p>
          <p className="text-xs mt-2">Messages will appear here when non-friends send you messages</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-dark-bubble/50 border-2 border-yellow-600/50 rounded-xl p-4 relative"
            >
              <div className="absolute top-3 right-3">
                <span className="bg-yellow-600 text-white text-xs px-2 py-1 rounded-full font-semibold">
                  TEMP
                </span>
              </div>
              
              <div className="flex justify-between items-start mb-2 pr-16">
                <div>
                  <p className="font-semibold text-sm text-gray-200">{msg.senderName}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              
              <div className="mt-2 mb-4">
                {msg.type === 'image' && msg.fileUrl ? (
                  <img
                    src={msg.fileUrl}
                    alt="Message attachment"
                    className="max-w-full h-auto rounded-lg"
                  />
                ) : msg.type === 'file' && msg.fileUrl ? (
                  <a
                    href={msg.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-dark-purple-medium hover:text-dark-purple-bright hover:underline"
                  >
                    {msg.fileName || 'Download file'}
                  </a>
                ) : (
                  <p className="text-gray-300">{msg.content}</p>
                )}
              </div>
              
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => handleApproveMessage(msg.id)}
                  disabled={processingMessageId === msg.id}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {processingMessageId === msg.id ? 'Processing...' : 'Approve & Add to Chat'}
                </button>
                <button
                  onClick={async () => {
                    try {
                      await friendAPI.markMessageViewed(msg.id);
                    } catch (error) {
                      console.error('Failed to mark message as viewed:', error);
                    }
                    setMessages((prev) => prev.filter((m) => m.id !== msg.id));
                  }}
                  className="px-4 py-2 bg-dark-bubble text-gray-300 rounded-lg font-medium hover:bg-dark-bubble/80 transition-colors"
                >
                  Dismiss
                </button>
              </div>
              
              <p className="text-xs text-gray-500 mt-2">
                Approve to accept friend request and move message to permanent chat
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
