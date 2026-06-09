import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ROLE_OPTIONS } from '../utils/constants';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'member' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.role);
      addToast('Account created! Welcome aboard 🚀', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="landing-bg-orb landing-bg-orb-1" />
      <div className="landing-bg-orb landing-bg-orb-2" />

      <div className="auth-card glass-card no-hover">
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
          <div style={{ display: 'inline-flex', padding: '12px', background: 'var(--accent-gradient)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-md)' }}>
            <Zap size={24} color="white" />
          </div>
          <h1>Create Account</h1>
          <p>Join ProjectFlow and start managing projects</p>
        </div>

        {error && (
          <div style={{ padding: '10px 14px', background: 'rgba(225,112,85,0.1)', border: '1px solid rgba(225,112,85,0.3)', borderRadius: 'var(--radius-sm)', color: 'var(--danger)', fontSize: '0.85rem', marginBottom: 'var(--space-md)' }}>
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" className="input-field" placeholder="John Doe" value={form.name} onChange={(e) => updateField('name', e.target.value)} required id="register-name" />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" className="input-field" placeholder="you@example.com" value={form.email} onChange={(e) => updateField('email', e.target.value)} required id="register-email" />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" className="input-field" placeholder="Min 6 chars, 1 uppercase, 1 number" value={form.password} onChange={(e) => updateField('password', e.target.value)} required id="register-password" />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input type="password" className="input-field" placeholder="Repeat your password" value={form.confirmPassword} onChange={(e) => updateField('confirmPassword', e.target.value)} required id="register-confirm-password" />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="select-field" value={form.role} onChange={(e) => updateField('role', e.target.value)} id="register-role">
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 'var(--space-sm)' }} disabled={loading} id="register-submit">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
