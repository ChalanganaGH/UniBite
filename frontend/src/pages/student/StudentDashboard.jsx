import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  DollarSign,
  ArrowRight,
  ListOrdered,
  Utensils,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import OrderProgressTracker from '../../components/OrderProgressTracker';
import FoodCard from '../../components/FoodCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import api, { formatCurrency, formatDateTime } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { setUnreadNotifications } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await api.get('/students/dashboard.php');
      const payload = res.data.data;
      setData(payload);
      setUnreadNotifications(payload.stats?.unread_notifs || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [setUnreadNotifications]);

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(() => loadDashboard(true), 12000);
    return () => clearInterval(interval);
  }, [loadDashboard]);

  return (
    <DashboardLayout
      role="student"
      title="Student Home"
      subtitle="Live canteen queue status, active orders, and fresh campus meals"
      actions={
        <button type="button" onClick={() => loadDashboard()} className="btn btn-soft btn-sm">
          <RefreshCw size={15} /> Refresh
        </button>
      }
    >
      <ErrorMessage message={error} onRetry={() => loadDashboard()} />

      {loading || !data ? (
        <LoadingSpinner label="Loading your UniBite dashboard..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          {/* Welcome Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, var(--green-900) 0%, var(--green-800) 100%)',
              color: '#fff',
              borderRadius: 22,
              padding: '26px 28px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 18,
            }}
          >
            <div>
              <div style={{ fontSize: '0.82rem', color: 'var(--orange-400)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                {data.student.student_id || 'Campus Student'} · {data.student.department || 'University Dining'}
              </div>
              <h2 className="display-font" style={{ margin: '6px 0 6px', fontSize: '1.8rem' }}>
                Welcome back, {data.student.full_name.split(' ')[0]}!
              </h2>
              <p style={{ margin: 0, color: '#c4dad0', fontSize: '0.94rem' }}>
                There are currently <strong>{data.stats.canteen_queue_len}</strong> active order(s) in the canteen FIFO queue.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/menu" className="btn btn-accent">
                <Utensils size={16} /> Order Food Now
              </Link>
              <Link to="/student/track" className="btn" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff' }}>
                <ListOrdered size={16} /> Track Live Queue
              </Link>
            </div>
          </div>

          {/* Summary KPI Cards */}
          <div className="grid-4">
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Total Orders</span>
                <div className="kpi-icon"><ClipboardList size={19} /></div>
              </div>
              <div className="kpi-value">{data.stats.total_orders}</div>
              <div className="kpi-sub">{data.stats.active_orders} currently active</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Current Queue Pos</span>
                <div className="kpi-icon orange"><ListOrdered size={19} /></div>
              </div>
              <div className="kpi-value">
                {data.active_order?.queue_position
                  ? `#${data.active_order.queue_position}`
                  : data.active_order?.status === 'Ready for Pickup'
                  ? 'Ready!'
                  : '—'}
              </div>
              <div className="kpi-sub">
                {data.active_order ? `Ticket ${data.active_order.queue_number}` : 'No active queue ticket'}
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Est. Wait Time</span>
                <div className="kpi-icon orange"><Clock size={19} /></div>
              </div>
              <div className="kpi-value">
                {data.active_order
                  ? data.active_order.status === 'Ready for Pickup'
                    ? '0 min'
                    : `~${data.active_order.estimated_wait_minutes}m`
                  : '—'}
              </div>
              <div className="kpi-sub">Auto-refreshes from kitchen</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Completed &amp; Spent</span>
                <div className="kpi-icon"><DollarSign size={19} /></div>
              </div>
              <div className="kpi-value">{formatCurrency(data.stats.total_spent)}</div>
              <div className="kpi-sub">
                <CheckCircle2 size={12} style={{ verticalAlign: 'middle' }} /> {data.stats.completed_orders} meals picked up
              </div>
            </div>
          </div>

          {/* Active Order Tracker Highlight */}
          {data.active_order && (
            <div className="card card-pad" style={{ borderLeft: '5px solid var(--orange-500)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
                <div>
                  <span className="badge badge-orange" style={{ marginBottom: 6 }}>Live Active Order</span>
                  <h3 style={{ margin: 0, color: 'var(--green-900)', fontSize: '1.2rem' }}>
                    {data.active_order.order_number} · Queue {data.active_order.queue_number}
                  </h3>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <StatusBadge status={data.active_order.status} />
                  <Link to={`/student/track/${data.active_order.id}`} className="btn btn-primary btn-sm">
                    Open Live Tracker <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
              <OrderProgressTracker status={data.active_order.status} />
            </div>
          )}

          {/* Available Featured Menu */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 className="display-font" style={{ margin: 0, fontSize: '1.35rem', color: 'var(--green-900)' }}>
                  Available Right Now
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.86rem', color: 'var(--text-500)' }}>
                  Today&apos;s specials and popular campus picks ready to order.
                </p>
              </div>
              <Link to="/menu" className="btn btn-soft btn-sm">
                Full Menu <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid-3">
              {data.featured_food.map((item) => (
                <FoodCard key={item.id} item={item} />
              ))}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="card card-pad">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 className="display-font" style={{ margin: 0, fontSize: '1.25rem', color: 'var(--green-900)' }}>
                Recent Orders
              </h3>
              <Link to="/student/orders" className="btn btn-soft btn-sm">
                View All History <ArrowRight size={14} />
              </Link>
            </div>
            {data.recent_orders.length === 0 ? (
              <p style={{ color: 'var(--text-500)', margin: 0 }}>
                You haven&apos;t placed any orders yet. Explore the menu to get started!
              </p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Queue #</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent_orders.map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.order_number}</strong></td>
                        <td><span className="badge badge-green">{o.queue_number || '—'}</span></td>
                        <td>{formatDateTime(o.placed_at)}</td>
                        <td><strong>{formatCurrency(o.total_amount)}</strong></td>
                        <td><StatusBadge status={o.status} /></td>
                        <td>
                          <Link to={`/student/track/${o.id}`} className="btn btn-soft btn-sm">
                            Track
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
