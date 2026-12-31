import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      style={{
        background: 'var(--status-cancelled-bg)',
        border: '1px solid #f5c2c2',
        color: 'var(--status-cancelled-text)',
        borderRadius: 14,
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        flexWrap: 'wrap',
        marginBottom: 18,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <AlertCircle size={20} style={{ flexShrink: 0 }} />
        <span style={{ fontWeight: 500, fontSize: '0.92rem' }}>{message}</span>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-soft btn-sm">
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}
