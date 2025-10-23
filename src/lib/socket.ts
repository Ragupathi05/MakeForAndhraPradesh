import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function connectSocket(token: string) {
  if (!socket) {
    // Use current host but keep same port as backend (5000) if origin is different
    const host = window.location.hostname;
    const url = `${window.location.protocol}//${host}:5000`;
    socket = io(url, {
      auth: { token },
      transports: ['websocket'],
    });
  }
  return socket;
}

export function getSocket() {
  return socket;
}
