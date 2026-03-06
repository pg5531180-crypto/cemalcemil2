import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

let io: SocketIOServer | null = null;

export const initializeSocket = (httpServer: HTTPServer) => {
  if (!io) {
    io = new SocketIOServer(httpServer, {
      path: '/socket.io/',
      cors: {
        origin: process.env.NODE_ENV === 'production'
          ? process.env.NEXT_PUBLIC_BASE_URL
          : ['http://localhost:3000', 'http://127.0.0.1:3000'],
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);

      socket.on('join-admin', () => {
        socket.join('admin');
        console.log('Admin joined:', socket.id);
      });

      socket.on('leave-admin', () => {
        socket.leave('admin');
        console.log('Admin left:', socket.id);
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });

    console.log('Socket.io server initialized');
  }
  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

export const broadcastToAdmins = (event: string, data: any) => {
  if (!io) {
    console.warn('Socket.io not initialized, cannot broadcast');
    return;
  }
  io.to('admin').emit(event, data);
};
