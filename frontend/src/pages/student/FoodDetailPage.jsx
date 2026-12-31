import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Plus, Minus, ShoppingBag, Sparkles, Flame, Package } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import api, { resolveImageUrl, formatCurrency } from '../../api/client';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function FoodDetailPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/food/detail.php?id=${id}`)
      .then((res) => setItem(res.data.data.item))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const available = item && item.is_available && item.stock_quantity > 0;

  return (
    <div>
      <Navbar />
      <div className="container" style={{ paddingTop: 32 }}>
        <Link to="/menu" className="btn btn-soft btn-sm" style={{ marginBottom: 22 }}>
          <ArrowLeft size={15} /> Back to Menu
        </Link>

        <ErrorMessage message={error} />

        {loading ? (
          <LoadingSpinner label="Loading dish details..." />
        ) : item ? (
          <div className="card card-pad">
            <div className="grid-2" style={{ gap: 34, alignItems: 'center' }}>
              <div style={{ borderRadius: 18, overflow: 'hidden', aspectRatio: '4 / 3', background: 'var(--cream-100)' }}>
                <img
                  src={resolveImageUrl(item.image_url)}
                  alt={item.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  <span className="badge badge-green">{item.category_name}</span>
                  {item.is_todays_special && (
                    <span className="badge badge-orange"><Sparkles size={12} /> Today&apos;s Special</span>
                  )}
                  {item.is_popular && (
                    <span className="badge" style={{ background: 'var(--green-900)', color: '#fff' }}>
                      <Flame size={12} /> Popular
                    </span>
                  )}
                  {!available && <span className="badge badge-red">Currently Unavailable</span>}
                </div>

                <h1 className="display-font" style={{ margin: '0 0 12px', color: 'var(--green-900)', fontSize: '2.1rem' }}>
                  {item.name}
                </h1>
                <p style={{ color: 'var(--text-500)', fontSize: '1rem', lineHeight: 1.65, marginBottom: 20 }}>
                  {item.description}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, padding: '14px 16px', background: 'var(--cream-50)', borderRadius: 14, marginBottom: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                    <Clock size={17} color="var(--orange-500)" />
                    <span>Prep Time: <strong>~{item.prep_time_minutes} min</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                    <Package size={17} color="var(--green-700)" />
                    <span>In Stock: <strong>{item.stock_quantity}</strong></span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                  <div className="display-font" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--green-900)' }}>
                    {formatCurrency(item.price)}
                  </div>

                  {user?.role !== 'admin' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', border: '1.5px solid var(--border-strong)', borderRadius: 12, background: '#fff' }}>
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          className="btn btn-sm"
                          style={{ background: 'none' }}
                        >
                          <Minus size={15} />
                        </button>
                        <span style={{ padding: '0 12px', fontWeight: 700 }}>{qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.min(Math.min(20, item.stock_quantity || 1), q + 1))}
                          className="btn btn-sm"
                          style={{ background: 'none' }}
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={!available}
                        onClick={() => addItem(item, qty)}
                        className="btn btn-accent btn-lg"
                      >
                        <ShoppingBag size={18} /> {available ? 'Add to Cart' : 'Unavailable'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
      <Footer />
    </div>
  );
}
