'use client';

import { formatMessageDate } from '@/utils/formatDate';
import { convertToProxyUrl } from '@/utils/imageUrl';
import { useAuthStore } from '@/store/authStore';

interface MessageBubbleProps {
  message: {
    id: string;
    senderName: string;
    content: string;
    type: 'text' | 'image' | 'file';
    fileUrl?: string;
    fileName?: string;
    createdAt: Date;
    isOwn?: boolean;
  };
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const { isOwn, content, type, fileUrl, fileName, createdAt, senderName } = message;
  const { token } = useAuthStore();
  
  const imageUrl = convertToProxyUrl(fileUrl);
  const isAI = senderName?.toLowerCase().includes('ai') || senderName?.toLowerCase().includes('assistant');
  const formattedTime = formatMessageDate(createdAt);

  const { user } = useAuthStore();

  if (isOwn) {
    return (
      <div className="flex items-end gap-3 justify-end w-full">
        <div className="relative group flex justify-end">
          <div className="p-4 rounded-lg rounded-br-none bg-primary text-white shadow-lg max-w-lg">
            {type === 'text' && <p>{content}</p>}
            {type === 'image' && imageUrl && (
              <div className="relative w-full max-w-md">
                <img
                  src={token && imageUrl.includes('/api/upload/file/') ? `${imageUrl}?token=${encodeURIComponent(token)}` : imageUrl}
                  alt="Shared image"
                  className="rounded-lg max-w-full h-auto cursor-pointer"
                  style={{ maxHeight: '400px' }}
                  onClick={() => {
                    if (imageUrl) {
                      window.open(imageUrl.includes('token=') ? imageUrl : `${imageUrl}?token=${encodeURIComponent(token || '')}`, '_blank');
                    }
                  }}
                />
                {content && <p className="mt-2">{content}</p>}
              </div>
            )}
            {type === 'file' && fileUrl && (
              <div>
                <a
                  href={convertToProxyUrl(fileUrl) || fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-lg">description</span>
                  {fileName || 'Download file'}
                </a>
                {content && <p className="mt-2">{content}</p>}
              </div>
            )}
          </div>
          <span className="text-xs text-gray-500 absolute -bottom-5 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
            {formattedTime}
          </span>
        </div>
        <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full h-8 w-8 flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-xs">
          {user?.username?.charAt(0).toUpperCase() || 'U'}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-end gap-3 w-full max-w-lg">
      {isAI ? (
        <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full h-8 w-8 flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-accent-cyan to-accent-violet">
          <span className="material-symbols-outlined text-white text-lg">smart_toy</span>
        </div>
      ) : (
        <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full h-8 w-8 flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-xs">
          {senderName?.charAt(0).toUpperCase() || 'U'}
        </div>
      )}
      <div className="relative group">
        <div
          className={`p-4 rounded-lg rounded-bl-none shadow-md ${
            isAI
              ? 'bg-gray-200 ai-glow'
              : 'bg-gray-200'
          }`}
        >
          {type === 'text' && <p className="text-gray-900">{content}</p>}
          {type === 'image' && imageUrl && (
            <div className="relative w-full max-w-md">
              <img
                src={token && imageUrl.includes('/api/upload/file/') ? `${imageUrl}?token=${encodeURIComponent(token)}` : imageUrl}
                alt="Shared image"
                className="rounded-lg max-w-full h-auto cursor-pointer"
                style={{ maxHeight: '400px' }}
                onClick={() => {
                  if (imageUrl) {
                    window.open(imageUrl.includes('token=') ? imageUrl : `${imageUrl}?token=${encodeURIComponent(token || '')}`, '_blank');
                  }
                }}
              />
              {content && <p className="mt-2 text-gray-900">{content}</p>}
            </div>
          )}
          {type === 'file' && fileUrl && (
            <div>
              <a
                href={convertToProxyUrl(fileUrl) || fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline flex items-center gap-2 text-gray-900"
              >
                <span className="material-symbols-outlined text-lg">description</span>
                {fileName || 'Download file'}
              </a>
              {content && <p className="mt-2 text-gray-900">{content}</p>}
            </div>
          )}
        </div>
        <span className="text-xs text-gray-500 absolute -bottom-5 left-0 opacity-0 group-hover:opacity-100 transition-opacity">
          {formattedTime}
        </span>
      </div>
    </div>
  );
}
