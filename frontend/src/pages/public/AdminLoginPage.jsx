import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password, 'admin');
      showToast('Signed in to UniBite Admin Console.');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #0e281d 0%, #173d2c 100%)' }}>
      <Navbar />
      <div className="container" style={{ padding: '56px 16px', display: 'flex', justifyContent: 'center' }}>
        <div className="card card-pad" style={{ width: '100%', maxWidth: 440, boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 15,
                background: 'var(--green-900)',
                color: 'var(--orange-400)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px',
              }}
            >
              <ShieldCheck size={26} />
            </div>
            <h1 className="display-font" style={{ margin: 0, fontSize: '1.7rem', color: 'var(--green-900)' }}>
              Canteen Admin Portal
            </h1>
            <p style={{ margin: '6px 0 0', color: 'var(--text-500)', fontSize: '0.9rem' }}>
              Authorized campus canteen administrators only.
            </p>
          </div>

          {error && (
            <div
              style={{
                background: 'var(--status-cancelled-bg)',
                color: 'var(--status-cancelled-text)',
                padding: '11px 14px',
                borderRadius: 10,
                fontSize: '0.88rem',
                marginBottom: 16,
                fontWeight: 500,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Admin Email</label>
              <input
                type="email"
                className="form-input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@unibite.edu"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
              <Lock size={16} /> {loading ? 'Verifying...' : 'Sign In to Admin Dashboard'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, marginBottom: 0, fontSize: '0.86rem', color: 'var(--text-500)' }}>
            Are you a student?{' '}
            <Link to="/login" style={{ color: 'var(--orange-600)', fontWeight: 700 }}>
              Go to Student Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
