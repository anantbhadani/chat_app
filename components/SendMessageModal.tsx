'use client';

import { useState } from 'react';
import { chatAPI } from '@/services/api';

interface SendMessageModalProps {
  user: {
    id: string;
    username: string;
    email: string;
  };
  onClose: () => void;
  onSent: () => void;
}

export default function SendMessageModal({ user, onClose, onSent }: SendMessageModalProps) {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!message.trim() || sending) return;

    setSending(true);
    try {
      // Send message using receiverId (will go to request box if not friends)
      await chatAPI.sendMessage('0', message, 'text', undefined, undefined, user.id);
      alert('Message sent! It will appear in their request box.');
      setMessage('');
      onSent();
      onClose();
    } catch (error: any) {
      console.error('Failed to send message:', error);
      alert(error.response?.data?.error || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Send Message to {user.username}</h2>
        <p className="text-sm text-gray-500 mb-4">
          This message will be sent to their request box. They need to approve it to start chatting.
        </p>
        
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
          rows={4}
        />

        <div className="flex gap-2 mt-4">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={!message.trim() || sending}
            className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
}

