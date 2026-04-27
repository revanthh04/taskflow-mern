import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { usersAPI, stripeAPI } from '../api';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', avatar: user?.avatar || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [checkingStripe, setCheckingStripe] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await usersAPI.updateMe(profileForm);
      updateUser(data.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 8) return toast.error('Min 8 characters');
    setChangingPw(true);
    try {
      await usersAPI.changePassword(pwForm);
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setChangingPw(false);
    }
  };

  const handleUpgrade = async () => {
    setCheckingStripe(true);
    try {
      const { data } = await stripeAPI.createCheckout();
      window.location.href = data.data.url;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to open checkout');
      setCheckingStripe(false);
    }
  };

  const handlePortal = async () => {
    setCheckingStripe(true);
    try {
      const { data } = await stripeAPI.createPortal();
      window.location.href = data.data.url;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to open portal');
      setCheckingStripe(false);
    }
  };

  const initials = user?.name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || 'U';
  const avatarColor = user ? `hsl(${user.name?.charCodeAt(0) * 7 % 360}, 60%, 45%)` : '#6366f1';

  return (
    <div className="page-content" style={{ maxWidth: 720 }}>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 8 }}>Settings</h1>
        <p style={{ color: 'var(--clr-text-muted)', marginBottom: 40 }}>Manage your account, security, and billing.</p>

        {/* Profile */}
        <section className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: 24 }}>Profile</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28 }}>
            <div className="avatar avatar-xl" style={{ background: avatarColor, color: '#fff', fontSize: '1.8rem' }}>{initials}</div>
            <div>
              <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>{user?.name}</div>
              <div style={{ color: 'var(--clr-text-muted)', fontSize: 'var(--text-sm)' }}>{user?.email}</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>{user?.role}</span>
                <span className={`badge ${user?.plan === 'premium' ? 'badge-brand' : 'badge-neutral'}`}>
                  {user?.plan === 'premium' ? '✦ Premium' : 'Free Plan'}
                </span>
              </div>
            </div>
          </div>
          <form onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="settings-name">Full Name</label>
              <input id="settings-name" className="form-input" value={profileForm.name} onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving} style={{ alignSelf: 'flex-start' }} id="save-profile-btn">
              {saving ? <span className="spinner" /> : 'Save Changes'}
            </button>
          </form>
        </section>

        {/* Security */}
        <section className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: 24 }}>Security</h2>
          <form onSubmit={changePassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="current-pw">Current Password</label>
              <input id="current-pw" type="password" className="form-input" value={pwForm.currentPassword} onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))} placeholder="••••••••" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="new-pw">New Password</label>
              <input id="new-pw" type="password" className="form-input" value={pwForm.newPassword} onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))} placeholder="Min. 8 characters" />
            </div>
            <button type="submit" className="btn btn-secondary btn-sm" disabled={changingPw} style={{ alignSelf: 'flex-start' }} id="change-pw-btn">
              {changingPw ? <span className="spinner" /> : 'Change Password'}
            </button>
          </form>
        </section>

        {/* Billing */}
        <section className="card" style={{ border: user?.plan === 'premium' ? '1px solid hsl(239, 84%, 60% / 0.4)' : undefined }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>Billing</h2>
            {user?.plan === 'premium' && (
              <span className="badge badge-brand">✦ Premium Active</span>
            )}
          </div>

          {user?.plan === 'premium' ? (
            <div>
              <p style={{ color: 'var(--clr-text-secondary)', marginBottom: 20 }}>
                You're on the <strong style={{ color: 'var(--clr-brand-400)' }}>Premium plan</strong>. Manage your subscription, view invoices, or cancel through the Stripe customer portal.
              </p>
              <button onClick={handlePortal} className="btn btn-secondary" disabled={checkingStripe} id="manage-billing-btn">
                {checkingStripe ? <span className="spinner" /> : '⚙ Manage Subscription'}
              </button>
            </div>
          ) : (
            <div>
              <p style={{ color: 'var(--clr-text-secondary)', marginBottom: 8 }}>
                You're on the <strong>Free plan</strong>. Upgrade to Premium for unlimited workspaces, advanced analytics, AI suggestions, and priority support.
              </p>
              <div style={{ display: 'flex', gap: 8, marginTop: 8, marginBottom: 20, flexWrap: 'wrap' }}>
                {['Unlimited Workspaces', 'Advanced Analytics', 'AI Suggestions', 'Priority Support'].map((f) => (
                  <span key={f} className="badge badge-brand" style={{ fontSize: '11px' }}>✓ {f}</span>
                ))}
              </div>
              <button onClick={handleUpgrade} className="btn btn-primary" disabled={checkingStripe} id="upgrade-btn">
                {checkingStripe ? <span className="spinner" /> : '✦ Upgrade to Premium — $12/mo'}
              </button>
            </div>
          )}
        </section>
      </motion.div>
    </div>
  );
}
