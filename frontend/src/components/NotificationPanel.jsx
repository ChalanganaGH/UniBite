import React from 'react';
import { Bell, CheckCheck, Clock, Flame, CheckCircle2, XCircle, Info } from 'lucide-react';
import { formatDateTime } from '../api/client';

const TYPE_ICON = {
  order_placed: Clock,
  order_confirmed: CheckCircle2,
  order_preparing: Flame,
  order_ready: Bell,
  order_completed: CheckCheck,
  order_cancelled: XCircle,
  system: Info,
};

export default function NotificationPanel({ notifications, onMarkRead, onMarkAllRead }) {
  const unread = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="card card-pad">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--green-900)' }}>
            Notifications {unread > 0 && <span className="badge badge-orange" style={{ marginLeft: 8 }}>{unread} unread</span>}
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-500)' }}>
            Real-time updates for order confirmations, kitchen prep, and pickup readiness.
          </p>
        </div>
        {unread > 0 && (
          <button type="button" onClick={onMarkAllRead} className="btn btn-soft btn-sm">
            <CheckCheck size={16} /> Mark All Read
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {notifications.map((n) => {
          const Icon = TYPE_ICON[n.type] || Bell;
          return (
            <div
              key={n.id}
              onClick={() => !n.is_read && onMarkRead(n.id)}
              style={{
                display: 'flex',
                gap: 14,
                padding: '14px 16px',
                borderRadius: 14,
                border: `1px solid ${n.is_read ? 'var(--border)' : 'var(--orange-400)'}`,
                background: n.is_read ? '#fff' : 'var(--orange-50)',
                cursor: n.is_read ? 'default' : 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 11,
                  background: n.type === 'order_ready' ? 'var(--status-ready-bg)' : n.type === 'order_cancelled' ? 'var(--status-cancelled-bg)' : 'var(--green-100)',
                  color: n.type === 'order_ready' ? 'var(--status-ready-text)' : n.type === 'order_cancelled' ? 'var(--status-cancelled-text)' : 'var(--green-800)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.94rem', color: 'var(--green-900)' }}>{n.title}</strong>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-400)' }}>{formatDateTime(n.created_at)}</span>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-700)' }}>{n.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
