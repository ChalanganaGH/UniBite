import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

const EMPTY = {
  id: null,
  name: '',
  contact_person: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
  status: 'active',
};

export default function ManageSuppliers() {
  const { showToast } = useToast();
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSuppliers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const res = await api.get(`/suppliers/list.php${qs}`);
      setSuppliers(res.data.data.suppliers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(loadSuppliers, 200);
    return () => clearTimeout(t);
  }, [loadSuppliers]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (form.id) {
        await api.put('/suppliers/update.php', form);
        showToast('Supplier details updated.');
      } else {
        await api.post('/suppliers/create.php', form);
        showToast('New supplier added.');
      }
      setModalOpen(false);
      loadSuppliers();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.post('/suppliers/delete.php', { id: deleteTarget.id, force: true });
      showToast(`Supplier "${deleteTarget.name}" removed.`);
      setDeleteTarget(null);
      loadSuppliers();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      role="admin"
      title="Supplier Management"
      subtitle="Manage canteen vendors and ingredient suppliers (Admin-managed, no separate login portal)"
      actions={
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY);
            setModalOpen(true);
          }}
          className="btn btn-accent btn-sm"
        >
          <Plus size={16} /> Add Supplier
        </button>
      }
    >
      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <div style={{ position: 'relative', maxWidth: 400 }}>
          <Search size={16} color="var(--text-400)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            className="form-input"
            style={{ paddingLeft: 38 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search suppliers by name, contact, email..."
          />
        </div>
      </div>

      <ErrorMessage message={error} onRetry={loadSuppliers} />

      {loading ? (
        <LoadingSpinner label="Loading canteen suppliers..." />
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Contact Person</th>
                  <th>Phone &amp; Email</th>
                  <th>Linked Menu Items</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong style={{ color: 'var(--green-900)' }}>{s.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-500)' }}>{s.address || '—'}</div>
                    </td>
                    <td>{s.contact_person || '—'}</td>
                    <td>
                      <div>{s.phone}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-500)' }}>{s.email || '—'}</div>
                    </td>
                    <td><span className="badge badge-green">{s.food_item_count} item(s)</span></td>
                    <td><StatusBadge status={s.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => {
                            setForm({
                              id: s.id,
                              name: s.name,
                              contact_person: s.contact_person || '',
                              phone: s.phone,
                              email: s.email || '',
                              address: s.address || '',
                              notes: s.notes || '',
                              status: s.status,
                            });
                            setModalOpen(true);
                          }}
                          className="icon-btn"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          className="icon-btn"
                          style={{ color: '#b92b2b' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 className="display-font" style={{ margin: 0, color: 'var(--green-900)' }}>
                {form.id ? 'Edit Supplier' : 'Add Canteen Supplier'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="icon-btn"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Supplier Name *</label>
                <input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="grid-2" style={{ gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Contact Person</label>
                  <input className="form-input" value={form.contact_person} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone *</label>
                  <input className="form-input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div className="grid-2" style={{ gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <input className="form-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-textarea" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-soft">Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-accent">
                  {saving ? 'Saving...' : 'Save Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Supplier?"
        message={`Delete "${deleteTarget?.name}"? Any associated food items (${deleteTarget?.food_item_count || 0}) will be detached safely without deleting the menu items.`}
        confirmLabel="Delete Supplier"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
