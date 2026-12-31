import React, { useEffect, useState, useCallback } from 'react';
import { Search, UserCheck, UserX } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import api, { formatCurrency, formatDateTime } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function ManageStudents() {
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toggleTarget, setToggleTarget] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      const res = await api.get(`/students/list.php?${params.toString()}`);
      setStudents(res.data.data.students || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(loadStudents, 200);
    return () => clearTimeout(t);
  }, [loadStudents]);

  const handleToggle = async () => {
    if (!toggleTarget) return;
    setUpdating(true);
    try {
      await api.post('/students/toggle-status.php', {
        id: toggleTarget.id,
        is_active: !toggleTarget.is_active,
      });
      showToast(
        `${toggleTarget.full_name} account ${toggleTarget.is_active ? 'deactivated' : 'activated'}.`
      );
      setToggleTarget(null);
      loadStudents();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <DashboardLayout
      role="admin"
      title="Student Management"
      subtitle="View registered campus students, order activity, and account access"
    >
      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <Search size={16} color="var(--text-400)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              className="form-input"
              style={{ paddingLeft: 38 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, student ID, department..."
            />
          </div>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 160 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Accounts</option>
            <option value="active">Active Only</option>
            <option value="inactive">Deactivated Only</option>
          </select>
        </div>
      </div>

      <ErrorMessage message={error} onRetry={loadStudents} />

      {loading ? (
        <LoadingSpinner label="Loading registered students..." />
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Student ID</th>
                  <th>Department &amp; Phone</th>
                  <th>Orders / Spent</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong style={{ color: 'var(--green-900)' }}>{s.full_name}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-500)' }}>{s.email}</div>
                    </td>
                    <td><span className="badge badge-neutral">{s.student_id || '—'}</span></td>
                    <td>
                      <div>{s.department || '—'}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-500)' }}>{s.phone || '—'}</div>
                    </td>
                    <td>
                      <strong>{s.total_orders}</strong> orders
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-500)' }}>{formatCurrency(s.total_spent)}</div>
                    </td>
                    <td style={{ fontSize: '0.84rem' }}>{formatDateTime(s.created_at)}</td>
                    <td><StatusBadge status={s.is_active ? 'active' : 'inactive'} /></td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setToggleTarget(s)}
                        className={`btn btn-sm ${s.is_active ? 'btn-soft' : 'btn-primary'}`}
                        style={s.is_active ? { color: '#b92b2b' } : {}}
                      >
                        {s.is_active ? <><UserX size={14} /> Deactivate</> : <><UserCheck size={14} /> Activate</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        title={toggleTarget?.is_active ? 'Deactivate Student Account?' : 'Activate Student Account?'}
        message={
          toggleTarget?.is_active
            ? `${toggleTarget.full_name} will be signed out immediately and unable to place new orders until reactivated.`
            : `${toggleTarget?.full_name} will regain access to UniBite.`
        }
        confirmLabel={toggleTarget?.is_active ? 'Deactivate' : 'Activate'}
        danger={Boolean(toggleTarget?.is_active)}
        loading={updating}
        onConfirm={handleToggle}
        onCancel={() => setToggleTarget(null)}
      />
    </DashboardLayout>
  );
}
