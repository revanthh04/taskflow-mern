import { create } from 'zustand';

export const useWorkspaceStore = create((set, get) => ({
  workspaces: [],
  currentWorkspace: null,
  currentProject: null,
  loading: false,

  setWorkspaces: (workspaces) => set({ workspaces }),
  setCurrentWorkspace: (workspace) => set({ currentWorkspace: workspace }),
  setCurrentProject: (project) => set({ currentProject: project }),
  setLoading: (loading) => set({ loading }),

  addWorkspace: (workspace) =>
    set((s) => ({ workspaces: [workspace, ...s.workspaces] })),

  updateWorkspace: (id, updates) =>
    set((s) => ({
      workspaces: s.workspaces.map((w) => (w._id === id ? { ...w, ...updates } : w)),
      currentWorkspace:
        s.currentWorkspace?._id === id ? { ...s.currentWorkspace, ...updates } : s.currentWorkspace,
    })),

  removeWorkspace: (id) =>
    set((s) => ({ workspaces: s.workspaces.filter((w) => w._id !== id) })),
}));
