import { useState } from 'react';
import { Save } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';

export default function Profile() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwordForm, setPasswordForm] = useState({ current: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/users/${user.id}`, { name: form.name, email: form.email });
      addToast('Profile updated! Changes will reflect on next login.', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page animate-fade-in">
      <div className="page-header">
        <h1>My Profile</h1>
      </div>

      {/* Avatar section */}
      <div className="profile-avatar-section" style={{ marginBottom: 'var(--space-xl)' }}>
        <Avatar name={user?.name} avatar={user?.avatar} size="lg" />
        <h2 style={{ marginTop: 'var(--space-md)', fontSize: '1.3rem' }}>{user?.name}</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user?.email}</p>
        <Badge value={user?.role} />
      </div>

      {/* Profile form */}
      <div className="glass-card no-hover profile-section">
        <h3>Personal Information</h3>
        <form className="profile-form" onSubmit={handleUpdateProfile}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              id="profile-name"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="input-field"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              id="profile-email"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving} id="save-profile">
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Account info */}
      <div className="glass-card no-hover profile-section">
        <h3>Account Details</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Role</span>
            <Badge value={user?.role} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>User ID</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{user?.id?.slice(0, 8)}...</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Member Since</span>
            <span style={{ fontSize: '0.9rem' }}>
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
