import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { workspacesAPI } from '../api';
import { useSocket } from '../hooks/useSocket';
import toast from 'react-hot-toast';

export default function WorkspacePage() {
  const { id } = useParams();
  const [workspace, setWorkspace] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: '#6366f1' });
  const [inviteEmail, setInviteEmail] = useState('');
  const { joinWorkspace, leaveWorkspace } = useSocket();

  useEffect(() => {
    Promise.all([
      workspacesAPI.get(id),
      workspacesAPI.listProjects(id),
    ])
      .then(([wsRes, projRes]) => {
        setWorkspace(wsRes.data.data);
        setProjects(projRes.data.data);
      })
      .catch(() => toast.error('Failed to load workspace'))
      .finally(() => setLoading(false));

    joinWorkspace(id);
    return () => leaveWorkspace(id);
  }, [id]);

  const createProject = async (e) => {
    e.preventDefault();
    try {
      const { data } = await workspacesAPI.createProject(id, form);
      setProjects((p) => [...p, data.data]);
      toast.success('Project created!');
      setShowCreate(false);
      setForm({ name: '', description: '', color: '#6366f1' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const inviteMember = async (e) => {
    e.preventDefault();
    try {
      await workspacesAPI.addMember(id, { email: inviteEmail });
      toast.success('Member invited!');
      setShowInvite(false);
      setInviteEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) return (
    <div style={{ padding: 40, display: 'grid', gap: 16 }}>
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 80 }} />)}
    </div>
  );

  if (!workspace) return (
    <div style={{ padding: 40, textAlign: 'center', color: 'var(--clr-text-muted)' }}>
      Workspace not found.
    </div>
  );

  const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b'];

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 8 }}>
              {workspace.name}
            </h1>
            {workspace.description && (
              <p style={{ color: 'var(--clr-text-muted)' }}>{workspace.description}</p>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setShowInvite(true)} className="btn btn-secondary btn-sm" id="invite-member-btn">
              👤 Invite Member
            </button>
            <button onClick={() => setShowCreate(true)} className="btn btn-primary btn-sm" id="create-project-btn">
              + New Project
            </button>
          </div>
        </div>

        {/* Members */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 20 }}>
          <div style={{ display: 'flex' }}>
            {workspace.members?.slice(0, 5).map((m, i) => {
              const name = m.user?.name || '?';
              const bg = `hsl(${name.charCodeAt(0) * 7 % 360}, 60%, 45%)`;
              return (
                <div
                  key={m._id || i}
                  className="avatar avatar-sm"
                  title={name}
                  style={{ background: bg, color: '#fff', marginLeft: i > 0 ? -8 : 0, border: '2px solid var(--clr-bg-base)', zIndex: 5 - i }}
                >
                  {name[0]?.toUpperCase()}
                </div>
              );
            })}
          </div>
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-muted)' }}>
            {workspace.members?.length} member{workspace.members?.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Projects */}
      <h2 className="section-title" style={{ marginBottom: 24 }}>Projects</h2>

      {projects.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📁</div>
          <h3 style={{ marginBottom: 8 }}>No projects yet</h3>
          <p style={{ color: 'var(--clr-text-muted)', marginBottom: 24 }}>Create your first project to start organizing tasks.</p>
          <button onClick={() => setShowCreate(true)} className="btn btn-primary">Create Project</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {projects.map((proj, i) => (
            <motion.div key={proj._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to={`/project/${proj._id}`} style={{ textDecoration: 'none' }}>
                <div className="card card-hover" style={{ cursor: 'pointer', borderTop: `3px solid ${proj.color || '#6366f1'}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <div style={{
                      width: 12, height: 12, borderRadius: '50%',
                      background: proj.color || '#6366f1',
                      boxShadow: `0 0 8px ${proj.color || '#6366f1'}80`,
                      flexShrink: 0,
                    }} />
                    <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{proj.name}</h3>
                  </div>
                  {proj.description && (
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-muted)', marginBottom: 16, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {proj.description}
                    </p>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className={`badge ${proj.status === 'active' ? 'badge-success' : proj.status === 'completed' ? 'badge-brand' : 'badge-neutral'}`}>
                      {proj.status}
                    </span>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)' }}>
                      {proj.members?.length} member{proj.members?.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {showCreate && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'hsl(224, 20%, 3% / 0.7)', backdropFilter: 'blur(8px)', padding: 24 }}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ width: '100%', maxWidth: 480, padding: 40 }}>
            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 24 }}>New Project</h2>
            <form onSubmit={createProject} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="proj-name">Project Name</label>
                <input id="proj-name" className="form-input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Mobile App Redesign" required autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="proj-desc">Description</label>
                <textarea id="proj-desc" className="form-input" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} style={{ minHeight: 80 }} />
              </div>
              <div className="form-group">
                <label className="form-label">Color</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {colors.map((c) => (
                    <button key={c} type="button" onClick={() => setForm((f) => ({ ...f, color: c }))}
                      style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: form.color === c ? '3px solid #fff' : '3px solid transparent', cursor: 'pointer', outline: 'none', transition: 'border var(--transition-fast)' }}
                    />
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowCreate(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" id="proj-create-submit">Create →</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Invite Modal */}
      {showInvite && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'hsl(224, 20%, 3% / 0.7)', backdropFilter: 'blur(8px)', padding: 24 }}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ width: '100%', maxWidth: 440, padding: 40 }}>
            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 24 }}>Invite Member</h2>
            <form onSubmit={inviteMember} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="invite-email">Email Address</label>
                <input id="invite-email" type="email" className="form-input" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="colleague@company.com" required autoFocus />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowInvite(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" id="invite-submit">Send Invite →</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
