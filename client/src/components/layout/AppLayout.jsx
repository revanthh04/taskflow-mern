import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { useNotificationStore } from '../../store/notificationStore';
import { workspacesAPI, notificationsAPI, authAPI } from '../../api';
import NotificationPanel from '../NotificationPanel';
import toast from 'react-hot-toast';
import styles from './AppLayout.module.css';

const NAV_ITEMS = [
  { to: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { to: '/settings', icon: '⚙', label: 'Settings' },
];

export default function AppLayout() {
  const { user, logout } = useAuthStore();
  const { workspaces, setWorkspaces } = useWorkspaceStore();
  const { unreadCount, setNotifications } = useNotificationStore();
  const [notifOpen, setNotifOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    workspacesAPI.list().then((r) => setWorkspaces(r.data.data)).catch(() => {});
    notificationsAPI.list().then((r) =>
      setNotifications(r.data.data, r.data.meta.unreadCount)
    ).catch(() => {});
  }, []);

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (_) {}
    logout();
    navigate('/');
  };

  const initials = user?.name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || 'U';
  const avatarColor = user ? `hsl(${user.name.charCodeAt(0) * 7 % 360}, 60%, 45%)` : '#6366f1';

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            className={styles.sidebar}
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            {/* Logo */}
            <div className={styles.logo}>
              <span className={styles.logoIcon}>⚡</span>
              <span className={styles.logoText}>TaskFlow</span>
            </div>

            {/* Main nav */}
            <nav className={styles.nav}>
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
                  }
                >
                  <span className={styles.navIcon}>{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}

              {user?.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
                  }
                >
                  <span className={styles.navIcon}>👑</span>
                  <span>Admin</span>
                </NavLink>
              )}
            </nav>

            {/* Workspaces */}
            <div className={styles.section}>
              <div className={styles.sectionLabel}>Workspaces</div>
              {workspaces.slice(0, 8).map((ws) => (
                <NavLink
                  key={ws._id}
                  to={`/workspace/${ws._id}`}
                  className={({ isActive }) =>
                    `${styles.workspaceItem} ${isActive ? styles.navItemActive : ''}`
                  }
                >
                  <div
                    className={styles.wsAvatar}
                    style={{ background: `hsl(${ws.name.charCodeAt(0) * 11 % 360}, 60%, 35%)` }}
                  >
                    {ws.name[0].toUpperCase()}
                  </div>
                  <span className={styles.wsName}>{ws.name}</span>
                </NavLink>
              ))}
            </div>

            {/* User footer */}
            <div className={styles.userFooter}>
              <div className={styles.userInfo}>
                <div className="avatar avatar-sm" style={{ background: avatarColor, color: '#fff' }}>
                  {initials}
                </div>
                <div className={styles.userMeta}>
                  <span className={styles.userName}>{user?.name}</span>
                  <span className={styles.userPlan}>
                    {user?.plan === 'premium' ? '✦ Premium' : 'Free'}
                  </span>
                </div>
              </div>
              <button onClick={handleLogout} className="btn btn-ghost btn-icon" title="Logout">
                ⇥
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className={`${styles.main} ${!sidebarOpen ? styles.mainExpanded : ''}`}>
        {/* Top bar */}
        <header className={styles.topbar}>
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => setSidebarOpen((s) => !s)}
            id="sidebar-toggle"
            aria-label="Toggle sidebar"
          >
            ☰
          </button>
          <div style={{ flex: 1 }} />
          {/* Notifications */}
          <button
            className={`btn btn-ghost btn-icon ${styles.notifBtn}`}
            onClick={() => setNotifOpen((o) => !o)}
            id="notifications-btn"
            aria-label="Notifications"
          >
            🔔
            {unreadCount > 0 && (
              <span className={styles.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>

          {/* User avatar */}
          <NavLink to="/settings" className={styles.topAvatar}>
            <div className="avatar avatar-sm" style={{ background: avatarColor, color: '#fff' }}>
              {initials}
            </div>
          </NavLink>
        </header>

        {/* Notification panel */}
        <AnimatePresence>
          {notifOpen && (
            <NotificationPanel onClose={() => setNotifOpen(false)} />
          )}
        </AnimatePresence>

        {/* Page content */}
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
