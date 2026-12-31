import React, { useEffect, useState, useCallback } from 'react';
import { Search, Eye, X, Check, Flame, BellRing, CheckCircle2, XCircle } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import api, { formatCurrency, formatDateTime } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const STATUS_OPTIONS = ['all', 'Pending', 'Confirmed', 'Preparing', 'Ready for Pickup', 'Completed', 'Cancelled'];

export default function ManageOrders() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [includeSample, setIncludeSample] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (status !== 'all') params.set('status', status);
      if (search.trim()) params.set('search', search.trim());
      if (includeSample) params.set('include_sample', '1');
      params.set('limit', '50');
      const res = await api.get(`/orders/list.php?${params.toString()}`);
      setOrders(res.data.data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, search, includeSample]);

  useEffect(() => {
    const t = setTimeout(loadOrders, 200);
    return () => clearTimeout(t);
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setBusyId(orderId);
    try {
      await api.post('/orders/update-status.php', { order_id: orderId, status: nextStatus });
      showToast(`Order updated to ${nextStatus}.`);
      setSelectedOrder(null);
      loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardLayout
      role="admin"
      title="Order Management"
      subtitle="Search, inspect, confirm, prepare, complete, or cancel student canteen orders"
    >
      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search size={16} color="var(--text-400)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              className="form-input"
              style={{ paddingLeft: 38 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, queue #, student name or ID..."
            />
          </div>

          <select className="form-select" style={{ width: 'auto', minWidth: 180 }} value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s}</option>
            ))}
          </select>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', color: 'var(--text-700)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={includeSample}
              onChange={(e) => setIncludeSample(e.target.checked)}
            />
            Show tagged MAE sample data
          </label>
        </div>
      </div>

      <ErrorMessage message={error} onRetry={loadOrders} />

      {loading ? (
        <LoadingSpinner label="Loading orders..." />
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order / Queue</th>
                  <th>Student</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Placed</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 36, color: 'var(--text-500)' }}>
                      No orders found matching your filters.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <strong>{o.order_number}</strong>
                        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                          {o.queue_number && <span className="badge badge-green">{o.queue_number}</span>}
                          {o.is_sample_data && <span className="badge badge-orange">Sample Data</span>}
                        </div>
                      </td>
                      <td>
                        <strong>{o.student_name}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-500)' }}>{o.student_code || o.student_email}</div>
                      </td>
                      <td>{o.items?.length || 0} item(s)</td>
                      <td><strong>{formatCurrency(o.total_amount)}</strong></td>
                      <td style={{ fontSize: '0.84rem' }}>{formatDateTime(o.placed_at)}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button type="button" onClick={() => setSelectedOrder(o)} className="btn btn-soft btn-sm">
                            <Eye size={14} /> Details
                          </button>
                          {o.status === 'Pending' && (
                            <button type="button" disabled={busyId === o.id} onClick={() => handleStatusChange(o.id, 'Confirmed')} className="btn btn-primary btn-sm">
                              <Check size={14} /> Confirm
                            </button>
                          )}
                          {(o.status === 'Pending' || o.status === 'Confirmed') && (
                            <button type="button" disabled={busyId === o.id} onClick={() => handleStatusChange(o.id, 'Preparing')} className="btn btn-accent btn-sm">
                              <Flame size={14} /> Prepare
                            </button>
                          )}
                          {o.status === 'Preparing' && (
                            <button type="button" disabled={busyId === o.id} onClick={() => handleStatusChange(o.id, 'Ready for Pickup')} className="btn btn-primary btn-sm" style={{ background: '#157347' }}>
                              <BellRing size={14} /> Ready
                            </button>
                          )}
                          {o.status === 'Ready for Pickup' && (
                            <button type="button" disabled={busyId === o.id} onClick={() => handleStatusChange(o.id, 'Completed')} className="btn btn-primary btn-sm">
                              <CheckCircle2 size={14} /> Complete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: 0, color: 'var(--green-900)' }}>{selectedOrder.order_number}</h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-500)' }}>
                  Queue {selectedOrder.queue_number || '—'} · Placed {formatDateTime(selectedOrder.placed_at)}
                </span>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)} className="icon-btn">
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16 }}>
              <StatusBadge status={selectedOrder.status} />
              {selectedOrder.is_sample_data && <span className="badge badge-orange">Sample Evaluation Data</span>}
            </div>

            <div style={{ background: 'var(--cream-50)', padding: 14, borderRadius: 12, marginBottom: 16, fontSize: '0.9rem' }}>
              <div><strong>Student:</strong> {selectedOrder.student_name} ({selectedOrder.student_code || selectedOrder.student_email})</div>
              {selectedOrder.notes && <div><strong>Kitchen Notes:</strong> {selectedOrder.notes}</div>}
              {selectedOrder.cancellation_reason && (
                <div style={{ color: '#b92b2b' }}><strong>Cancellation Reason:</strong> {selectedOrder.cancellation_reason}</div>
              )}
            </div>

            <table className="data-table" style={{ marginBottom: 18 }}>
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {(selectedOrder.items || []).map((it) => (
                  <tr key={it.id}>
                    <td>{it.food_name_snapshot}</td>
                    <td>{it.quantity}</td>
                    <td><strong>{formatCurrency(it.subtotal)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <strong>Total</strong>
              <strong className="display-font" style={{ fontSize: '1.3rem', color: 'var(--green-900)' }}>
                {formatCurrency(selectedOrder.total_amount)}
              </strong>
            </div>

            {['Pending', 'Confirmed', 'Preparing'].includes(selectedOrder.status) && (
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => handleStatusChange(selectedOrder.id, 'Cancelled')}
                  className="btn btn-danger btn-sm"
                >
                  <XCircle size={14} /> Cancel Order
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
