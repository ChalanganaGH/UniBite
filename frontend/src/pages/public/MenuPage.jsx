import React, { useEffect, useState, useCallback } from 'react';
import { Search, SlidersHorizontal, Sparkles, Flame, Utensils } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FoodCard from '../../components/FoodCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import api from '../../api/client';

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('featured');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlySpecial, setOnlySpecial] = useState(false);
  const [onlyPopular, setOnlyPopular] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (categoryId) params.set('category_id', categoryId);
      if (sort) params.set('sort', sort);
      if (onlyAvailable) params.set('available', '1');
      if (onlySpecial) params.set('special', '1');
      if (onlyPopular) params.set('popular', '1');

      const [catRes, foodRes] = await Promise.all([
        api.get('/categories/list.php'),
        api.get(`/food/list.php?${params.toString()}`),
      ]);
      setCategories(catRes.data.data.categories || []);
      setItems(foodRes.data.data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, sort, onlyAvailable, onlySpecial, onlyPopular]);

  useEffect(() => {
    const t = setTimeout(loadData, 200);
    return () => clearTimeout(t);
  }, [loadData]);

  return (
    <div>
      <Navbar />

      <section
        style={{
          background: 'linear-gradient(135deg, var(--green-900) 0%, var(--green-800) 100%)',
          color: '#fff',
          padding: '44px 0',
        }}
      >
        <div className="container">
          <span className="badge" style={{ background: 'rgba(234,106,36,0.22)', color: '#ffb084', marginBottom: 10 }}>
            Fresh Campus Kitchen
          </span>
          <h1 className="display-font" style={{ margin: '6px 0 8px', fontSize: 'clamp(2rem, 3.5vw, 2.8rem)' }}>
            Explore the UniBite Menu
          </h1>
          <p style={{ margin: 0, color: '#c4dad0', maxWidth: 620 }}>
            Search by dish, filter by category or Today&apos;s Specials, and check live preparation
            times before you order.
          </p>
        </div>
      </section>

      <div className="container" style={{ paddingTop: 30 }}>
        {/* Filter Bar */}
        <div className="card card-pad" style={{ marginBottom: 26 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 14,
              alignItems: 'center',
            }}
          >
            <div style={{ position: 'relative' }}>
              <Search
                size={17}
                color="var(--text-400)"
                style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes, ingredients..."
                className="form-input"
                style={{ paddingLeft: 40 }}
              />
            </div>

            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="form-select"
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.food_count})
                </option>
              ))}
            </select>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SlidersHorizontal size={16} color="var(--text-500)" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="form-select"
                aria-label="Sort food items"
              >
                <option value="featured">Sort: Featured &amp; Specials</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="prep_asc">Fastest Prep Time</option>
                <option value="name_asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
            <button
              type="button"
              onClick={() => setOnlySpecial((v) => !v)}
              className={`btn btn-sm ${onlySpecial ? 'btn-accent' : 'btn-soft'}`}
            >
              <Sparkles size={14} /> Today&apos;s Specials
            </button>
            <button
              type="button"
              onClick={() => setOnlyPopular((v) => !v)}
              className={`btn btn-sm ${onlyPopular ? 'btn-primary' : 'btn-soft'}`}
            >
              <Flame size={14} /> Popular Picks
            </button>
            <button
              type="button"
              onClick={() => setOnlyAvailable((v) => !v)}
              className={`btn btn-sm ${onlyAvailable ? 'btn-primary' : 'btn-soft'}`}
            >
              Available Only
            </button>
            {(search || categoryId || onlySpecial || onlyPopular || onlyAvailable) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategoryId('');
                  setOnlySpecial(false);
                  setOnlyPopular(false);
                  setOnlyAvailable(false);
                  setSort('featured');
                }}
                className="btn btn-sm btn-soft"
                style={{ color: 'var(--orange-600)' }}
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        <ErrorMessage message={error} onRetry={loadData} />

        {loading ? (
          <LoadingSpinner label="Fetching menu items..." />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Utensils}
            title="No dishes match your filters"
            description="Try clearing a filter or searching for another campus favorite."
          />
        ) : (
          <>
            <div style={{ marginBottom: 16, fontSize: '0.9rem', color: 'var(--text-500)', fontWeight: 500 }}>
              Showing <strong>{items.length}</strong> menu item{items.length === 1 ? '' : 's'}
            </div>
            <div className="grid-3">
              {items.map((item) => (
                <FoodCard key={item.id} item={item} />
              ))}
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
