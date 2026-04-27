import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { useWorkspaceStore } from '../store/workspaceStore';
import { workspacesAPI } from '../api';
import toast from 'react-hot-toast';

const StatCard = ({ label, value, icon, color }) => (
  <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
    <div style={{
      width: 48, height: 48, borderRadius: 'var(--radius-md)', flexShrink: 0,
      background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '1.4rem',
    }}>{icon}</div>
    <div>
      <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'var(--clr-text-primary)' }}>{value}</div>
      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{label}</div>
    </div>
  </div>
);

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { workspaces, setWorkspaces, addWorkspace } = useWorkspaceStore();
  const [showCreate, setShowCreate] = useState(false);
  const [newWs, setNewWs] = useState({ name: '', description: '' });
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    workspacesAPI.list()
      .then((r) => setWorkspaces(r.data.data))
      .catch(() => toast.error('Failed to load workspaces'))
      .finally(() => setLoading(false));
  }, []);

  const createWorkspace = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await workspacesAPI.create(newWs);
      addWorkspace(data.data);
      toast.success('Workspace created!');
      setShowCreate(false);
      setNewWs({ name: '', description: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setCreating(false);
    }
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="page-content">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 6 }}>
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--clr-text-muted)' }}>Here's what's happening across your workspaces today.</p>
      </motion.div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 40 }}>
        <StatCard label="Workspaces" value={workspaces.length} icon="🗂" color="hsl(239, 84%, 60%)" />
        <StatCard label="Plan" value={user?.plan === 'premium' ? '✦ Premium' : 'Free'} icon="⚡" color="hsl(38, 92%, 50%)" />
        <StatCard label="Role" value={user?.role} icon="🔑" color="hsl(142, 71%, 45%)" />
        <StatCard label="Sync Status" value="Live" icon="🔌" color="hsl(142, 71%, 45%)" />
      </div>

      {/* Workspaces */}
      <div className="section-header">
        <h2 className="section-title">Workspaces</h2>
        <button id="create-workspace-btn" onClick={() => setShowCreate(true)} className="btn btn-primary btn-sm">
          + New Workspace
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 140, borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : workspaces.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>🗂</div>
          <h3 style={{ marginBottom: 8 }}>No workspaces yet</h3>
          <p style={{ color: 'var(--clr-text-muted)', marginBottom: 24 }}>Create your first workspace to start collaborating.</p>
          <button onClick={() => setShowCreate(true)} className="btn btn-primary">Create Workspace</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {workspaces.map((ws, i) => (
            <motion.div
              key={ws._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <Link to={`/workspace/${ws._id}`} style={{ textDecoration: 'none' }}>
                <div className="card card-hover" style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 'var(--radius-md)', flexShrink: 0,
                      background: `hsl(${ws.name.charCodeAt(0) * 11 % 360}, 60%, 35%)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.2rem', fontWeight: 800, color: '#fff',
                    }}>
                      {ws.name[0].toUpperCase()}
                    </div>
                    <div>
                      <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 2 }}>{ws.name}</h3>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)' }}>
                        {ws.members?.length || 0} member{ws.members?.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  {ws.description && (
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-muted)', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {ws.description}
                    </p>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create workspace modal */}
      {showCreate && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'hsl(224, 20%, 3% / 0.7)', backdropFilter: 'blur(8px)', padding: 24,
        }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card"
            style={{ width: '100%', maxWidth: 480, padding: 40 }}
          >
            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 24 }}>
              Create Workspace
            </h2>
            <form onSubmit={createWorkspace} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="ws-name">Workspace Name</label>
                <input id="ws-name" className="form-input" placeholder="e.g. Engineering Team" value={newWs.name} onChange={(e) => setNewWs((w) => ({ ...w, name: e.target.value }))} required autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ws-desc">Description (optional)</label>
                <textarea id="ws-desc" className="form-input" placeholder="What is this workspace for?" value={newWs.description} onChange={(e) => setNewWs((w) => ({ ...w, description: e.target.value }))} style={{ minHeight: 80 }} />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowCreate(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={creating} id="ws-create-submit">
                  {creating ? <span className="spinner" /> : 'Create →'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
