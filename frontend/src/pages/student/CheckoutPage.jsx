import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, Hash, ArrowRight, Utensils, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import ErrorMessage from '../../components/ErrorMessage';
import api, { formatCurrency } from '../../api/client';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function CheckoutPage() {
  const { items, subtotal, hasUnavailable, clearCart } = useCart();
  const { user, refreshMe } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [notes, setNotes] = useState('');
  const [estimate, setEstimate] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (items.length === 0 && !confirmedOrder) {
      navigate('/student/cart');
      return;
    }
    if (items.length > 0) {
      api
        .post('/queue/estimate.php', {
          items: items.map((i) => ({ food_item_id: i.id, quantity: i.quantity })),
        })
        .then((res) => setEstimate(res.data.data))
        .catch(() => {});
    }
  }, [items, confirmedOrder, navigate]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    setError('');
    try {
      const res = await api.post('/orders/create.php', {
        items: items.map((i) => ({ food_item_id: i.id, quantity: i.quantity })),
        notes,
      });
      const created = res.data.data.order;
      setConfirmedOrder(created);
      clearCart();
      refreshMe();
      showToast(`Order ${created.order_number} placed! Queue #${created.queue_number}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <DashboardLayout role="student" title="Checkout" subtitle="Confirm your campus canteen pickup order">
      {confirmedOrder ? (
        <div className="card card-pad" style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: '50%',
              background: 'var(--status-ready-bg)',
              color: 'var(--status-ready-text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <CheckCircle2 size={36} />
          </div>
          <h2 className="display-font" style={{ margin: '0 0 8px', color: 'var(--green-900)', fontSize: '1.9rem' }}>
            Order Confirmed in Queue!
          </h2>
          <p style={{ color: 'var(--text-500)', margin: '0 0 24px' }}>
            Your order has been sent to the UniBite kitchen. Pay at the campus pickup counter when collecting.
          </p>

          <div
            className="grid-3"
            style={{
              background: 'var(--cream-50)',
              borderRadius: 16,
              padding: 18,
              marginBottom: 24,
              border: '1px solid var(--border)',
            }}
          >
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-500)', textTransform: 'uppercase' }}>
                Order Number
              </div>
              <div style={{ fontWeight: 800, color: 'var(--green-900)', fontSize: '1.05rem', marginTop: 4 }}>
                {confirmedOrder.order_number}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-500)', textTransform: 'uppercase' }}>
                Queue Ticket
              </div>
              <div style={{ fontWeight: 800, color: 'var(--orange-600)', fontSize: '1.3rem', marginTop: 2 }}>
                <Hash size={16} style={{ verticalAlign: 'middle' }} /> {confirmedOrder.queue_number}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-500)', textTransform: 'uppercase' }}>
                Est. Wait Time
              </div>
              <div style={{ fontWeight: 800, color: 'var(--green-900)', fontSize: '1.15rem', marginTop: 4 }}>
                ~{confirmedOrder.estimated_wait_minutes} min (Pos #{confirmedOrder.queue_position})
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to={`/student/track/${confirmedOrder.id}`} className="btn btn-accent btn-lg">
              Track Live Queue <ArrowRight size={17} />
            </Link>
            <Link to="/student/dashboard" className="btn btn-soft btn-lg">
              Back to Dashboard
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handlePlaceOrder} style={{ maxWidth: 920, margin: '0 auto' }}>
          <ErrorMessage message={error} />
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card card-pad">
              <h2 className="display-font" style={{ margin: '0 0 16px', color: 'var(--green-900)' }}>
                Pickup Details
              </h2>
              <div style={{ background: 'var(--cream-50)', padding: 16, borderRadius: 12, marginBottom: 18, fontSize: '0.9rem' }}>
                <div><strong>Student:</strong> {user?.full_name}</div>
                <div><strong>Student ID:</strong> {user?.student_id || '—'}</div>
                <div><strong>Pickup Counter:</strong> Student Union Commons — UniBite Counter</div>
                <div><strong>Settlement:</strong> Pay at Canteen Pickup Counter (No online payment required)</div>
              </div>

              <div className="form-group">
                <label className="form-label">Special Kitchen Notes (Optional)</label>
                <textarea
                  className="form-textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., No onions, extra sauce on the side..."
                  maxLength={500}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: 'var(--text-500)' }}>
                <ShieldCheck size={16} color="var(--green-700)" />
                Your order will receive a live FIFO queue number immediately upon confirmation.
              </div>
            </div>

            <div className="card card-pad">
              <h2 className="display-font" style={{ margin: '0 0 16px', color: 'var(--green-900)' }}>
                Order Review
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                {items.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem' }}>
                    <span>
                      <strong>{item.quantity}×</strong> {item.name}
                    </span>
                    <strong>{formatCurrency(item.price * item.quantity)}</strong>
                  </div>
                ))}
              </div>

              {estimate && (
                <div style={{ background: 'var(--orange-50)', border: '1px solid var(--orange-100)', padding: '12px 14px', borderRadius: 12, marginBottom: 16, fontSize: '0.88rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--orange-600)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={15} /> Estimated Waiting Time: ~{estimate.estimated_wait_minutes} mins
                  </div>
                  <div style={{ color: 'var(--text-500)', marginTop: 3 }}>
                    Expected Queue Position: <strong>#{estimate.next_queue_position}</strong> ({estimate.active_orders_ahead} ahead)
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 14, borderTop: '1.5px solid var(--border)', marginBottom: 20 }}>
                <strong style={{ fontSize: '1.08rem' }}>Total Payable at Counter</strong>
                <strong className="display-font" style={{ fontSize: '1.4rem', color: 'var(--green-900)' }}>
                  {formatCurrency(subtotal)}
                </strong>
              </div>

              <button
                type="submit"
                disabled={placing || hasUnavailable || items.length === 0}
                className="btn btn-accent btn-lg"
                style={{ width: '100%' }}
              >
                <Utensils size={17} /> {placing ? 'Placing Order...' : 'Confirm & Join Queue'}
              </button>
            </div>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
