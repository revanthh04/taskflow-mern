import api from './axios';

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  refresh: () => api.post('/auth/refresh'),
};

// Users
export const usersAPI = {
  getMe: () => api.get('/users/me'),
  updateMe: (data) => api.put('/users/me', data),
  changePassword: (data) => api.put('/users/me/password', data),
  listUsers: (params) => api.get('/users', { params }),
};

// Workspaces
export const workspacesAPI = {
  list: () => api.get('/workspaces'),
  create: (data) => api.post('/workspaces', data),
  get: (id) => api.get(`/workspaces/${id}`),
  update: (id, data) => api.put(`/workspaces/${id}`, data),
  delete: (id) => api.delete(`/workspaces/${id}`),
  addMember: (id, data) => api.post(`/workspaces/${id}/members`, data),
  removeMember: (id, userId) => api.delete(`/workspaces/${id}/members/${userId}`),
  listProjects: (id) => api.get(`/workspaces/${id}/projects`),
  createProject: (id, data) => api.post(`/workspaces/${id}/projects`, data),
};

// Projects
export const projectsAPI = {
  get: (id) => api.get(`/projects/${id}`),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  listTasks: (id, params) => api.get(`/projects/${id}/tasks`, { params }),
  createTask: (id, data) => api.post(`/projects/${id}/tasks`, data),
};

// Tasks
export const tasksAPI = {
  get: (id) => api.get(`/tasks/${id}`),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
  move: (id, data) => api.patch(`/tasks/${id}/move`, data),
  listComments: (id) => api.get(`/tasks/${id}/comments`),
  createComment: (id, data) => api.post(`/tasks/${id}/comments`, data),
};

// Notifications
export const notificationsAPI = {
  list: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// Analytics
export const analyticsAPI = {
  global: () => api.get('/analytics'),
  workspace: (id) => api.get(`/analytics/workspace/${id}`),
};

// Stripe
export const stripeAPI = {
  createCheckout: () => api.post('/stripe/checkout'),
  createPortal: () => api.post('/stripe/portal'),
};
