import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Utensils,
  ClipboardList,
  Clock,
  CheckCircle2,
  DollarSign,
  ListOrdered,
  RefreshCw,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import api, { formatCurrency, formatDateTime } from '../../api/client';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await api.get('/reports/analytics.php');
      setData(res.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(() => loadData(true), 12000);
    return () => clearInterval(timer);
  }, [loadData]);

  const ov = data?.overview;

  return (
    <DashboardLayout
      role="admin"
      title="Admin Dashboard Overview"
      subtitle="Real-time campus canteen operations, active FIFO queue, and sales metrics"
      actions={
        <button type="button" onClick={() => loadData()} className="btn btn-soft btn-sm">
          <RefreshCw size={15} /> Refresh
        </button>
      }
    >
      <ErrorMessage message={error} onRetry={() => loadData()} />

      {loading || !ov ? (
        <LoadingSpinner label="Loading canteen analytics..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Primary KPI Grid */}
          <div className="grid-4">
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Total Students</span>
                <div className="kpi-icon"><Users size={19} /></div>
              </div>
              <div className="kpi-value">{ov.total_students}</div>
              <div className="kpi-sub">{ov.active_students} active accounts</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Menu Food Items</span>
                <div className="kpi-icon"><Utensils size={19} /></div>
              </div>
              <div className="kpi-value">{ov.total_food_items}</div>
              <div className="kpi-sub">
                {ov.low_stock_items > 0 ? (
                  <span style={{ color: 'var(--orange-600)', fontWeight: 600 }}>
                    <AlertTriangle size={12} style={{ verticalAlign: 'middle' }} /> {ov.low_stock_items} low stock
                  </span>
                ) : (
                  `${ov.total_suppliers} active suppliers`
                )}
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Total Orders</span>
                <div className="kpi-icon orange"><ClipboardList size={19} /></div>
              </div>
              <div className="kpi-value">{ov.total_orders}</div>
              <div className="kpi-sub">
                {ov.pending_orders} pending · {ov.completed_orders} completed
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Total Sales (Real)</span>
                <div className="kpi-icon orange"><DollarSign size={19} /></div>
              </div>
              <div className="kpi-value">{formatCurrency(ov.total_sales)}</div>
              <div className="kpi-sub">Today: {formatCurrency(ov.today_sales)} ({ov.today_orders} orders)</div>
            </div>
          </div>

          {/* Secondary Operational Strip */}
          <div className="grid-3">
            <div className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div className="kpi-label">Active FIFO Queue</div>
                <div className="kpi-value" style={{ fontSize: '1.6rem', marginTop: 4 }}>{ov.active_queue_count}</div>
              </div>
              <Link to="/admin/queue" className="btn btn-accent btn-sm">
                Manage Queue <ArrowRight size={14} />
              </Link>
            </div>
            <div className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div className="kpi-label">Pending Confirmation</div>
                <div className="kpi-value" style={{ fontSize: '1.6rem', marginTop: 4 }}>{ov.pending_orders}</div>
              </div>
              <Link to="/admin/orders" className="btn btn-primary btn-sm">
                Review Orders <ArrowRight size={14} />
              </Link>
            </div>
            <div className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div className="kpi-label">Completed Orders</div>
                <div className="kpi-value" style={{ fontSize: '1.6rem', marginTop: 4 }}>{ov.completed_orders}</div>
              </div>
              <Link to="/admin/reports" className="btn btn-soft btn-sm">
                Reports &amp; MAE <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Active Queue & Recent Orders Side by Side */}
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 className="display-font" style={{ margin: 0, color: 'var(--green-900)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ListOrdered size={19} color="var(--orange-500)" /> Active FIFO Queue
                </h3>
                <Link to="/admin/queue" className="btn btn-soft btn-sm">Open Console</Link>
              </div>
              {data.active_queue.length === 0 ? (
                <p style={{ color: 'var(--text-500)', margin: 0 }}>
                  Kitchen queue is currently idle. New student orders will appear here in strict FIFO order.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.active_queue.slice(0, 6).map((q) => (
                    <div
                      key={q.queue_id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 14px',
                        borderRadius: 12,
                        background: q.queue_status === 'In Progress' ? 'var(--orange-50)' : 'var(--cream-50)',
                        border: `1px solid ${q.queue_status === 'In Progress' ? 'var(--orange-400)' : 'var(--border)'}`,
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <strong style={{ color: 'var(--green-900)' }}>#{q.queue_position} · {q.queue_number}</strong>
                          <StatusBadge status={q.order_status} />
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-500)', marginTop: 2 }}>
                          {q.student_name} · {q.order_number}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, color: 'var(--orange-600)', fontSize: '0.9rem' }}>
                          <Clock size={13} style={{ verticalAlign: 'middle' }} /> ~{q.estimated_wait_minutes}m
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-500)' }}>
                          Prep {q.estimated_prep_minutes}m
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 className="display-font" style={{ margin: 0, color: 'var(--green-900)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={19} color="var(--green-700)" /> Recent Real Orders
                </h3>
                <Link to="/admin/orders" className="btn btn-soft btn-sm">All Orders</Link>
              </div>
              {data.recent_orders.length === 0 ? (
                <p style={{ color: 'var(--text-500)', margin: 0 }}>
                  No live customer orders yet. Place a student order to see real-time updates here.
                </p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Student</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recent_orders.map((o) => (
                        <tr key={o.id}>
                          <td>
                            <strong>{o.order_number}</strong>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-500)' }}>
                              {formatDateTime(o.placed_at)}
                            </div>
                          </td>
                          <td>{o.student_name}</td>
                          <td><strong>{formatCurrency(o.total_amount)}</strong></td>
                          <td><StatusBadge status={o.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
