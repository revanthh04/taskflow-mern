import { motion } from 'framer-motion';
import { useNotificationStore } from '../store/notificationStore';
import { notificationsAPI } from '../api';
import { formatDistanceToNow } from 'date-fns';

const TYPE_ICON = {
  task_assigned: '📋',
  task_updated: '✏️',
  task_comment: '💬',
  task_due: '⏰',
  workspace_invite: '👥',
  subscription_updated: '✦',
  mention: '@',
};

export default function NotificationPanel({ onClose }) {
  const { notifications, unreadCount, markRead, markAllRead, remove } = useNotificationStore();

  const handleMarkRead = async (id) => {
    markRead(id);
    await notificationsAPI.markRead(id).catch(() => {});
  };

  const handleMarkAll = async () => {
    markAllRead();
    await notificationsAPI.markAllRead().catch(() => {});
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 40,
          background: 'hsl(224, 20%, 3% / 0.4)',
          backdropFilter: 'blur(4px)',
        }}
      />
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        style={{
          position: 'fixed',
          top: 60, right: 16,
          width: 380,
          maxHeight: 'calc(100vh - 80px)',
          zIndex: 50,
          background: 'var(--clr-bg-card)',
          border: '1px solid var(--clr-border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid var(--clr-border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>Notifications</h3>
            {unreadCount > 0 && (
              <span className="badge badge-danger">{unreadCount}</span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {unreadCount > 0 && (
              <button onClick={handleMarkAll} className="btn btn-ghost btn-sm">
                Mark all read
              </button>
            )}
            <button onClick={onClose} className="btn btn-ghost btn-icon btn-sm">✕</button>
          </div>
        </div>

        {/* List */}
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {notifications.length === 0 ? (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', padding: '48px 24px', gap: 12,
              color: 'var(--clr-text-muted)',
            }}>
              <span style={{ fontSize: '2.5rem' }}>🔔</span>
              <p>All caught up!</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => !n.read && handleMarkRead(n._id)}
                style={{
                  display: 'flex', gap: 12,
                  padding: '14px 20px',
                  borderBottom: '1px solid var(--clr-border-subtle)',
                  cursor: n.read ? 'default' : 'pointer',
                  background: n.read ? 'transparent' : 'hsl(239, 84%, 60% / 0.05)',
                  transition: 'background var(--transition-fast)',
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: 'var(--clr-bg-raised)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.1rem',
                }}>
                  {TYPE_ICON[n.type] || '🔔'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--clr-text-primary)' }}>
                      {n.title}
                    </span>
                    {!n.read && (
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--clr-brand-500)', flexShrink: 0 }} />
                    )}
                  </div>
                  {n.body && (
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-secondary)', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {n.body}
                    </p>
                  )}
                  <span style={{ fontSize: '11px', color: 'var(--clr-text-muted)' }}>
                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </>
  );
}
