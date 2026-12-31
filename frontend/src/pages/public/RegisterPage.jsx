import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, UtensilsCrossed } from 'lucide-react';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    student_id: '',
    phone: '',
    department: '',
    password: '',
    confirm_password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (form.password.length < 8) {
      setFieldErrors({ password: 'Password must be at least 8 characters.' });
      return;
    }
    if (form.password !== form.confirm_password) {
      setFieldErrors({ confirm_password: 'Passwords do not match.' });
      return;
    }

    setLoading(true);
    try {
      await register({
        full_name: form.full_name,
        email: form.email,
        student_id: form.student_id,
        phone: form.phone,
        department: form.department,
        password: form.password,
      });
      showToast('Account created! Welcome to UniBite.');
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
      if (err.errors) setFieldErrors(err.errors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream-50)' }}>
      <Navbar />
      <div className="container" style={{ padding: '44px 16px', display: 'flex', justifyContent: 'center' }}>
        <div className="card card-pad" style={{ width: '100%', maxWidth: 540 }}>
          <div style={{ textAlign: 'center', marginBottom: 22 }}>
            <div className="brand-mark" style={{ margin: '0 auto 12px', width: 46, height: 46, background: 'var(--orange-500)' }}>
              <UtensilsCrossed size={22} />
            </div>
            <h1 className="display-font" style={{ margin: 0, fontSize: '1.75rem', color: 'var(--green-900)' }}>
              Student Registration
            </h1>
            <p style={{ margin: '6px 0 0', color: 'var(--text-500)', fontSize: '0.92rem' }}>
              Join UniBite to order ahead and skip the campus canteen rush.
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
            <div className="grid-2" style={{ gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  className="form-input"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Nimali Jayasinghe"
                />
                {fieldErrors.full_name && <span className="form-error">{fieldErrors.full_name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Student ID *</label>
                <input
                  className="form-input"
                  required
                  value={form.student_id}
                  onChange={(e) => setForm({ ...form, student_id: e.target.value })}
                  placeholder="UNI-2026-105"
                />
                {fieldErrors.student_id && <span className="form-error">{fieldErrors.student_id}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">University Email *</label>
              <input
                type="email"
                className="form-input"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@student.unibite.edu"
              />
              {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
            </div>

            <div className="grid-2" style={{ gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  className="form-input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1-555-0199"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Department / Faculty</label>
                <input
                  className="form-input"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  placeholder="Computer Science"
                />
              </div>
            </div>

            <div className="grid-2" style={{ gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Password * (min 8 chars)</label>
                <input
                  type="password"
                  className="form-input"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                {fieldErrors.password && <span className="form-error">{fieldErrors.password}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <input
                  type="password"
                  className="form-input"
                  required
                  value={form.confirm_password}
                  onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
                />
                {fieldErrors.confirm_password && (
                  <span className="form-error">{fieldErrors.confirm_password}</span>
                )}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-accent" style={{ width: '100%', marginTop: 6 }}>
              <UserPlus size={17} /> {loading ? 'Creating Account...' : 'Create Student Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, marginBottom: 0, fontSize: '0.88rem', color: 'var(--text-500)' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--green-800)', fontWeight: 700 }}>
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
