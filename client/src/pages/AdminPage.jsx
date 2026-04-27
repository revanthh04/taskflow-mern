import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { analyticsAPI } from '../api';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  todo:        '#94a3b8',
  in_progress: '#06b6d4',
  review:      '#f59e0b',
  done:        '#10b981',
};
const PRIORITY_COLORS = {
  low:    '#10b981',
  medium: '#f59e0b',
  high:   '#f97316',
  urgent: '#ef4444',
};

const StatCard = ({ label, value, sub, icon }) => (
  <div className="card" style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
    <div style={{ fontSize: '2rem', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--clr-bg-raised)', borderRadius: 'var(--radius-md)' }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800 }}>{value}</div>
      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{label}</div>
      {sub && <div style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-brand-400)', marginTop: 2 }}>{sub}</div>}
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--clr-bg-card)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: 'var(--text-sm)' }}>
      <p style={{ fontWeight: 700, marginBottom: 4, color: 'var(--clr-text-primary)' }}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

export default function AdminPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.global()
      .then((r) => setData(r.data.data))
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ padding: 40, display: 'grid', gap: 16 }}>
      {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 64 }} />)}
    </div>
  );

  const statusData = data?.tasksByStatus?.map((s) => ({
    name: s._id.replace('_', ' '),
    value: s.count,
    color: STATUS_COLORS[s._id] || '#6366f1',
  })) || [];

  const priorityData = data?.tasksByPriority?.map((p) => ({
    name: p._id,
    value: p.count,
    fill: PRIORITY_COLORS[p._id] || '#6366f1',
  })) || [];

  const trendData = data?.tasksPerDay?.map((d) => ({
    date: d._id.slice(5), // MM-DD
    tasks: d.count,
  })) || [];

  return (
    <div className="page-content">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 8 }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--clr-text-muted)', marginBottom: 40 }}>Platform-wide analytics and metrics.</p>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 40 }}>
          <StatCard label="Total Users" value={data?.totalUsers || 0} sub={`${data?.premiumUsers || 0} premium`} icon="👥" />
          <StatCard label="Workspaces" value={data?.totalWorkspaces || 0} icon="🗂" />
          <StatCard label="Projects" value={data?.totalProjects || 0} icon="📁" />
          <StatCard label="Tasks" value={data?.totalTasks || 0} icon="✅" />
        </div>

        {/* Charts row 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
          {/* Task trend */}
          <div className="card">
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 20 }}>Tasks Created (Last 30 Days)</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--clr-border)" />
                <XAxis dataKey="date" tick={{ fill: 'var(--clr-text-muted)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--clr-text-muted)', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="tasks" stroke="hsl(239, 84%, 60%)" strokeWidth={2} dot={{ fill: 'hsl(239, 84%, 60%)', r: 3 }} name="Tasks" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Tasks by status */}
          <div className="card">
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 20 }}>Tasks by Status</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span style={{ color: 'var(--clr-text-secondary)', fontSize: 12 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tasks by priority */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 20 }}>Tasks by Priority</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--clr-border)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--clr-text-muted)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--clr-text-muted)', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Tasks" radius={[4, 4, 0, 0]}>
                {priorityData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent activity */}
        {data?.recentActivity?.length > 0 && (
          <div className="card">
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 20 }}>Recent Activity</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {data.recentActivity.map((log, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--clr-border-subtle)' }}>
                  <div className="avatar avatar-sm" style={{ background: `hsl(${log.actor?.name?.charCodeAt(0) * 7 % 360}, 60%, 45%)`, color: '#fff', flexShrink: 0 }}>
                    {log.actor?.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{log.actor?.name}</span>
                    <span style={{ color: 'var(--clr-text-muted)', fontSize: 'var(--text-sm)' }}> · {log.action}</span>
                  </div>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)' }}>
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
