const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

// Online users map: userId -> Set of socketIds
const onlineUsers = new Map();

const registerSocketHandlers = (io) => {
  // Authenticate socket on handshake
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!token) return next(new Error('No token'));

      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(decoded.sub).select('name email avatar role').lean();
      if (!user) return next(new Error('User not found'));

      socket.user = { ...user, id: user._id.toString() };
      next();
    } catch (err) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    const { id: userId, name } = socket.user;
    logger.info(`Socket connected: ${name} (${socket.id})`);

    // Track online status
    if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
    onlineUsers.get(userId).add(socket.id);

    // ── Room management ──────────────────────────────────
    socket.on('join:workspace', (workspaceId) => {
      socket.join(`workspace:${workspaceId}`);
      socket.to(`workspace:${workspaceId}`).emit('user:online', {
        user: socket.user,
        workspaceId,
      });
    });

    socket.on('leave:workspace', (workspaceId) => {
      socket.leave(`workspace:${workspaceId}`);
    });

    socket.on('join:project', (projectId) => {
      socket.join(`project:${projectId}`);
    });

    socket.on('leave:project', (projectId) => {
      socket.leave(`project:${projectId}`);
    });

    socket.on('join:task', (taskId) => {
      socket.join(`task:${taskId}`);
    });

    socket.on('leave:task', (taskId) => {
      socket.leave(`task:${taskId}`);
    });

    // ── Typing indicators ─────────────────────────────────
    socket.on('typing:start', ({ taskId }) => {
      socket.to(`task:${taskId}`).emit('user:typing', { user: socket.user, taskId });
    });

    socket.on('typing:stop', ({ taskId }) => {
      socket.to(`task:${taskId}`).emit('user:stopped-typing', { user: socket.user, taskId });
    });

    // ── Task events (direct emit from client for optimistic UI) ──
    socket.on('task:move', (payload) => {
      // Relay to others in the project room
      socket.to(`project:${payload.projectId}`).emit('task:moved', payload);
    });

    // ── Disconnect ────────────────────────────────────────
    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${name} (${socket.id})`);
      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(userId);
          // Broadcast offline to all joined rooms
          socket.broadcast.emit('user:offline', { userId });
        }
      }
    });
  });

  return { onlineUsers };
};

module.exports = { registerSocketHandlers, onlineUsers };
