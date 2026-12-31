import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, Flame, Check, BellRing, CheckCircle2, XCircle, Clock, ListOrdered } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import api, { formatCurrency, formatTimeOnly } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function QueueManagement() {
  const { showToast } = useToast();
  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadQueue = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await api.get('/queue/list.php');
      setQueueData(res.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
    const timer = setInterval(() => loadQueue(true), 8000);
    return () => clearInterval(timer);
  }, [loadQueue]);

  const updateStatus = async (orderId, nextStatus) => {
    setBusyId(orderId);
    try {
      await api.post('/orders/update-status.php', { order_id: orderId, status: nextStatus });
      showToast(`Order moved to "${nextStatus}". FIFO queue recalculated.`);
      await loadQueue(true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardLayout
      role="admin"
      title="Smart FIFO Queue Management"
      subtitle="Strict First-In, First-Out processing with automatic waiting-time recalculation"
      actions={
        <button type="button" onClick={() => loadQueue()} className="btn btn-soft btn-sm">
          <RefreshCw size={15} /> Sync Queue
        </button>
      }
    >
      <ErrorMessage message={error} onRetry={() => loadQueue()} />

      {loading || !queueData ? (
        <LoadingSpinner label="Syncing live FIFO queue..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Summary Strip */}
          <div className="grid-4">
            <div className="kpi-card">
              <span className="kpi-label">Active in Queue</span>
              <div className="kpi-value">{queueData.summary.active_count}</div>
              <div className="kpi-sub">{queueData.summary.preparing_now} preparing · {queueData.summary.waiting_now} waiting</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Ready for Pickup</span>
              <div className="kpi-value" style={{ color: 'var(--status-ready-text)' }}>{queueData.summary.ready_count}</div>
              <div className="kpi-sub">Awaiting student pickup</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Completed Today</span>
              <div className="kpi-value">{queueData.summary.completed_today}</div>
              <div className="kpi-sub">Fulfilled orders today</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Cancelled Today</span>
              <div className="kpi-value">{queueData.summary.cancelled_today}</div>
              <div className="kpi-sub">Excluded from active queue</div>
            </div>
          </div>

          {/* Active FIFO Cooking Queue */}
          <div className="card card-pad">
            <h2 className="display-font" style={{ margin: '0 0 16px', color: 'var(--green-900)' }}>
              Active FIFO Cooking Queue
            </h2>

            {queueData.active_queue.length === 0 ? (
              <EmptyState
                icon={ListOrdered}
                title="Kitchen queue is clear!"
                description="All active orders are served. Incoming student orders will enter here in FIFO order."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {queueData.active_queue.map((q) => (
                  <div
                    key={q.queue_id}
                    style={{
                      border: `1.5px solid ${q.queue_status === 'In Progress' ? 'var(--orange-500)' : 'var(--border)'}`,
                      background: q.queue_status === 'In Progress' ? 'var(--orange-50)' : '#fff',
                      borderRadius: 16,
                      padding: '18px 20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 16,
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 240 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span
                          style={{
                            background: 'var(--green-900)',
                            color: '#fff',
                            padding: '4px 12px',
                            borderRadius: 999,
                            fontWeight: 800,
                            fontSize: '0.88rem',
                          }}
                        >
                          Pos #{q.queue_position} · {q.queue_number}
                        </span>
                        <StatusBadge status={q.order_status} />
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-500)' }}>
                          {q.order_number} · Joined {formatTimeOnly(q.joined_at)}
                        </span>
                      </div>

                      <div style={{ marginTop: 8, fontWeight: 700, color: 'var(--green-900)' }}>
                        {q.student_name} {q.student_code ? `(${q.student_code})` : ''} — {formatCurrency(q.total_amount)}
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                        {(q.items || []).map((it) => (
                          <span key={it.id} className="badge badge-neutral">
                            {it.quantity}× {it.food_name_snapshot}
                          </span>
                        ))}
                      </div>

                      {q.notes && (
                        <div style={{ marginTop: 6, fontSize: '0.82rem', color: 'var(--orange-600)', fontWeight: 600 }}>
                          Note: {q.notes}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 800, color: 'var(--orange-600)', fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <Clock size={15} /> Est. Wait: {q.estimated_wait_minutes} min
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-500)' }}>
                          Prep: {q.estimated_prep_minutes}m · Remaining: {q.remaining_prep_minutes}m
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {q.order_status === 'Pending' && (
                          <button
                            type="button"
                            disabled={busyId === q.order_id}
                            onClick={() => updateStatus(q.order_id, 'Confirmed')}
                            className="btn btn-primary btn-sm"
                          >
                            <Check size={14} /> Confirm
                          </button>
                        )}
                        {(q.order_status === 'Pending' || q.order_status === 'Confirmed') && (
                          <button
                            type="button"
                            disabled={busyId === q.order_id}
                            onClick={() => updateStatus(q.order_id, 'Preparing')}
                            className="btn btn-accent btn-sm"
                          >
                            <Flame size={14} /> Start Preparing
                          </button>
                        )}
                        {q.order_status === 'Preparing' && (
                          <button
                            type="button"
                            disabled={busyId === q.order_id}
                            onClick={() => updateStatus(q.order_id, 'Ready for Pickup')}
                            className="btn btn-primary btn-sm"
                            style={{ background: '#157347' }}
                          >
                            <BellRing size={14} /> Mark Ready
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === q.order_id}
                          onClick={() => updateStatus(q.order_id, 'Cancelled')}
                          className="btn btn-soft btn-sm"
                          style={{ color: '#b92b2b' }}
                        >
                          <XCircle size={14} /> Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ready for Pickup Counter */}
          <div className="card card-pad">
            <h2 className="display-font" style={{ margin: '0 0 14px', color: 'var(--green-900)' }}>
              Ready at Pickup Counter ({queueData.ready_orders.length})
            </h2>
            {queueData.ready_orders.length === 0 ? (
              <p style={{ color: 'var(--text-500)', margin: 0 }}>
                No orders currently waiting at the pickup counter.
              </p>
            ) : (
              <div className="grid-3">
                {queueData.ready_orders.map((r) => (
                  <div
                    key={r.order_id}
                    style={{
                      background: 'var(--status-ready-bg)',
                      border: '1px solid #a8dfc0',
                      borderRadius: 14,
                      padding: 16,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--green-900)' }}>{r.queue_number}</strong>
                      <StatusBadge status={r.order_status} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700 }}>{r.student_name}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-500)' }}>
                        {r.order_number} · {formatCurrency(r.total_amount)}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === r.order_id}
                      onClick={() => updateStatus(r.order_id, 'Completed')}
                      className="btn btn-primary btn-sm"
                    >
                      <CheckCircle2 size={15} /> Mark Picked Up &amp; Completed
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
