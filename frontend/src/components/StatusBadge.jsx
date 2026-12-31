import React from 'react';

const STATUS_STYLES = {
  Pending: { bg: 'var(--status-pending-bg)', color: 'var(--status-pending-text)' },
  Waiting: { bg: 'var(--status-pending-bg)', color: 'var(--status-pending-text)' },
  Confirmed: { bg: 'var(--status-confirmed-bg)', color: 'var(--status-confirmed-text)' },
  Preparing: { bg: 'var(--status-preparing-bg)', color: 'var(--status-preparing-text)' },
  'In Progress': { bg: 'var(--status-preparing-bg)', color: 'var(--status-preparing-text)' },
  'Ready for Pickup': { bg: 'var(--status-ready-bg)', color: 'var(--status-ready-text)' },
  Ready: { bg: 'var(--status-ready-bg)', color: 'var(--status-ready-text)' },
  Completed: { bg: 'var(--status-completed-bg)', color: 'var(--status-completed-text)' },
  Cancelled: { bg: 'var(--status-cancelled-bg)', color: 'var(--status-cancelled-text)' },
  active: { bg: 'var(--status-ready-bg)', color: 'var(--status-ready-text)' },
  inactive: { bg: 'var(--status-cancelled-bg)', color: 'var(--status-cancelled-text)' },
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || { bg: 'var(--cream-200)', color: 'var(--text-700)' };
  return (
    <span
      className="badge"
      style={{
        background: style.bg,
        color: style.color,
        textTransform: status === 'active' || status === 'inactive' ? 'capitalize' : 'none',
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: '50%',
          background: style.color,
          display: 'inline-block',
        }}
      />
      {status}
    </span>
  );
}
