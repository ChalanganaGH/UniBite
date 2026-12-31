import React, { useEffect, useState, useCallback } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { BarChart3, Target, Info, RefreshCw } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import api, { formatCurrency, formatDateTime } from '../../api/client';

const PIE_COLORS = ['#143627', '#ea6a24', '#256147', '#f48547', '#63736a', '#c93434'];

export default function ReportsAnalytics() {
  const [tab, setTab] = useState('sales'); // 'sales' | 'mae'
  const [period, setPeriod] = useState('daily'); // 'daily' | 'weekly' | 'monthly'
  const [includeSampleSales, setIncludeSampleSales] = useState(false);
  const [maeScope, setMaeScope] = useState('sample'); // 'real' | 'sample' | 'all'

  const [analytics, setAnalytics] = useState(null);
  const [maeData, setMaeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [aRes, mRes] = await Promise.all([
        api.get(`/reports/analytics.php?include_sample=${includeSampleSales ? '1' : '0'}`),
        api.get(`/reports/mae.php?scope=${maeScope}`),
      ]);
      setAnalytics(aRes.data.data);
      setMaeData(mRes.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [includeSampleSales, maeScope]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const seriesData =
    period === 'weekly'
      ? analytics?.weekly || []
      : period === 'monthly'
      ? analytics?.monthly || []
      : analytics?.daily || [];

  const maeReport = maeData?.active_report;

  return (
    <DashboardLayout
      role="admin"
      title="Reports, Analytics & Waiting-Time MAE"
      subtitle="Sales trends, top-performing dishes, and Mean Absolute Error accuracy evaluation"
      actions={
        <button type="button" onClick={loadReports} className="btn btn-soft btn-sm">
          <RefreshCw size={15} /> Refresh
        </button>
      }
    >
      {/* Top View Switcher */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 22, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setTab('sales')}
          className={`btn ${tab === 'sales' ? 'btn-primary' : 'btn-soft'}`}
        >
          <BarChart3 size={16} /> Sales &amp; Food Performance
        </button>
        <button
          type="button"
          onClick={() => setTab('mae')}
          className={`btn ${tab === 'mae' ? 'btn-accent' : 'btn-soft'}`}
        >
          <Target size={16} /> Waiting-Time Accuracy (MAE)
        </button>
      </div>

      <ErrorMessage message={error} onRetry={loadReports} />

      {loading ? (
        <LoadingSpinner label="Generating UniBite reports..." />
      ) : tab === 'sales' && analytics ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {['daily', 'weekly', 'monthly'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`btn btn-sm ${period === p ? 'btn-primary' : 'btn-soft'}`}
                  style={{ textTransform: 'capitalize' }}
                >
                  {p} Orders &amp; Sales
                </button>
              ))}
            </div>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', color: 'var(--text-700)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={includeSampleSales}
                onChange={(e) => setIncludeSampleSales(e.target.checked)}
              />
              Include explicitly tagged sample benchmark orders in charts
            </label>
          </div>

          <div className="grid-4">
            <div className="kpi-card">
              <span className="kpi-label">Total Orders</span>
              <div className="kpi-value">{analytics.overview.total_orders}</div>
              <div className="kpi-sub">{includeSampleSales ? 'Real + Sample Data' : 'Real Customer Orders Only'}</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Total Sales</span>
              <div className="kpi-value">{formatCurrency(analytics.overview.total_sales)}</div>
              <div className="kpi-sub">Excludes cancelled orders</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Completed Orders</span>
              <div className="kpi-value">{analytics.overview.completed_orders}</div>
              <div className="kpi-sub">{analytics.overview.cancelled_orders} cancelled</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Today&apos;s Revenue</span>
              <div className="kpi-value">{formatCurrency(analytics.overview.today_sales)}</div>
              <div className="kpi-sub">{analytics.overview.today_orders} order(s) today</div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid-2">
            <div className="card card-pad">
              <h3 className="display-font" style={{ margin: '0 0 16px', color: 'var(--green-900)', textTransform: 'capitalize' }}>
                {period} Revenue &amp; Order Volume
              </h3>
              {seriesData.length === 0 ? (
                <p style={{ color: 'var(--text-500)' }}>
                  No order records in this period yet. Place orders or toggle sample benchmark data to preview charts.
                </p>
              ) : (
                <div style={{ width: '100%', height: 290 }}>
                  <ResponsiveContainer>
                    <BarChart data={seriesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e6dfd3" />
                      <XAxis dataKey="period_label" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="revenue" name="Revenue ($)" fill="#143627" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="order_count" name="Orders" fill="#ea6a24" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="card card-pad">
              <h3 className="display-font" style={{ margin: '0 0 16px', color: 'var(--green-900)' }}>
                Order Status Breakdown
              </h3>
              {(analytics.status_stats || []).length === 0 ? (
                <p style={{ color: 'var(--text-500)' }}>No status statistics recorded yet.</p>
              ) : (
                <div style={{ width: '100%', height: 290 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={analytics.status_stats.map((s) => ({ name: s.status, value: Number(s.count) }))}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={95}
                        paddingAngle={3}
                      >
                        {analytics.status_stats.map((entry, idx) => (
                          <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Food Item Performance Table */}
          <div className="card card-pad">
            <h3 className="display-font" style={{ margin: '0 0 14px', color: 'var(--green-900)' }}>
              Food Item Performance &amp; Popularity
            </h3>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Food Item</th>
                    <th>Category</th>
                    <th>Unit Price</th>
                    <th>Units Sold</th>
                    <th>Orders</th>
                    <th>Total Revenue</th>
                    <th>Remaining Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {(analytics.food_performance || []).map((f) => (
                    <tr key={f.id}>
                      <td><strong>{f.name}</strong></td>
                      <td>{f.category_name}</td>
                      <td>{formatCurrency(f.price)}</td>
                      <td><strong>{f.units_sold}</strong></td>
                      <td>{f.order_appearances}</td>
                      <td><strong>{formatCurrency(f.total_revenue)}</strong></td>
                      <td>{f.stock_quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : maeData && maeReport ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Formula & Scope Banner */}
          <div className="card card-pad" style={{ background: 'var(--green-50)', borderColor: 'var(--green-100)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--green-900)', fontWeight: 700 }}>
                  <Info size={17} color="var(--orange-500)" /> Mean Absolute Error (MAE) Waiting-Time Evaluation
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-700)', marginTop: 4 }}>
                  <code>{maeData.formula}</code>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { key: 'real', label: `Real Orders (${maeData.real_summary.count})` },
                  { key: 'sample', label: `Sample Benchmark Data (${maeData.sample_summary.count})` },
                  { key: 'all', label: 'Combined View' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setMaeScope(opt.key)}
                    className={`btn btn-sm ${maeScope === opt.key ? 'btn-primary' : 'btn-soft'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {maeScope !== 'real' && (
              <div
                style={{
                  marginTop: 12,
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'var(--orange-100)',
                  color: 'var(--orange-600)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                Transparency Notice: {maeData.sample_summary.disclaimer}
              </div>
            )}
          </div>

          {/* MAE KPIs */}
          <div className="grid-4">
            <div className="kpi-card">
              <span className="kpi-label">Overall MAE</span>
              <div className="kpi-value" style={{ color: 'var(--orange-600)' }}>
                {maeReport.mae_minutes !== null ? `${maeReport.mae_minutes} min` : 'N/A'}
              </div>
              <div className="kpi-sub">Lower is more accurate</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Evaluated Orders</span>
              <div className="kpi-value">{maeReport.evaluated_orders_count}</div>
              <div className="kpi-sub">Sum |Error|: {maeReport.sum_absolute_error} min</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Avg Estimated vs Actual</span>
              <div className="kpi-value" style={{ fontSize: '1.35rem' }}>
                {maeReport.avg_estimated_wait !== null
                  ? `${maeReport.avg_estimated_wait}m / ${maeReport.avg_actual_wait}m`
                  : 'N/A'}
              </div>
              <div className="kpi-sub">Initial Est. vs Actual Wait</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Within ±2 Min Accuracy</span>
              <div className="kpi-value" style={{ color: 'var(--green-800)' }}>
                {maeReport.within_2min_accuracy_pct !== null ? `${maeReport.within_2min_accuracy_pct}%` : 'N/A'}
              </div>
              <div className="kpi-sub">Orders within 2 min of prediction</div>
            </div>
          </div>

          {/* Estimated vs Actual Chart */}
          {maeReport.records.length > 0 && (
            <div className="card card-pad">
              <h3 className="display-font" style={{ margin: '0 0 16px', color: 'var(--green-900)' }}>
                Estimated vs Actual Waiting Time (Minutes)
              </h3>
              <div style={{ width: '100%', height: 290 }}>
                <ResponsiveContainer>
                  <BarChart data={maeReport.records}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e6dfd3" />
                    <XAxis dataKey="order_number" tick={{ fontSize: 11 }} />
                    <YAxis unit="m" tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="initial_estimated_wait_minutes" name="Estimated Wait (min)" fill="#143627" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="actual_wait_time_minutes" name="Actual Wait (min)" fill="#ea6a24" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Detailed MAE Table */}
          <div className="card card-pad">
            <h3 className="display-font" style={{ margin: '0 0 14px', color: 'var(--green-900)' }}>
              Order-by-Order Waiting-Time Accuracy Breakdown
            </h3>
            {maeReport.records.length === 0 ? (
              <p style={{ color: 'var(--text-500)', margin: 0 }}>
                No completed real orders have been evaluated yet. Complete an order in Queue Management to record real waiting-time MAE, or switch to &ldquo;Sample Benchmark Data&rdquo; to inspect the sample evaluation dataset.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Data Source</th>
                      <th>Placed</th>
                      <th>Estimated Wait</th>
                      <th>Actual Wait</th>
                      <th>Absolute Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {maeReport.records.map((r) => (
                      <tr key={r.order_id}>
                        <td>
                          <strong>{r.order_number}</strong>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-500)' }}>{r.queue_number} · {r.student_name}</div>
                        </td>
                        <td>
                          <span className={`badge ${r.is_sample_data ? 'badge-orange' : 'badge-green'}`}>
                            {r.data_source_label}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.84rem' }}>{formatDateTime(r.placed_at)}</td>
                        <td>{r.initial_estimated_wait_minutes} min</td>
                        <td>{r.actual_wait_time_minutes} min</td>
                        <td>
                          <strong style={{ color: r.absolute_error_minutes <= 2 ? 'var(--green-800)' : 'var(--orange-600)' }}>
                            {r.absolute_error_minutes} min
                          </strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
