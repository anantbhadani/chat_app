/**
 * Converts old MinIO direct URLs to backend proxy URLs
 */
export const convertToProxyUrl = (url: string | undefined): string | undefined => {
  if (!url) return url;

  // Check if it's an old MinIO URL (localhost:9002 or contains /chat-media/)
  const minioPattern = /http:\/\/[^\/]+\/(chat-media)\/([^\/]+)/;
  const match = url.match(minioPattern);
  
  if (match) {
    const fileName = match[2];
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    return `${apiUrl}/api/upload/file/${fileName}`;
  }

  return url;
};

