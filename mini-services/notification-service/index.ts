import { Server } from 'socket.io';

const io = new Server({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const PORT = 3010;

let adminCount = 0;

io.on('connection', (socket) => {
  console.log(`✅ Admin connected: ${socket.id}`);
  adminCount++;
  console.log(`📊 Total admins connected: ${adminCount}`);

  socket.join('admins');

  socket.on('disconnect', () => {
    console.log(`❌ Admin disconnected: ${socket.id}`);
    adminCount--;
    console.log(`📊 Total admins connected: ${adminCount}`);
  });

  socket.on('join-admin', () => {
    socket.join('admins');
    console.log(`✅ Admin joined room: ${socket.id}`);
  });
});

const httpServer = Bun.serve({
  port: PORT + 1,
  fetch(req) {
    if (req.method === 'POST' && new URL(req.url).pathname === '/notify') {
      return req.json().then((data) => {
        console.log(`📨 Received notification: ${data.title}`);
        console.log(`📊 Admins in room: ${io.sockets.adapter.rooms.get('admins')?.size || 0}`);

        io.to('admins').emit('new-notification', data);
        console.log(`✅ Notification emitted to admins`);

        return new Response(JSON.stringify({ success: true }), {
          headers: { 'Content-Type': 'application/json' },
        });
      }).catch((error) => {
        console.error('❌ Error parsing notification data:', error);
        return new Response(JSON.stringify({ success: false, error: 'Invalid JSON' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      });
    }
    return new Response('Not Found', { status: 404 });
  },
});

io.listen(PORT);
console.log(`🔔 Notification service running on WebSocket port ${PORT}`);
console.log(`📡 HTTP notification endpoint on port ${PORT + 1}`);
