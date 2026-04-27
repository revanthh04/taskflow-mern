import { create } from 'zustand';

const COLUMNS = ['todo', 'in_progress', 'review', 'done'];

export const useTaskStore = create((set, get) => ({
  tasks: {},   // { [projectId]: Task[] }
  loading: false,

  setTasks: (projectId, tasks) =>
    set((s) => ({ tasks: { ...s.tasks, [projectId]: tasks } })),

  addTask: (task) =>
    set((s) => ({
      tasks: {
        ...s.tasks,
        [task.project]: [task, ...(s.tasks[task.project] || [])],
      },
    })),

  updateTask: (task) =>
    set((s) => ({
      tasks: {
        ...s.tasks,
        [task.project]: (s.tasks[task.project] || []).map((t) =>
          t._id === task._id ? { ...t, ...task } : t
        ),
      },
    })),

  removeTask: (taskId, projectId) =>
    set((s) => ({
      tasks: {
        ...s.tasks,
        [projectId]: (s.tasks[projectId] || []).filter((t) => t._id !== taskId),
      },
    })),

  getTasksByStatus: (projectId) => {
    const all = get().tasks[projectId] || [];
    return COLUMNS.reduce((acc, col) => {
      acc[col] = all
        .filter((t) => t.status === col && !t.isArchived)
        .sort((a, b) => a.position - b.position);
      return acc;
    }, {});
  },

  COLUMNS,
}));
