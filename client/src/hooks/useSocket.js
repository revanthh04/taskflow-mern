import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useTaskStore } from '../store/taskStore';
import { useNotificationStore } from '../store/notificationStore';
import toast from 'react-hot-toast';

let socketInstance = null;

export const useSocket = () => {
  const { accessToken, isAuthenticated } = useAuthStore();
  const { updateTask, addTask, removeTask } = useTaskStore();
  const { addNotification } = useNotificationStore();
  const socketRef = useRef(null);

  const connect = useCallback(() => {
    if (socketInstance?.connected) return socketInstance;

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => console.log('🔌 Socket connected'));
    socket.on('disconnect', () => console.log('🔌 Socket disconnected'));
    socket.on('connect_error', (err) => console.warn('Socket error:', err.message));

    // Task events
    socket.on('task:created', (task) => {
      addTask(task);
    });
    socket.on('task:updated', (task) => {
      updateTask(task);
    });
    socket.on('task:deleted', ({ id, projectId }) => {
      removeTask(id, projectId);
    });
    socket.on('task:moved', (payload) => {
      updateTask({ _id: payload.taskId, status: payload.status, position: payload.position, project: payload.projectId });
    });

    // Comment event — show a toast
    socket.on('comment:new', (comment) => {
      toast(`💬 ${comment.author?.name}: ${comment.body.slice(0, 60)}`);
    });

    // Presence
    socket.on('user:online', ({ user, workspaceId }) => {
      console.log(`${user.name} is online in workspace ${workspaceId}`);
    });
    socket.on('user:offline', ({ userId }) => {
      console.log(`User ${userId} went offline`);
    });

    // Notification
    socket.on('notification:new', (notification) => {
      addNotification(notification);
      toast(notification.title, { icon: '🔔' });
    });

    socketInstance = socket;
    socketRef.current = socket;
    return socket;
  }, [accessToken]);

  useEffect(() => {
    if (isAuthenticated && accessToken) {
      connect();
    }
    return () => {
      if (socketInstance && !isAuthenticated) {
        socketInstance.disconnect();
        socketInstance = null;
      }
    };
  }, [isAuthenticated, accessToken]);

  const joinWorkspace = (workspaceId) => socketInstance?.emit('join:workspace', workspaceId);
  const leaveWorkspace = (workspaceId) => socketInstance?.emit('leave:workspace', workspaceId);
  const joinProject = (projectId) => socketInstance?.emit('join:project', projectId);
  const leaveProject = (projectId) => socketInstance?.emit('leave:project', projectId);
  const joinTask = (taskId) => socketInstance?.emit('join:task', taskId);
  const leaveTask = (taskId) => socketInstance?.emit('leave:task', taskId);
  const startTyping = (taskId) => socketInstance?.emit('typing:start', { taskId });
  const stopTyping = (taskId) => socketInstance?.emit('typing:stop', { taskId });
  const emitTaskMove = (payload) => socketInstance?.emit('task:move', payload);

  return {
    socket: socketRef.current,
    joinWorkspace, leaveWorkspace,
    joinProject, leaveProject,
    joinTask, leaveTask,
    startTyping, stopTyping,
    emitTaskMove,
  };
};
