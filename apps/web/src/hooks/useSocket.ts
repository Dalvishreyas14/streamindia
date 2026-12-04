import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(window.location.origin, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;
    return () => { socket.disconnect(); };
  }, []);

  const joinStream = useCallback((streamId: string) => { socketRef.current?.emit('join_stream', streamId); }, []);
  const leaveStream = useCallback((streamId: string) => { socketRef.current?.emit('leave_stream', streamId); }, []);
  const sendMessage = useCallback((streamId: string, message: any) => { socketRef.current?.emit('chat_message', { streamId, message }); }, []);
  const sendGift = useCallback((streamId: string, gift: any) => { socketRef.current?.emit('send_gift', { streamId, gift }); }, []);
  const sendLike = useCallback((streamId: string) => { socketRef.current?.emit('send_like', { streamId }); }, []);

  return { socket: socketRef.current, joinStream, leaveStream, sendMessage, sendGift, sendLike };
}

export function useSocketEvent(event: string, handler: (...args: any[]) => void, socket: Socket | null) {
  useEffect(() => {
    if (!socket) return;
    socket.on(event, handler);
    return () => { socket.off(event, handler); };
  }, [socket, event, handler]);
}
