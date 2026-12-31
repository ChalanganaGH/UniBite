import React from 'react';
import { Check, Clock, Flame, BellRing, CheckCircle2, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'Pending', label: 'Order Placed', icon: Clock },
  { key: 'Confirmed', label: 'Confirmed', icon: Check },
  { key: 'Preparing', label: 'Preparing', icon: Flame },
  { key: 'Ready for Pickup', label: 'Ready for Pickup', icon: BellRing },
  { key: 'Completed', label: 'Completed', icon: CheckCircle2 },
];

export default function OrderProgressTracker({ status }) {
  if (status === 'Cancelled') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '16px 20px',
          borderRadius: 14,
          background: 'var(--status-cancelled-bg)',
          color: 'var(--status-cancelled-text)',
          fontWeight: 600,
        }}
      >
        <XCircle size={22} />
        <span>This order has been cancelled and removed from the active FIFO queue.</span>
      </div>
    );
  }

  const currentIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === status)
  );

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
        gap: 8,
        position: 'relative',
      }}
    >
      {STEPS.map((step, idx) => {
        const Icon = step.icon;
        const done = idx < currentIdx;
        const active = idx === currentIdx;
        const bg = done
          ? 'var(--green-800)'
          : active
          ? 'var(--orange-500)'
          : 'var(--cream-200)';
        const color = done || active ? '#fff' : 'var(--text-500)';

        return (
          <div
            key={step.key}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 8,
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                background: bg,
                color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: active ? '0 0 0 5px rgba(234,106,36,0.2)' : 'none',
                transition: 'all 0.25s',
              }}
            >
              <Icon size={18} />
            </div>
            <div
              style={{
                fontSize: '0.78rem',
                fontWeight: active || done ? 700 : 500,
                color: active ? 'var(--orange-600)' : done ? 'var(--green-900)' : 'var(--text-500)',
              }}
            >
              {step.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
