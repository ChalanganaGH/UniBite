import React from 'react';
import { Link } from 'react-router-dom';
import { ListOrdered, Calculator, BarChart3, Clock, ArrowRight } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function AboutPage() {
  return (
    <div>
      <Navbar />

      <section style={{ background: 'var(--green-900)', color: '#fff', padding: '56px 0' }}>
        <div className="container">
          <span className="badge" style={{ background: 'rgba(234,106,36,0.22)', color: '#ffb084', marginBottom: 12 }}>
            About UniBite
          </span>
          <h1 className="display-font" style={{ margin: '6px 0 12px', fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}>
            Reimagining the University Canteen Experience
          </h1>
          <p style={{ margin: 0, color: '#c4dad0', maxWidth: 680, fontSize: '1.05rem' }}>
            UniBite is a Smart Campus Food Ordering &amp; Queue Management System designed to solve
            peak-hour congestion in university dining halls using strict FIFO queue processing and
            explainable waiting-time prediction.
          </p>
        </div>
      </section>

      <div className="container" style={{ paddingTop: 48 }}>
        <div className="grid-2" style={{ marginBottom: 40 }}>
          <div className="card card-pad">
            <div className="kpi-icon orange" style={{ marginBottom: 14 }}>
              <ListOrdered size={22} />
            </div>
            <h2 className="display-font" style={{ margin: '0 0 10px', color: 'var(--green-900)' }}>
              FIFO Queue Architecture
            </h2>
            <p style={{ color: 'var(--text-500)', margin: 0 }}>
              Every accepted order is atomically assigned the next sequential queue number for the
              operating day (e.g., <code>Q-001</code>, <code>Q-002</code>) using database row-level
              locking. Completed and cancelled orders are automatically removed from the active
              queue, shifting every waiting student forward in real time.
            </p>
          </div>

          <div className="card card-pad">
            <div className="kpi-icon" style={{ marginBottom: 14 }}>
              <Calculator size={22} />
            </div>
            <h2 className="display-font" style={{ margin: '0 0 10px', color: 'var(--green-900)' }}>
              Explainable Waiting Time Formula
            </h2>
            <p style={{ color: 'var(--text-500)', margin: 0 }}>
              Rather than hiding behind black-box guesses, UniBite calculates waiting times directly
              on the PHP backend from live MySQL queue rows:
            </p>
            <div
              style={{
                marginTop: 14,
                padding: '12px 14px',
                borderRadius: 12,
                background: 'var(--cream-100)',
                fontSize: '0.88rem',
                fontWeight: 600,
                color: 'var(--green-900)',
              }}
            >
              Wait Time = Remaining Prep of Active Order + Sum(Prep of Orders Ahead) + Own Order Prep
            </div>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 40 }}>
          <div className="card card-pad">
            <div className="kpi-icon" style={{ marginBottom: 14 }}>
              <Clock size={22} />
            </div>
            <h3 style={{ margin: '0 0 8px', color: 'var(--green-900)' }}>
              Multi-Item Preparation Rule
            </h3>
            <p style={{ color: 'var(--text-500)', margin: 0, fontSize: '0.93rem' }}>
              Because canteen stations cook items partly in parallel, each dish line computes{' '}
              <code>itemPrep = base + (qty - 1) × 0.35 × base</code>. Across multiple dishes in one
              order, the longest dish sets the baseline and additional dishes add 50% of their
              prep duration, with a 2-minute minimum.
            </p>
          </div>

          <div className="card card-pad">
            <div className="kpi-icon orange" style={{ marginBottom: 14 }}>
              <BarChart3 size={22} />
            </div>
            <h3 style={{ margin: '0 0 8px', color: 'var(--green-900)' }}>
              Mean Absolute Error (MAE) Evaluation
            </h3>
            <p style={{ color: 'var(--text-500)', margin: 0, fontSize: '0.93rem' }}>
              When an order is marked Ready for Pickup or Completed, UniBite records the actual
              elapsed waiting time from database timestamps and computes{' '}
              <code>|Actual Wait − Initial Estimated Wait|</code>. Administrators monitor the
              overall <strong>MAE</strong> in the Reports dashboard to continuously refine kitchen
              prep benchmarks.
            </p>
          </div>
        </div>

        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <Link to="/menu" className="btn btn-accent btn-lg">
            Explore Today&apos;s Menu <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
