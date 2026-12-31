import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, Clock, ArrowRight, AlertTriangle } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import Navbar from '../../components/Navbar';
import EmptyState from '../../components/EmptyState';
import api, { resolveImageUrl, formatCurrency } from '../../api/client';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function CartPage() {
  const { user } = useAuth();
  const { items, subtotal, hasUnavailable, updateQuantity, removeItem, syncWithLatestMenu } = useCart();
  const navigate = useNavigate();
  const [estimate, setEstimate] = useState(null);

  useEffect(() => {
    // Validate live menu availability & stock from MySQL
    api
      .get('/food/list.php')
      .then((res) => syncWithLatestMenu(res.data.data.items || []))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (items.length === 0) {
      setEstimate(null);
      return;
    }
    api
      .post('/queue/estimate.php', {
        items: items.map((i) => ({ food_item_id: i.id, quantity: i.quantity })),
      })
      .then((res) => setEstimate(res.data.data))
      .catch(() => {});
  }, [items]);

  const content = (
    <div style={{ maxWidth: 1080, margin: '0 auto' }}>
      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your UniBite cart is empty"
          description="Browse freshly prepared campus bowls, burgers, wraps, and drinks to start an order."
          action={
            <Link to="/menu" className="btn btn-accent">
              Browse Food Menu <ArrowRight size={16} />
            </Link>
          }
        />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 24,
            alignItems: 'start',
          }}
        >
          {/* Cart Items */}
          <div className="card card-pad" style={{ gridColumn: 'span 1' }}>
            <h2 className="display-font" style={{ margin: '0 0 18px', color: 'var(--green-900)' }}>
              Your Items ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>

            {hasUnavailable && (
              <div
                style={{
                  background: 'var(--status-cancelled-bg)',
                  color: 'var(--status-cancelled-text)',
                  padding: '12px 14px',
                  borderRadius: 12,
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 16,
                }}
              >
                <AlertTriangle size={17} /> Some items are unavailable or exceed remaining stock. Please adjust before checkout.
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    gap: 14,
                    paddingBottom: 14,
                    borderBottom: '1px solid var(--border)',
                    alignItems: 'center',
                  }}
                >
                  <img
                    src={resolveImageUrl(item.image_url)}
                    alt={item.name}
                    style={{ width: 74, height: 64, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ color: 'var(--green-900)', display: 'block' }}>{item.name}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-500)' }}>
                      {formatCurrency(item.price)} each · ~{item.prep_time_minutes} min prep
                    </div>
                    {item.unavailable && (
                      <span className="badge badge-red" style={{ marginTop: 4 }}>Unavailable — please remove</span>
                    )}
                    {item.exceedsStock && (
                      <span className="badge badge-orange" style={{ marginTop: 4 }}>
                        Only {item.stock_quantity} left in stock
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border-strong)', borderRadius: 10 }}>
                      <button type="button" onClick={() => updateQuantity(item.id, -1)} className="btn btn-sm" style={{ background: 'none', padding: '5px 8px' }}>
                        <Minus size={14} />
                      </button>
                      <span style={{ padding: '0 8px', fontWeight: 700, fontSize: '0.9rem' }}>{item.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(item.id, 1)} className="btn btn-sm" style={{ background: 'none', padding: '5px 8px' }}>
                        <Plus size={14} />
                      </button>
                    </div>
                    <strong style={{ minWidth: 64, textAlign: 'right', color: 'var(--green-900)' }}>
                      {formatCurrency(item.price * item.quantity)}
                    </strong>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="icon-btn"
                      style={{ width: 34, height: 34, color: '#b92b2b' }}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary & Live Queue Estimate */}
          <div className="card card-pad" style={{ position: 'sticky', top: 90 }}>
            <h3 className="display-font" style={{ margin: '0 0 16px', color: 'var(--green-900)' }}>
              Order Summary
            </h3>

            {estimate && (
              <div
                style={{
                  background: 'var(--green-50)',
                  border: '1px solid var(--green-100)',
                  borderRadius: 14,
                  padding: '14px 16px',
                  marginBottom: 18,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--green-800)', fontWeight: 700, fontSize: '0.86rem' }}>
                  <Clock size={16} color="var(--orange-500)" /> Live FIFO Queue Estimate
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.88rem' }}>
                  <span style={{ color: 'var(--text-500)' }}>Orders ahead in queue:</span>
                  <strong>{estimate.active_orders_ahead} ({estimate.kitchen_status})</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: '0.88rem' }}>
                  <span style={{ color: 'var(--text-500)' }}>Your order prep time:</span>
                  <strong>~{estimate.order_prep_minutes} min</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, paddingTop: 8, borderTop: '1px dashed var(--border-strong)', fontSize: '0.96rem' }}>
                  <span style={{ fontWeight: 700, color: 'var(--green-900)' }}>Est. Total Wait:</span>
                  <strong style={{ color: 'var(--orange-600)' }}>~{estimate.estimated_wait_minutes} mins</strong>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.94rem' }}>
              <span style={{ color: 'var(--text-500)' }}>Subtotal</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14, fontSize: '0.94rem' }}>
              <span style={{ color: 'var(--text-500)' }}>Campus Pickup Fee</span>
              <strong style={{ color: 'var(--green-700)' }}>Free</strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 14,
                borderTop: '1.5px solid var(--border)',
                marginBottom: 20,
                fontSize: '1.15rem',
              }}
            >
              <strong>Total</strong>
              <strong className="display-font" style={{ color: 'var(--green-900)', fontSize: '1.35rem' }}>
                {formatCurrency(subtotal)}
              </strong>
            </div>

            {user?.role === 'student' ? (
              <button
                type="button"
                disabled={hasUnavailable}
                onClick={() => navigate('/student/checkout')}
                className="btn btn-accent"
                style={{ width: '100%' }}
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>
            ) : (
              <Link to="/login" state={{ from: { pathname: '/student/checkout' } }} className="btn btn-primary" style={{ width: '100%' }}>
                Sign In as Student to Checkout <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );

  if (user?.role === 'student') {
    return (
      <DashboardLayout role="student" title="Shopping Cart" subtitle="Review items and live canteen wait times">
        {content}
      </DashboardLayout>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="container" style={{ paddingTop: 36, paddingBottom: 60 }}>{content}</div>
    </div>
  );
}
