import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  LayoutDashboard,
  Utensils,
  ShoppingBag,
  ClipboardList,
  Clock,
  Bell,
  User,
  Users,
  Truck,
  Tags,
  ListOrdered,
  BarChart3,
  LogOut,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const studentLinks = [
  { to: '/student/dashboard', label: 'Student Home', icon: LayoutDashboard },
  { to: '/menu', label: 'Food Menu', icon: Utensils },
  { to: '/student/cart', label: 'Shopping Cart', icon: ShoppingBag, badge: 'cart' },
  { to: '/student/track', label: 'Track Live Queue', icon: Clock },
  { to: '/student/orders', label: 'My Orders', icon: ClipboardList },
  { to: '/student/notifications', label: 'Notifications', icon: Bell, badge: 'notifs' },
  { to: '/student/profile', label: 'My Profile', icon: User },
];

const adminLinks = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/queue', label: 'Live FIFO Queue', icon: ListOrdered },
  { to: '/admin/orders', label: 'Order Management', icon: ClipboardList },
  { to: '/admin/food', label: 'Food Management', icon: Utensils },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/reports', label: 'Reports & MAE', icon: BarChart3 },
  { to: '/admin/profile', label: 'Admin Profile', icon: User },
];

export default function Sidebar({ role, open, onClose }) {
  const { user, unreadNotifications, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const links = role === 'admin' ? adminLinks : studentLinks;

  const handleLogout = async () => {
    await logout();
    navigate(role === 'admin' ? '/admin/login' : '/login');
  };

  return (
    <>
      <div className={`sidebar-overlay ${open ? 'open' : ''}`} onClick={onClose} />
      <aside className={`dash-sidebar ${open ? 'open' : ''}`}>
        <div className="dash-sidebar-header">
          <Link to="/" className="brand-logo" style={{ color: '#fff', fontSize: '1.3rem' }}>
            <span
              className="brand-mark"
              style={{ width: 34, height: 34, background: 'var(--orange-500)', boxShadow: 'none' }}
            >
              <UtensilsCrossed size={18} />
            </span>
            <span>
              Uni<span style={{ color: 'var(--orange-400)' }}>Bite</span>
            </span>
          </Link>
          <button
            type="button"
            className="mobile-only"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
            }}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '14px 18px 8px' }}>
          <div
            style={{
              background: 'rgba(255,255,255,0.06)',
              borderRadius: 12,
              padding: '12px 14px',
            }}
          >
            <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--orange-400)', fontWeight: 700 }}>
              {role === 'admin' ? 'Administrator' : 'Student Portal'}
            </div>
            <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.94rem', marginTop: 2 }}>
              {user?.full_name}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#9eb6aa' }}>
              {user?.student_id || user?.email}
            </div>
          </div>
        </div>

        <nav className="dash-sidebar-nav">
          {links.map((item) => {
            const Icon = item.icon;
            const badgeCount =
              item.badge === 'cart'
                ? itemCount
                : item.badge === 'notifs'
                ? unreadNotifications
                : 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {badgeCount > 0 && (
                  <span
                    style={{
                      background: 'rgba(255,255,255,0.2)',
                      color: '#fff',
                      padding: '1px 8px',
                      borderRadius: 999,
                      fontSize: '0.74rem',
                      fontWeight: 700,
                    }}
                  >
                    {badgeCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div style={{ padding: '14px 12px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Link to="/" className="sidebar-item" style={{ fontSize: '0.84rem' }}>
            <ExternalLink size={16} /> Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-item"
            style={{ background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left', color: '#f5a8a8' }}
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
