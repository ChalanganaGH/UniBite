import React from 'react';

export default function LoadingSpinner({ label = 'Loading UniBite...' }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '56px 20px',
        gap: 14,
      }}
    >
      <div className="spinner" />
      <span style={{ color: 'var(--text-500)', fontSize: '0.92rem', fontWeight: 500 }}>{label}</span>
    </div>
  );
}
