import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, Hash, ListOrdered, RefreshCw, XCircle, Utensils, BellRing } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import OrderProgressTracker from '../../components/OrderProgressTracker';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import api, { formatCurrency, formatDateTime } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function TrackOrderPage() {
  const { orderId } = useParams();
  const { showToast } = useToast();
  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadPosition = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const qs = orderId ? `?order_id=${orderId}` : '';
      const res = await api.get(`/queue/position.php${qs}`);
      setQueueData(res.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadPosition();
    const timer = setInterval(() => loadPosition(true), 8000);
    return () => clearInterval(timer);
  }, [loadPosition]);

  const handleCancel = async () => {
    if (!queueData?.order) return;
    setCancelling(true);
    try {
      await api.post('/orders/cancel.php', { order_id: queueData.order.id });
      showToast('Order cancelled and removed from active queue.');
      setConfirmCancel(false);
      loadPosition();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  const order = queueData?.order;

  return (
    <DashboardLayout
      role="student"
      title="Live Order & Queue Tracker"
      subtitle="Auto-refreshes every 8 seconds with real MySQL FIFO queue positions"
      actions={
        <button type="button" onClick={() => loadPosition()} className="btn btn-soft btn-sm">
          <RefreshCw size={15} /> Refresh Now
        </button>
      }
    >
      <ErrorMessage message={error} onRetry={() => loadPosition()} />

      {loading ? (
        <LoadingSpinner label="Syncing live FIFO queue position..." />
      ) : !order ? (
        <EmptyState
          icon={ListOrdered}
          title="No active order in the queue"
          description="Place an order from today's menu to receive your live FIFO queue number and waiting time."
          action={
            <Link to="/menu" className="btn btn-accent">
              <Utensils size={16} /> Order Now
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 960, margin: '0 auto' }}>
          {/* Ready Banner */}
          {order.status === 'Ready for Pickup' && (
            <div
              style={{
                background: 'var(--status-ready-bg)',
                border: '2px solid var(--status-ready-text)',
                color: 'var(--status-ready-text)',
                borderRadius: 18,
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <BellRing size={28} />
              <div>
                <strong style={{ fontSize: '1.12rem', display: 'block' }}>
                  Your Meal Is Ready for Pickup! (Ticket {order.queue_number})
                </strong>
                <span>Please show Order {order.order_number} at the UniBite pickup counter.</span>
              </div>
            </div>
          )}

          {/* Hero Queue Card */}
          <div
            style={{
              background: 'linear-gradient(135deg, var(--green-900), var(--green-800))',
              color: '#fff',
              borderRadius: 24,
              padding: 28,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 22 }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--orange-400)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Order {order.order_number}
                </div>
                <div className="display-font" style={{ fontSize: '2.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Hash size={26} color="var(--orange-400)" /> {order.queue_number || '—'}
                </div>
              </div>
              <StatusBadge status={order.status} />
            </div>

            <div className="grid-3">
              <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 16 }}>
                <div style={{ fontSize: '0.76rem', color: '#b8d0c4', textTransform: 'uppercase', fontWeight: 700 }}>
                  Queue Position
                </div>
                <div className="display-font" style={{ fontSize: '1.8rem', marginTop: 4 }}>
                  {queueData.queue_position ? `#${queueData.queue_position}` : order.status}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#c4dad0' }}>
                  {queueData.queue_position
                    ? `${queueData.orders_ahead} order(s) ahead of you`
                    : `${queueData.total_in_queue} currently in kitchen queue`}
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 16 }}>
                <div style={{ fontSize: '0.76rem', color: '#b8d0c4', textTransform: 'uppercase', fontWeight: 700 }}>
                  Est. Waiting Time
                </div>
                <div className="display-font" style={{ fontSize: '1.8rem', marginTop: 4, color: 'var(--orange-400)' }}>
                  {['Ready for Pickup', 'Completed', 'Cancelled'].includes(order.status)
                    ? '0 min'
                    : `~${queueData.estimated_wait_minutes} min`}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#c4dad0' }}>
                  Own prep time: ~{queueData.estimated_prep_minutes} min
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 16 }}>
                <div style={{ fontSize: '0.76rem', color: '#b8d0c4', textTransform: 'uppercase', fontWeight: 700 }}>
                  Placed At
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: 8 }}>
                  {formatDateTime(order.placed_at)}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#c4dad0' }}>
                  Total: {formatCurrency(order.total_amount)}
                </div>
              </div>
            </div>
          </div>

          {/* Visual Stepper */}
          <div className="card card-pad">
            <h3 className="display-font" style={{ margin: '0 0 22px', color: 'var(--green-900)' }}>
              Order Progress
            </h3>
            <OrderProgressTracker status={order.status} />
          </div>

          {/* Items & Actions */}
          <div className="card card-pad">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <h3 className="display-font" style={{ margin: 0, color: 'var(--green-900)' }}>
                Ordered Items
              </h3>
              {queueData.can_cancel && (
                <button
                  type="button"
                  onClick={() => setConfirmCancel(true)}
                  className="btn btn-danger btn-sm"
                >
                  <XCircle size={15} /> Cancel Order
                </button>
              )}
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Dish</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items || []).map((it) => (
                    <tr key={it.id}>
                      <td><strong>{it.food_name_snapshot}</strong></td>
                      <td>{it.quantity}</td>
                      <td>{formatCurrency(it.unit_price)}</td>
                      <td><strong>{formatCurrency(it.subtotal)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {order.notes && (
              <div style={{ marginTop: 14, padding: 12, background: 'var(--cream-50)', borderRadius: 10, fontSize: '0.88rem' }}>
                <strong>Notes:</strong> {order.notes}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this order?"
        message="You can cancel orders before preparation starts. Your items will be restocked and remaining students will move forward in the FIFO queue."
        confirmLabel="Cancel Order"
        danger
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancel(false)}
      />
    </DashboardLayout>
  );
}
