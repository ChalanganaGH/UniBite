import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import OrderCard from '../../components/OrderCard';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

const STATUS_TABS = ['all', 'Pending', 'Confirmed', 'Preparing', 'Ready for Pickup', 'Completed', 'Cancelled'];

export default function MyOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
      const res = await api.get(`/orders/list.php${qs}`);
      setOrders(res.data.data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.post('/orders/cancel.php', { order_id: cancelTarget.id });
      showToast(`Order ${cancelTarget.order_number} cancelled and removed from queue.`);
      setCancelTarget(null);
      loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <DashboardLayout role="student" title="My Orders & History" subtitle="Track active orders or review your past campus meals">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatus(tab)}
            className={`btn btn-sm ${status === tab ? 'btn-primary' : 'btn-soft'}`}
          >
            {tab === 'all' ? 'All Orders' : tab}
          </button>
        ))}
      </div>

      <ErrorMessage message={error} onRetry={loadOrders} />

      {loading ? (
        <LoadingSpinner label="Loading your orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders found"
          description={status === 'all' ? 'You have not placed any orders yet.' : `No orders with status "${status}".`}
          action={
            <Link to="/menu" className="btn btn-accent">
              Order Food <ArrowRight size={15} />
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} onCancel={(o) => setCancelTarget(o)} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this order?"
        message={`Order ${cancelTarget?.order_number} (${cancelTarget?.queue_number}) will be cancelled and removed from the active FIFO queue.`}
        confirmLabel="Yes, Cancel Order"
        danger
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
}
