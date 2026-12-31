import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Upload, Search } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import api, { resolveImageUrl, formatCurrency } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const EMPTY_FORM = {
  id: null,
  name: '',
  description: '',
  category_id: '',
  supplier_id: '',
  price: '',
  prep_time_minutes: '5',
  stock_quantity: '30',
  low_stock_threshold: '10',
  is_available: true,
  is_popular: false,
  is_todays_special: false,
  image_url: '',
};

export default function ManageFood() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const [fRes, cRes, sRes] = await Promise.all([
        api.get(`/food/list.php${qs}`),
        api.get('/categories/list.php'),
        api.get('/suppliers/list.php'),
      ]);
      setItems(fRes.data.data.items || []);
      setCategories(cRes.data.data.categories || []);
      setSuppliers(sRes.data.data.suppliers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(loadAll, 200);
    return () => clearTimeout(t);
  }, [loadAll]);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setForm({
      id: item.id,
      name: item.name,
      description: item.description,
      category_id: String(item.category_id),
      supplier_id: item.supplier_id ? String(item.supplier_id) : '',
      price: String(item.price),
      prep_time_minutes: String(item.prep_time_minutes),
      stock_quantity: String(item.stock_quantity),
      low_stock_threshold: String(item.low_stock_threshold || 10),
      is_available: Boolean(item.is_available),
      is_popular: Boolean(item.is_popular),
      is_todays_special: Boolean(item.is_todays_special),
      image_url: item.image_url || '',
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      if (form.id) fd.append('id', String(form.id));
      fd.append('name', form.name);
      fd.append('description', form.description);
      fd.append('category_id', form.category_id);
      fd.append('supplier_id', form.supplier_id);
      fd.append('price', form.price);
      fd.append('prep_time_minutes', form.prep_time_minutes);
      fd.append('stock_quantity', form.stock_quantity);
      fd.append('low_stock_threshold', form.low_stock_threshold);
      fd.append('is_available', form.is_available ? '1' : '0');
      fd.append('is_popular', form.is_popular ? '1' : '0');
      fd.append('is_todays_special', form.is_todays_special ? '1' : '0');
      if (form.image_url) fd.append('image_url', form.image_url);
      if (imageFile) fd.append('image', imageFile);

      const endpoint = form.id ? '/food/update.php' : '/food/create.php';
      await api.post(endpoint, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast(form.id ? 'Food item updated.' : 'New food item added to menu!');
      setModalOpen(false);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const quickToggleAvailability = async (item) => {
    try {
      await api.post('/food/update.php', { id: item.id, is_available: !item.is_available });
      showToast(`${item.name} marked ${!item.is_available ? 'Available' : 'Unavailable'}.`);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.post('/food/delete.php', { id: deleteTarget.id });
      showToast(`"${deleteTarget.name}" removed from menu.`);
      setDeleteTarget(null);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      role="admin"
      title="Food Menu Management"
      subtitle="Add dishes, upload images, adjust prices, prep times, stock, and supplier links"
      actions={
        <button type="button" onClick={openCreate} className="btn btn-accent btn-sm">
          <Plus size={16} /> Add Food Item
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
            placeholder="Search menu items..."
          />
        </div>
      </div>

      <ErrorMessage message={error} onRetry={loadAll} />

      {loading ? (
        <LoadingSpinner label="Loading menu catalog..." />
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Category &amp; Supplier</th>
                  <th>Price</th>
                  <th>Prep</th>
                  <th>Stock</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img
                          src={resolveImageUrl(item.image_url)}
                          alt={item.name}
                          style={{ width: 54, height: 44, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div>
                          <strong style={{ color: 'var(--green-900)' }}>{item.name}</strong>
                          <div style={{ display: 'flex', gap: 5, marginTop: 3 }}>
                            {item.is_todays_special && <span className="badge badge-orange">Special</span>}
                            {item.is_popular && <span className="badge badge-green">Popular</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>{item.category_name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-500)' }}>{item.supplier_name || 'In-house kitchen'}</div>
                    </td>
                    <td><strong>{formatCurrency(item.price)}</strong></td>
                    <td>{item.prep_time_minutes} min</td>
                    <td>
                      <span className={`badge ${item.stock_quantity === 0 ? 'badge-red' : item.is_low_stock ? 'badge-orange' : 'badge-neutral'}`}>
                        {item.stock_quantity} units
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => quickToggleAvailability(item)}
                        className={`btn btn-sm ${item.is_available ? 'btn-primary' : 'btn-soft'}`}
                      >
                        {item.is_available ? 'Available' : 'Unavailable'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" onClick={() => openEdit(item)} className="icon-btn" title="Edit">
                          <Pencil size={15} />
                        </button>
                        <button type="button" onClick={() => setDeleteTarget(item)} className="icon-btn" style={{ color: '#b92b2b' }} title="Delete">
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-box" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 className="display-font" style={{ margin: 0, color: 'var(--green-900)' }}>
                {form.id ? 'Edit Food Item' : 'Add New Food Item'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="icon-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Food Name *</label>
                <input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-textarea" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>

              <div className="grid-2" style={{ gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="form-select" required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                    <option value="">Select category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Supplier</label>
                  <select className="form-select" value={form.supplier_id} onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}>
                    <option value="">In-house / Unassigned</option>
                    {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid-3" style={{ gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Price ($) *</label>
                  <input type="number" step="0.01" min="0.50" required className="form-input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Prep Time (min) *</label>
                  <input type="number" min="1" max="120" required className="form-input" value={form.prep_time_minutes} onChange={(e) => setForm({ ...form, prep_time_minutes: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock Qty *</label>
                  <input type="number" min="0" required className="form-input" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Upload Food Image (JPG/PNG/WEBP, max 5MB)</label>
                <label className="btn btn-soft btn-sm" style={{ width: 'fit-content' }}>
                  <Upload size={15} /> {imageFile ? imageFile.name : 'Choose Image File'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    style={{ display: 'none' }}
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginBottom: 20 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.9rem' }}>
                  <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} />
                  Available on Menu
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.9rem' }}>
                  <input type="checkbox" checked={form.is_popular} onChange={(e) => setForm({ ...form, is_popular: e.target.checked })} />
                  Popular Item
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.9rem' }}>
                  <input type="checkbox" checked={form.is_todays_special} onChange={(e) => setForm({ ...form, is_todays_special: e.target.checked })} />
                  Today&apos;s Special
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-soft">Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-accent">
                  {saving ? 'Saving...' : form.id ? 'Update Food Item' : 'Create Food Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Food Item?"
        message={`Are you sure you want to remove "${deleteTarget?.name}" from the menu? Historical orders will stay intact.`}
        confirmLabel="Delete Item"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
