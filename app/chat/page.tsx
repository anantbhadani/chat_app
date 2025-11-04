'use client';

import ChatSidebar from '@/components/ChatSidebar';
import ChatWindow from '@/components/ChatWindow';
import { useChatStore } from '@/store/chatStore';

export default function ChatPage() {
  const { selectedChat } = useChatStore();

  return (
    <div className="flex h-screen w-full p-4">
      <div className="flex h-full w-full max-w-screen-2xl mx-auto bg-gradient-to-br from-[#F5F7FA] to-[#E0E5EC] dark:from-[#1A122E] dark:to-[#0D0D14] rounded-xl overflow-hidden shadow-2xl">
        {/* Sidebar: Always visible on medium+, hidden on small when chat selected */}
        <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} h-full`}>
          <ChatSidebar />
        </div>
        {/* Chat Window: Hidden on small when no chat, visible on medium+ or when chat selected */}
        <div className={`${selectedChat ? 'flex' : 'hidden md:flex'} flex-1 h-full overflow-hidden min-w-0`}>
          <ChatWindow />
        </div>
      </div>
    </div>
  );
}
