import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/contact/submit.php', form);
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
      showToast('Message sent to the UniBite canteen team!');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />

      <section style={{ background: 'var(--green-900)', color: '#fff', padding: '48px 0' }}>
        <div className="container">
          <span className="badge" style={{ background: 'rgba(234,106,36,0.22)', color: '#ffb084', marginBottom: 10 }}>
            Get in Touch
          </span>
          <h1 className="display-font" style={{ margin: '6px 0 8px', fontSize: 'clamp(2rem, 3.5vw, 2.8rem)' }}>
            Contact UniBite Campus Canteen
          </h1>
          <p style={{ margin: 0, color: '#c4dad0', maxWidth: 600 }}>
            Questions about menu allergens, pickup hours, or student accounts? Reach out to our
            campus dining desk.
          </p>
        </div>
      </section>

      <div className="container" style={{ paddingTop: 42 }}>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card card-pad">
            <h2 className="display-font" style={{ margin: '0 0 18px', color: 'var(--green-900)' }}>
              Canteen Operations Desk
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {[
                { icon: MapPin, label: 'Location', val: 'Student Union Commons, Ground Floor, Main Campus' },
                { icon: Clock, label: 'Service Hours', val: 'Monday – Saturday · 7:30 AM to 8:00 PM' },
                { icon: Phone, label: 'Phone', val: '+1 (555) 234-8900' },
                { icon: Mail, label: 'Email', val: 'canteen@unibite.edu' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    <div className="kpi-icon orange" style={{ flexShrink: 0 }}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-500)', textTransform: 'uppercase' }}>
                        {item.label}
                      </div>
                      <div style={{ fontWeight: 600, color: 'var(--green-900)', marginTop: 2 }}>{item.val}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card card-pad">
            <h2 className="display-font" style={{ margin: '0 0 16px', color: 'var(--green-900)' }}>
              Send Us a Message
            </h2>

            {sent && (
              <div
                style={{
                  background: 'var(--status-ready-bg)',
                  color: 'var(--status-ready-text)',
                  padding: '14px 16px',
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 16,
                  fontWeight: 600,
                }}
              >
                <CheckCircle2 size={18} /> Your inquiry has been recorded. We will respond shortly!
              </div>
            )}

            {error && (
              <div className="form-error" style={{ marginBottom: 14 }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input
                  className="form-input"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Alex Perera"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="alex.perera@student.unibite.edu"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input
                  className="form-input"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Menu inquiry or feedback"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea
                  className="form-textarea"
                  required
                  minLength={10}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us how we can help..."
                />
              </div>
              <button type="submit" disabled={submitting} className="btn btn-accent" style={{ width: '100%' }}>
                <Send size={16} /> {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
