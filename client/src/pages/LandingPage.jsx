import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const FEATURES = [
  { icon: '⚡', title: 'Real-Time Sync', desc: 'WebSocket-powered live collaboration. See updates instantly across all devices.' },
  { icon: '🗂', title: 'Kanban Boards', desc: 'Drag-and-drop task management with To Do, In Progress, Review & Done columns.' },
  { icon: '🔐', title: 'Role-Based Access', desc: 'Admin, Manager, and Member roles with fine-grained permission control.' },
  { icon: '📊', title: 'Analytics Dashboard', desc: 'Visual insights into team productivity, task distribution, and project health.' },
  { icon: '🔔', title: 'Smart Notifications', desc: 'Real-time alerts for assignments, comments, and deadline reminders.' },
  { icon: '✦', title: 'Premium Plans', desc: 'Unlock advanced features with Stripe-powered subscription management.' },
];

const STATS = [
  { value: '1,000+', label: 'Active Users' },
  { value: '60%', label: 'Faster Load Times' },
  { value: '99.9%', label: 'Uptime SLA' },
  { value: '<50ms', label: 'Avg. Sync Latency' },
];

const TECH = ['React.js', 'Node.js', 'Express', 'MongoDB', 'Socket.io', 'Redis', 'Docker', 'AWS'];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }),
};

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--clr-bg-base)', overflowX: 'hidden' }}>
      {/* Nav */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 40px', height: 64,
        background: 'hsl(224, 18%, 8% / 0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--clr-border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.25rem', fontWeight: 800 }}>
          <span>⚡</span>
          <span className="gradient-text">TaskFlow</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        textAlign: 'center', padding: '100px 24px 80px',
        background: 'radial-gradient(ellipse 80% 60% at 50% -10%, hsl(239, 84%, 30% / 0.3), transparent)',
      }}>
        <motion.div initial="hidden" animate="visible" variants={fadeUp}>
          <span className="badge badge-brand" style={{ marginBottom: 24 }}>
            ✦ Now with AI-powered task suggestions
          </span>
        </motion.div>
        <motion.h1
          initial="hidden" animate="visible" custom={1} variants={fadeUp}
          style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 800, lineHeight: 1.1, marginBottom: 24, maxWidth: 800, margin: '0 auto 24px' }}
        >
          Collaborate on tasks{' '}
          <span className="gradient-text">in real time</span>
        </motion.h1>
        <motion.p
          initial="hidden" animate="visible" custom={2} variants={fadeUp}
          style={{ fontSize: 'var(--text-xl)', color: 'var(--clr-text-secondary)', maxWidth: 600, margin: '0 auto 40px', lineHeight: 1.7 }}
        >
          TaskFlow is the collaborative task management platform built for high-performance teams.
          WebSocket sync, Kanban boards, and role-based access — all in one place.
        </motion.p>
        <motion.div
          initial="hidden" animate="visible" custom={3} variants={fadeUp}
          style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <Link to="/register" className="btn btn-primary btn-lg" id="hero-cta">
            Start for Free →
          </Link>
          <Link to="/login" className="btn btn-secondary btn-lg">
            View Demo
          </Link>
        </motion.div>
      </section>

      {/* Stats */}
      <section style={{ padding: '40px 24px', borderTop: '1px solid var(--clr-border)', borderBottom: '1px solid var(--clr-border)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 24, textAlign: 'center' }}>
          {STATS.map((s, i) => (
            <motion.div key={s.label} initial="hidden" whileInView="visible" custom={i} variants={fadeUp} viewport={{ once: true }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--clr-brand-400)' }}>{s.value}</div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-muted)', marginTop: 4 }}>{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 24px', maxWidth: 1200, margin: '0 auto' }}>
        <motion.div initial="hidden" whileInView="visible" variants={fadeUp} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{ fontSize: 'var(--text-4xl)', fontWeight: 800, marginBottom: 16 }}>
            Everything your team needs
          </h2>
          <p style={{ color: 'var(--clr-text-secondary)', fontSize: 'var(--text-lg)' }}>
            Purpose-built for real-time collaboration at scale
          </p>
        </motion.div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial="hidden" whileInView="visible" custom={i} variants={fadeUp} viewport={{ once: true }}
              className="card card-hover"
              style={{ cursor: 'default' }}
            >
              <div style={{ fontSize: '2rem', marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 'var(--text-sm)', lineHeight: 1.7 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section style={{ padding: '60px 24px', textAlign: 'center', background: 'var(--clr-bg-card)', borderTop: '1px solid var(--clr-border)' }}>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-muted)', marginBottom: 24, letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>
          Built with
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
          {TECH.map((t) => (
            <span key={t} className="badge badge-neutral" style={{ padding: '6px 14px', fontSize: 13 }}>{t}</span>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section style={{ padding: '80px 24px', maxWidth: 900, margin: '0 auto' }}>
        <motion.h2
          initial="hidden" whileInView="visible" variants={fadeUp} viewport={{ once: true }}
          style={{ fontSize: 'var(--text-4xl)', fontWeight: 800, textAlign: 'center', marginBottom: 48 }}
        >
          Simple pricing
        </motion.h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
          {[
            { plan: 'Free', price: '$0', features: ['3 Workspaces', '5 Members', 'Basic Kanban', 'Real-time sync'], cta: 'Get Started', style: 'btn-secondary' },
            { plan: 'Premium', price: '$12/mo', features: ['Unlimited Workspaces', 'Unlimited Members', 'Advanced Analytics', 'Priority Support', 'AI Suggestions', 'Audit Logs'], cta: 'Upgrade Now', style: 'btn-primary', highlight: true },
          ].map((p) => (
            <motion.div
              key={p.plan}
              initial="hidden" whileInView="visible" variants={fadeUp} viewport={{ once: true }}
              className="card"
              style={{
                textAlign: 'center',
                border: p.highlight ? '1px solid hsl(239, 84%, 60% / 0.5)' : undefined,
                boxShadow: p.highlight ? 'var(--shadow-glow)' : undefined,
                position: 'relative',
              }}
            >
              {p.highlight && (
                <span className="badge badge-brand" style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)' }}>
                  Most Popular
                </span>
              )}
              <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: 8 }}>{p.plan}</div>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--clr-text-primary)', marginBottom: 24 }}>{p.price}</div>
              <ul style={{ listStyle: 'none', marginBottom: 32, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {p.features.map((f) => (
                  <li key={f} style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-secondary)', display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                    <span style={{ color: 'var(--clr-success)' }}>✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link to="/register" className={`btn ${p.style} w-full`} style={{ justifyContent: 'center' }}>
                {p.cta}
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '32px 40px',
        borderTop: '1px solid var(--clr-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
        color: 'var(--clr-text-muted)', fontSize: 'var(--text-sm)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800 }}>
          <span>⚡</span> <span className="gradient-text">TaskFlow</span>
        </div>
        <span>© 2026 TaskFlow. Real-Time Collaborative Task Management Platform.</span>
        <div style={{ display: 'flex', gap: 16 }}>
          <Link to="/login" style={{ color: 'var(--clr-text-muted)' }}>Login</Link>
          <Link to="/register" style={{ color: 'var(--clr-text-muted)' }}>Register</Link>
        </div>
      </footer>
    </div>
  );
}
