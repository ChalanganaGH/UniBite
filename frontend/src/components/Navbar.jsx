import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  ShoppingBag,
  Bell,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, unreadNotifications, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark">
            <UtensilsCrossed size={20} />
          </span>
          <span>
            Uni<span style={{ color: 'var(--orange-500)' }}>Bite</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/menu" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Menu
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            About &amp; Queue
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Contact
          </NavLink>
        </nav>

        <div className="nav-actions">
          {(!user || user.role === 'student') && (
            <Link to="/student/cart" className="icon-btn" aria-label="Shopping Cart" title="Cart">
              <ShoppingBag size={18} />
              {itemCount > 0 && <span className="icon-badge">{itemCount}</span>}
            </Link>
          )}

          {user ? (
            <>
              {user.role === 'student' && (
                <Link
                  to="/student/notifications"
                  className="icon-btn desktop-only"
                  aria-label="Notifications"
                  title="Notifications"
                >
                  <Bell size={18} />
                  {unreadNotifications > 0 && (
                    <span className="icon-badge">{unreadNotifications}</span>
                  )}
                </Link>
              )}
              <Link
                to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                className="btn btn-primary btn-sm desktop-only"
              >
                {user.role === 'admin' ? <ShieldCheck size={16} /> : <LayoutDashboard size={16} />}
                <span>{user.role === 'admin' ? 'Admin Panel' : 'Dashboard'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="icon-btn desktop-only"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-soft btn-sm desktop-only">
                Student Login
              </Link>
              <Link to="/register" className="btn btn-accent btn-sm desktop-only">
                Get Started
              </Link>
            </>
          )}

          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          style={{
            background: '#fff',
            borderTop: '1px solid var(--border)',
            padding: '16px 24px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <Link to="/" onClick={() => setMobileOpen(false)} className="nav-link">
            Home
          </Link>
          <Link to="/menu" onClick={() => setMobileOpen(false)} className="nav-link">
            Menu
          </Link>
          <Link to="/about" onClick={() => setMobileOpen(false)} className="nav-link">
            About &amp; Queue
          </Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)} className="nav-link">
            Contact
          </Link>
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
              <Link
                to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                onClick={() => setMobileOpen(false)}
                className="btn btn-primary btn-sm"
              >
                {user.role === 'admin' ? 'Admin Panel' : 'Student Dashboard'}
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-soft btn-sm" style={{ color: '#b92b2b' }}>
                Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="btn btn-accent btn-sm"
              >
                Get Started
              </Link>
              <div style={{ display: 'flex', gap: 10 }}>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-soft btn-sm"
                  style={{ flex: 1 }}
                >
                  Student Login
                </Link>
                <Link
                  to="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-outline btn-sm"
                  style={{ flex: 1 }}
                >
                  Admin Login
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
