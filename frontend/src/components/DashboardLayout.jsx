import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Bell, ShoppingBag } from 'lucide-react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function DashboardLayout({ role, title, subtitle, actions, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { unreadNotifications } = useAuth();
  const { itemCount } = useCart();

  return (
    <div className="dash-shell">
      <Sidebar role={role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dash-main">
        <header className="dash-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              type="button"
              className="icon-btn mobile-only"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 700, color: 'var(--green-900)' }}>
                {title}
              </h1>
              {subtitle && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-500)' }}>{subtitle}</div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {actions}
            {role === 'student' && (
              <>
                <Link to="/student/cart" className="icon-btn" title="Cart">
                  <ShoppingBag size={18} />
                  {itemCount > 0 && <span className="icon-badge">{itemCount}</span>}
                </Link>
                <Link to="/student/notifications" className="icon-btn" title="Notifications">
                  <Bell size={18} />
                  {unreadNotifications > 0 && (
                    <span className="icon-badge">{unreadNotifications}</span>
                  )}
                </Link>
              </>
            )}
          </div>
        </header>

        <main className="dash-content">{children}</main>
      </div>
    </div>
  );
}
