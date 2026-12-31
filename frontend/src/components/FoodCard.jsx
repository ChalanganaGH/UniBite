import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Plus, Sparkles, Flame, AlertTriangle } from 'lucide-react';
import { resolveImageUrl, formatCurrency } from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function FoodCard({ item }) {
  const { addItem } = useCart();
  const { user } = useAuth();
  const available = Boolean(item.is_available) && Number(item.stock_quantity) > 0;
  const lowStock = available && Number(item.stock_quantity) <= Number(item.low_stock_threshold || 10);

  return (
    <article className="food-card">
      <Link to={`/menu/${item.id}`} className="food-card-img-wrap">
        <img
          src={resolveImageUrl(item.image_url)}
          alt={item.name}
          className="food-card-img"
          loading="lazy"
        />
        <div className="food-card-badges">
          {Boolean(item.is_todays_special) && (
            <span className="badge" style={{ background: 'var(--orange-500)', color: '#fff' }}>
              <Sparkles size={12} /> Today&apos;s Special
            </span>
          )}
          {Boolean(item.is_popular) && (
            <span className="badge" style={{ background: 'var(--green-900)', color: '#fff' }}>
              <Flame size={12} /> Popular
            </span>
          )}
          {!available && (
            <span className="badge badge-red">Unavailable</span>
          )}
        </div>
      </Link>

      <div className="food-card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--green-700)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {item.category_name}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', color: 'var(--text-500)' }}>
            <Clock size={13} /> ~{item.prep_time_minutes} min
          </span>
        </div>

        <Link to={`/menu/${item.id}`}>
          <h3 style={{ margin: '2px 0 4px', fontSize: '1.05rem', color: 'var(--green-900)', lineHeight: 1.3 }}>
            {item.name}
          </h3>
        </Link>

        <p
          style={{
            margin: 0,
            fontSize: '0.86rem',
            color: 'var(--text-500)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            flex: 1,
          }}
        >
          {item.description}
        </p>

        {lowStock && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.76rem', color: 'var(--orange-600)', fontWeight: 600 }}>
            <AlertTriangle size={13} /> Only {item.stock_quantity} left today
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 12,
            marginTop: 6,
            borderTop: '1px solid var(--border)',
          }}
        >
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--green-900)' }}>
            {formatCurrency(item.price)}
          </span>

          {user?.role === 'admin' ? (
            <Link to={`/menu/${item.id}`} className="btn btn-soft btn-sm">
              View Item
            </Link>
          ) : (
            <button
              type="button"
              disabled={!available}
              onClick={() => addItem(item, 1)}
              className={`btn btn-sm ${available ? 'btn-accent' : 'btn-soft'}`}
            >
              <Plus size={15} /> {available ? 'Add to Cart' : 'Sold Out'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
