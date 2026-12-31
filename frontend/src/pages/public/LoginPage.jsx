import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/student/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password, 'student');
      showToast('Welcome back to UniBite!');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream-50)' }}>
      <Navbar />
      <div className="container" style={{ padding: '52px 16px', display: 'flex', justifyContent: 'center' }}>
        <div className="card card-pad" style={{ width: '100%', maxWidth: 450 }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div className="brand-mark" style={{ margin: '0 auto 12px', width: 46, height: 46 }}>
              <UtensilsCrossed size={22} />
            </div>
            <h1 className="display-font" style={{ margin: 0, fontSize: '1.75rem', color: 'var(--green-900)' }}>
              Student Sign In
            </h1>
            <p style={{ margin: '6px 0 0', color: 'var(--text-500)', fontSize: '0.92rem' }}>
              Order campus meals and track your live canteen queue position.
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
              <label className="form-label">University Email</label>
              <input
                type="email"
                className="form-input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex.perera@student.unibite.edu"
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
                placeholder="Enter your password"
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: 4 }}>
              <LogIn size={17} /> {loading ? 'Signing In...' : 'Sign In as Student'}
            </button>
          </form>

          <div
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              textAlign: 'center',
              fontSize: '0.88rem',
            }}
          >
            <span style={{ color: 'var(--text-500)' }}>
              New to UniBite?{' '}
              <Link to="/register" style={{ color: 'var(--orange-600)', fontWeight: 700 }}>
                Create Student Account
              </Link>
            </span>
            <Link
              to="/admin/login"
              style={{
                color: 'var(--green-800)',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <ShieldCheck size={15} /> Canteen Administrator Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
