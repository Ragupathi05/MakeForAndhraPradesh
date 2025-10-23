const { Server } = require('socket.io');

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    // Join room by user id or department
    socket.on('join', (room) => {
      socket.join(room);
    });
  });
}

function sendNotification(room, data) {
  if (io) {
    io.to(room).emit('notification', data);
  }
}

module.exports = { initSocket, sendNotification };
