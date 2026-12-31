import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Hash, ArrowRight, XCircle } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatCurrency, formatDateTime } from '../api/client';

export default function OrderCard({ order, onCancel }) {
  const isActive = ['Pending', 'Confirmed', 'Preparing', 'Ready for Pickup'].includes(order.status);

  return (
    <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '1.02rem', color: 'var(--green-900)' }}>
              {order.order_number}
            </strong>
            {order.queue_number && (
              <span className="badge badge-green">
                <Hash size={12} /> Queue {order.queue_number}
              </span>
            )}
            <StatusBadge status={order.status} />
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-500)', marginTop: 4 }}>
            Placed {formatDateTime(order.placed_at)}
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--green-900)' }}>
            {formatCurrency(order.total_amount)}
          </div>
          {isActive && order.estimated_wait_minutes !== null && order.status !== 'Ready for Pickup' && (
            <div style={{ fontSize: '0.8rem', color: 'var(--orange-600)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Clock size={13} /> ~{order.estimated_wait_minutes} min wait
              {order.queue_position ? ` · Pos #${order.queue_position}` : ''}
            </div>
          )}
        </div>
      </div>

      {order.items?.length > 0 && (
        <div
          style={{
            background: 'var(--cream-50)',
            borderRadius: 12,
            padding: '10px 14px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          {order.items.map((it) => (
            <span
              key={it.id}
              style={{
                background: '#fff',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: '4px 10px',
                fontSize: '0.83rem',
                color: 'var(--text-700)',
              }}
            >
              <strong>{it.quantity}×</strong> {it.food_name_snapshot}
            </span>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <Link to={`/student/track/${order.id}`} className="btn btn-primary btn-sm">
          {isActive ? 'Track Live Queue' : 'View Order Details'} <ArrowRight size={15} />
        </Link>

        {order.can_cancel && onCancel && (
          <button
            type="button"
            onClick={() => onCancel(order)}
            className="btn btn-soft btn-sm"
            style={{ color: '#b92b2b', borderColor: '#f3c6c6' }}
          >
            <XCircle size={15} /> Cancel Order
          </button>
        )}
      </div>
    </div>
  );
}
