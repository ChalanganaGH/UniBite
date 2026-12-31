import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, MapPin, Phone, Mail, Clock, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--green-950)',
        color: '#d4e3db',
        paddingTop: 64,
        paddingBottom: 32,
        marginTop: 72,
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 36,
            paddingBottom: 42,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div>
            <div className="brand-logo" style={{ color: '#fff', marginBottom: 14 }}>
              <span
                className="brand-mark"
                style={{ background: 'var(--orange-500)', boxShadow: 'none' }}
              >
                <UtensilsCrossed size={20} />
              </span>
              <span>
                Uni<span style={{ color: 'var(--orange-400)' }}>Bite</span>
              </span>
            </div>
            <p style={{ color: '#a5bdb1', fontSize: '0.92rem', lineHeight: 1.65 }}>
              A Smarter Way to Order. Less Waiting, More Living. Built for university students and
              campus dining teams to eliminate canteen queues through transparent FIFO queue
              management.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#fff', marginTop: 0, marginBottom: 14, fontSize: '0.95rem' }}>
              Quick Links
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.9rem' }}>
              <Link to="/" style={{ color: '#b7ccc1' }}>Home</Link>
              <Link to="/menu" style={{ color: '#b7ccc1' }}>Explore Food Menu</Link>
              <Link to="/about" style={{ color: '#b7ccc1' }}>How FIFO Queue Works</Link>
              <Link to="/contact" style={{ color: '#b7ccc1' }}>Contact Canteen</Link>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#fff', marginTop: 0, marginBottom: 14, fontSize: '0.95rem' }}>
              Portals
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.9rem' }}>
              <Link to="/register" style={{ color: '#b7ccc1' }}>Student Registration</Link>
              <Link to="/login" style={{ color: '#b7ccc1' }}>Student Login</Link>
              <Link to="/student/track" style={{ color: '#b7ccc1' }}>Track Live Queue</Link>
              <Link
                to="/admin/login"
                style={{ color: 'var(--orange-400)', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <ShieldCheck size={15} /> Canteen Admin Portal
              </Link>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#fff', marginTop: 0, marginBottom: 14, fontSize: '0.95rem' }}>
              Campus Canteen Info
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.88rem', color: '#b7ccc1' }}>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <MapPin size={15} color="var(--orange-400)" /> Student Union Commons, Ground Floor
              </span>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Clock size={15} color="var(--orange-400)" /> Mon–Sat: 7:30 AM – 8:00 PM
              </span>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Phone size={15} color="var(--orange-400)" /> +1 (555) 234-8900
              </span>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Mail size={15} color="var(--orange-400)" /> canteen@unibite.edu
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            paddingTop: 22,
            fontSize: '0.84rem',
            color: '#88a395',
          }}
        >
          <span>© {new Date().getFullYear()} UniBite Smart Campus Food Ordering &amp; Queue Management System.</span>
          <span>Pickup-Only Campus Canteen Platform</span>
        </div>
      </div>
    </footer>
  );
}
