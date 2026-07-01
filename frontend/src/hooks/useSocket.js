import { useEffect } from 'react';
import socket from '../services/socket';

export default function useSocket(event, handler) {
  useEffect(() => {
    if (!event || !handler) return;
    socket.on(event, handler);
    return () => socket.off(event, handler);
  }, [event, handler]);
}
