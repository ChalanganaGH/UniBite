import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  ListOrdered,
  Sparkles,
  BellRing,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  ChefHat,
  Timer,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FoodCard from '../../components/FoodCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../api/client';

export default function HomePage() {
  const [featuredFood, setFeaturedFood] = useState([]);
  const [queueSummary, setQueueSummary] = useState(null);
  const [loadingMenu, setLoadingMenu] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/food/list.php?available=1'),
      api.get('/queue/summary.php').catch(() => null),
    ])
      .then(([foodRes, qRes]) => {
        if (!active) return;
        const items = foodRes.data?.data?.items || [];
        setFeaturedFood(items.slice(0, 6));
        if (qRes?.data?.data) setQueueSummary(qRes.data.data);
      })
      .catch(() => {})
      .finally(() => active && setLoadingMenu(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <Navbar />

      {/* 1. HERO SECTION */}
      <section
        style={{
          background:
            'radial-gradient(circle at 85% 20%, rgba(234, 106, 36, 0.12), transparent 46%), linear-gradient(180deg, #faf5ec 0%, var(--cream-50) 100%)',
          padding: '56px 0 76px',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 44,
            alignItems: 'center',
          }}
        >
          <div>
            <span className="section-eyebrow">
              <Sparkles size={14} /> Smart University Canteen Platform
            </span>
            <h1
              className="display-font"
              style={{
                fontSize: 'clamp(2.4rem, 4.6vw, 3.65rem)',
                lineHeight: 1.08,
                color: 'var(--green-900)',
                margin: '18px 0 18px',
              }}
            >
              A Smarter Way to Order.{' '}
              <span style={{ color: 'var(--orange-500)' }}>Less Waiting,</span> More Living.
            </h1>
            <p
              style={{
                fontSize: '1.08rem',
                color: 'var(--text-500)',
                lineHeight: 1.65,
                margin: '0 0 28px',
                maxWidth: 540,
              }}
            >
              UniBite connects university students directly to the campus canteen kitchen with
              real-time FIFO queue numbers, transparent waiting-time predictions, and instant
              pickup alerts — so you never waste a lecture break standing in line.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 32 }}>
              <Link to="/register" className="btn btn-accent btn-lg">
                Get Started <ArrowRight size={18} />
              </Link>
              <Link to="/menu" className="btn btn-outline btn-lg">
                Explore Menu
              </Link>
            </div>

            {/* Live Canteen Queue Status Pill */}
            <div
              style={{
                display: 'inline-flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 18,
                background: '#fff',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: '14px 20px',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: '#198754',
                    boxShadow: '0 0 0 4px rgba(25,135,84,0.18)',
                  }}
                />
                <div>
                  <div style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-500)', textTransform: 'uppercase' }}>
                    Live Kitchen Queue
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--green-900)', fontSize: '0.96rem' }}>
                    {queueSummary
                      ? `${queueSummary.active_queue_length} active order${queueSummary.active_queue_length === 1 ? '' : 's'} · ${queueSummary.kitchen_status}`
                      : 'Canteen Open & Ready'}
                  </div>
                </div>
              </div>
              <div style={{ width: 1, height: 30, background: 'var(--border)' }} />
              <div>
                <div style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-500)', textTransform: 'uppercase' }}>
                  Est. New Order Wait
                </div>
                <div style={{ fontWeight: 800, color: 'var(--orange-600)', fontSize: '0.96rem' }}>
                  ~{queueSummary ? queueSummary.avg_new_order_wait_min : 5} mins
                </div>
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div style={{ position: 'relative' }}>
            <div
              style={{
                borderRadius: 28,
                overflow: 'hidden',
                boxShadow: 'var(--shadow-lg)',
                border: '6px solid #fff',
                aspectRatio: '16 / 11',
                background: 'var(--green-900)',
              }}
            >
              <img
                src="/images/hero-canteen.jpg"
                alt="Freshly prepared UniBite campus canteen meals"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                bottom: -18,
                left: 20,
                background: 'var(--green-900)',
                color: '#fff',
                borderRadius: 16,
                padding: '14px 18px',
                boxShadow: 'var(--shadow-lg)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: 'var(--orange-500)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ListOrdered size={20} color="#fff" />
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#b7d0c3', textTransform: 'uppercase', fontWeight: 700 }}>
                  Fair FIFO Queue
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                  {queueSummary?.now_serving ? `Now Serving ${queueSummary.now_serving}` : 'Instant Queue Ticket'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS */}
      <section style={{ padding: '78px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 46 }}>
            <span className="section-eyebrow">How It Works</span>
            <h2 className="section-title">From Lecture Hall to Pickup Counter in 4 Steps</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Order before your break begins and walk straight to the counter when your meal is hot
              and ready.
            </p>
          </div>

          <div className="grid-4">
            {[
              {
                step: '01',
                icon: Utensils,
                title: 'Browse Live Menu',
                desc: 'Explore freshly prepared campus bowls, burgers, pasta, snacks, and cold brews with live availability.',
              },
              {
                step: '02',
                icon: Smartphone,
                title: 'Place Pickup Order',
                desc: 'Add your favorites to the cart, preview your estimated wait time, and confirm your canteen order.',
              },
              {
                step: '03',
                icon: ListOrdered,
                title: 'Track FIFO Queue',
                desc: 'Receive a unique daily queue number (e.g., Q-014) and watch your live position and countdown update automatically.',
              },
              {
                step: '04',
                icon: BellRing,
                title: 'Grab & Enjoy',
                desc: 'Get an instant in-app alert the moment your order is Ready for Pickup — skip the crowd completely.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card card-pad" style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div className="kpi-icon orange">
                      <Icon size={20} />
                    </div>
                    <span className="display-font" style={{ fontSize: '1.6rem', color: 'var(--cream-200)', fontWeight: 700 }}>
                      {item.step}
                    </span>
                  </div>
                  <h3 style={{ margin: '0 0 8px', color: 'var(--green-900)', fontSize: '1.08rem' }}>{item.title}</h3>
                  <p style={{ margin: 0, color: 'var(--text-500)', fontSize: '0.9rem' }}>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. ATTRACTIVE FOOD MENU PREVIEW */}
      <section style={{ padding: '74px 0', background: 'var(--cream-100)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 34 }}>
            <div>
              <span className="section-eyebrow">Campus Favorites</span>
              <h2 className="section-title" style={{ marginBottom: 6 }}>Fresh From Today&apos;s Canteen Menu</h2>
              <p className="section-subtitle">
                Every dish shows real-time kitchen availability and preparation time straight from our database.
              </p>
            </div>
            <Link to="/menu" className="btn btn-primary">
              View Full Menu <ArrowRight size={16} />
            </Link>
          </div>

          {loadingMenu ? (
            <LoadingSpinner label="Loading campus menu..." />
          ) : (
            <div className="grid-3">
              {featuredFood.map((item) => (
                <FoodCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. SMART FIFO QUEUE MANAGEMENT EXPLANATION */}
      <section style={{ padding: '82px 0' }}>
        <div className="container">
          <div
            style={{
              background: 'var(--green-900)',
              color: '#eef6f1',
              borderRadius: 28,
              padding: 'clamp(28px, 4vw, 54px)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 38,
              alignItems: 'center',
            }}
          >
            <div>
              <span className="badge" style={{ background: 'rgba(234,106,36,0.22)', color: '#ffb084' }}>
                <Timer size={14} /> Smart FIFO Queue Engine
              </span>
              <h2 className="display-font" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', color: '#fff', margin: '14px 0 14px', lineHeight: 1.15 }}>
                Transparent Waiting Times Powered by Real Kitchen Data
              </h2>
              <p style={{ color: '#c2d8cc', fontSize: '0.98rem', lineHeight: 1.65 }}>
                Unlike generic ordering apps that guess fixed wait times, UniBite processes orders
                in strict <strong>First-In, First-Out (FIFO)</strong> sequence and dynamically
                recalculates every student&apos;s queue position whenever orders start cooking,
                finish, or cancel.
              </p>

              <div
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: 16,
                  padding: '18px 20px',
                  marginTop: 22,
                }}
              >
                <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--orange-400)', fontWeight: 700, marginBottom: 8 }}>
                  Waiting Time Estimation Formula
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#fff', lineHeight: 1.6 }}>
                  Estimated Wait = Remaining Prep of Active Order + Prep Times of Orders Ahead + Your Order&apos;s Prep Time
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                {
                  title: 'Zero Duplicate Daily Queue Numbers',
                  desc: 'Database row locking guarantees unique Q-001, Q-002... tickets per operating day even during peak noon rush.',
                },
                {
                  title: 'Instant Queue Shift on Completion or Cancellation',
                  desc: 'When an order completes or is cancelled, every student behind automatically moves up with refreshed wait times.',
                },
                {
                  title: 'Continuous MAE Accuracy Monitoring',
                  desc: 'Admins track Mean Absolute Error (|Actual Wait − Estimated Wait|) from real database timestamps to tune kitchen efficiency.',
                },
              ].map((pt) => (
                <div
                  key={pt.title}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    borderRadius: 16,
                    padding: '16px 18px',
                    display: 'flex',
                    gap: 12,
                    alignItems: 'flex-start',
                  }}
                >
                  <CheckCircle2 size={20} color="var(--orange-400)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong style={{ color: '#fff', display: 'block', marginBottom: 4 }}>{pt.title}</strong>
                    <span style={{ color: '#bad1c5', fontSize: '0.88rem' }}>{pt.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. MAIN SYSTEM FEATURES & STUDENT BENEFITS */}
      <section style={{ padding: '24px 0 40px' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 44 }}>
            <span className="section-eyebrow">Built for Campus Life</span>
            <h2 className="section-title">Everything Students &amp; Canteen Staff Need</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Thoughtfully engineered for fast university lunch breaks and effortless kitchen operations.
            </p>
          </div>

          <div className="grid-3">
            {[
              {
                icon: Clock,
                title: 'Save Every Lecture Break',
                desc: 'Order from the library or classroom and arrive at the canteen counter right as your food is plated.',
              },
              {
                icon: BellRing,
                title: 'Live In-App Order Alerts',
                desc: 'Receive clear status updates as your order moves through Confirmed, Preparing, and Ready for Pickup.',
              },
              {
                icon: ChefHat,
                title: 'Live Stock & Specials',
                desc: 'See Today’s Specials, Popular Dishes, and low-stock indicators before adding items to your cart.',
              },
              {
                icon: ListOrdered,
                title: 'Visual Order Progress Tracker',
                desc: 'A 5-stage visual progress bar shows exactly what the kitchen is doing with your meal right now.',
              },
              {
                icon: TrendingUp,
                title: 'Admin Analytics & MAE Reports',
                desc: 'Daily, weekly, and monthly revenue charts, top-selling dishes, supplier tracking, and wait-time accuracy reports.',
              },
              {
                icon: ShieldCheck,
                title: 'Role-Based Security',
                desc: 'Bcrypt password hashing, prepared SQL queries, and strict separation between Student and Admin portals.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="card card-pad">
                  <div className="kpi-icon" style={{ marginBottom: 14 }}>
                    <Icon size={20} />
                  </div>
                  <h3 style={{ margin: '0 0 8px', color: 'var(--green-900)', fontSize: '1.05rem' }}>{feat.title}</h3>
                  <p style={{ margin: 0, color: 'var(--text-500)', fontSize: '0.9rem' }}>{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
