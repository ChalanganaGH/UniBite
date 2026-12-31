import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div
      className="card"
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          background: 'var(--cream-100)',
          color: 'var(--green-700)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={26} />
      </div>
      <h3 style={{ margin: '6px 0 0', color: 'var(--green-900)', fontSize: '1.1rem' }}>{title}</h3>
      {description && (
        <p style={{ margin: 0, color: 'var(--text-500)', maxWidth: 420, fontSize: '0.92rem' }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: 10 }}>{action}</div>}
    </div>
  );
}
