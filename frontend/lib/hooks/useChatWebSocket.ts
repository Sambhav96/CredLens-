import { useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';

export const useChatWebSocket = (sessionId: string | undefined) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    const token = Cookies.get('access_token');
    const wsUrl = `ws://localhost:8000/api/v1/chat/ws/${sessionId}?token=${token}`;

    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => setIsConnected(true);
    
    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'message') {
        setMessages((prev) => [...prev, data.message]);
      }
    };

    ws.current.onclose = () => setIsConnected(false);

    return () => {
      ws.current?.close();
    };
  }, [sessionId]);

  const sendMessage = (content: string) => {
    if (ws.current && isConnected) {
      // Append user message immediately
      setMessages((prev) => [...prev, { role: 'user', content, created_at: new Date().toISOString() }]);
      ws.current.send(content);
    }
  };

  return { messages, isConnected, sendMessage };
};
