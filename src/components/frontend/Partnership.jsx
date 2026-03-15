import React, { useEffect, useRef, useState } from 'react';
import Footer from '../common/footer';
import Header from '../common/Header';
import CardSwap, { Card } from './CardSwap';
import '../../css/Partnership.css';

/* ── Partner dashboard card content ─────────────────────── */
function DashOverview() {
  return (
    <div className="dash-card-inner">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="card-emoji">📊</span> Overview
        </div>
        <span className="dash-badge">Live</span>
      </div>
      <div className="dash-stat-grid">
        <div className="dash-stat-box">
          <div className="dash-stat-value">1 240</div>
          <div className="dash-stat-label">Total Views</div>
        </div>
        <div className="dash-stat-box">
          <div className="dash-stat-value">38</div>
          <div className="dash-stat-label">Bookings</div>
        </div>
        <div className="dash-stat-box">
          <div className="dash-stat-value">4.9 ★</div>
          <div className="dash-stat-label">Avg Rating</div>
        </div>
        <div className="dash-stat-box">
          <div className="dash-stat-value">92%</div>
          <div className="dash-stat-label">Occupancy</div>
        </div>
      </div>
      <div className="dash-chart-bars">
        {[40, 60, 45, 75, 55, 80, 95].map((h, i) => (
          <div key={i} className="dash-bar" style={{ height: h + '%' }} />
        ))}
      </div>
      <div className="dash-notification">
        <div className="dash-notif-dot" />
        New booking request from Ahmed B.
      </div>
    </div>
  );
}

function DashListings() {
  const listings = [
    { name: 'Studio Lac 2', meta: 'Tunis · 2 guests', price: '450 DT/mo', img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=80&h=80&fit=crop' },
    { name: 'Appart Marsa', meta: 'La Marsa · 4 guests', price: '750 DT/mo', img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=80&h=80&fit=crop' },
    { name: 'Villa Gammarth', meta: 'Gammarth · 6 guests', price: '1 200 DT/mo', img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=80&h=80&fit=crop' },
  ];
  return (
    <div className="dash-card-inner">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="card-emoji">🏠</span> My Listings
        </div>
        <span className="dash-badge">3 Active</span>
      </div>
      {listings.map((l, i) => (
        <div key={i} className="dash-listing-item">
          <img src={l.img} alt={l.name} className="dash-listing-thumb" />
          <div className="dash-listing-info">
            <div className="dash-listing-name">{l.name}</div>
            <div className="dash-listing-meta">{l.meta}</div>
          </div>
          <div className="dash-listing-price">{l.price}</div>
        </div>
      ))}
    </div>
  );
}

function DashRevenue() {
  return (
    <div className="dash-card-inner">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="card-emoji">💰</span> Revenue
        </div>
        <span className="dash-badge">+24% ↑</span>
      </div>
      <div className="dash-stat-grid">
        <div className="dash-stat-box">
          <div className="dash-stat-value">4 850</div>
          <div className="dash-stat-label">This Month (DT)</div>
        </div>
        <div className="dash-stat-box">
          <div className="dash-stat-value">52 300</div>
          <div className="dash-stat-label">This Year (DT)</div>
        </div>
      </div>
      <div className="dash-chart-bars">
        {[30, 50, 65, 45, 70, 85, 100, 80, 90, 75, 60, 95].map((h, i) => (
          <div key={i} className="dash-bar" style={{ height: h + '%', opacity: i === 11 ? 1 : 0.55 }} />
        ))}
      </div>
      <div className="dash-notification">
        <div className="dash-notif-dot" />
        Payout of 1 200 DT scheduled for Friday
      </div>
    </div>
  );
}

function DashReviews() {
  const reviews = [
    { name: 'Sana M.', rating: 5, text: 'Amazing place, very clean and well located!', avatar: '👩' },
    { name: 'Karim B.', rating: 5, text: 'Host is very responsive. Highly recommend.', avatar: '👨' },
    { name: 'Lina T.', rating: 4, text: 'Great value for money in La Marsa.', avatar: '👩‍🦱' },
  ];
  return (
    <div className="dash-card-inner">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="card-emoji">⭐</span> Reviews
        </div>
        <span className="dash-badge">4.9 avg</span>
      </div>
      {reviews.map((r, i) => (
        <div key={i} className="dash-listing-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
            <span style={{ fontSize: '1.4rem' }}>{r.avatar}</span>
            <span className="dash-listing-name">{r.name}</span>
            <div className="dash-review-row" style={{ marginLeft: 'auto' }}>
              {'★'.repeat(r.rating)}
            </div>
          </div>
          <div className="dash-listing-meta" style={{ marginTop: '4px' }}>"{r.text}"</div>
        </div>
      ))}
    </div>
  );
}

/* ── Partners marquee data ───────────────────────────────── */
const PARTNERS = [
  { icon: '🏢', name: 'Résidence El Menzah', type: 'Résidence' },
  { icon: '🏡', name: 'Villa Sidi Bou Saïd', type: 'Villa' },
  { icon: '🏨', name: 'Appart Hôtel Hammamet', type: 'Appart-Hôtel' },
  { icon: '🏠', name: 'Studio Centre Tunis', type: 'Studio' },
  { icon: '🌴', name: 'Djerba Holiday Homes', type: 'Vacances' },
  { icon: '🏗️', name: 'Immobilière Carthage', type: 'Agence' },
  { icon: '🏬', name: 'Sfax Premium Apartments', type: 'Appartements' },
  { icon: '🛎️', name: 'Sousse Hospitality', type: 'Services' },
  { icon: '🏙️', name: 'Lac 2 Investments', type: 'Investissement' },
  { icon: '🌊', name: 'Kelibia Beach Stays', type: 'Bord de mer' },
];

/* ── Main Component ─────────────────────────────────────── */
function Partnership() {
  const hiwRef = useRef(null);
  const [hiwVisible, setHiwVisible] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setHiwVisible(true); },
      { threshold: 0.25 }
    );
    if (hiwRef.current) observer.observe(hiwRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hiwVisible) return;
    const timer = setInterval(() => {
      setActiveStep(prev => (prev + 1) % 3);
    }, 2000);
    return () => clearInterval(timer);
  }, [hiwVisible]);

  const hiwSteps = [
    { icon: '👤', number: '01', title: 'Create Account', desc: 'Sign up for free in under 2 minutes.' },
    { icon: '✅', number: '02', title: 'Verify Your Identity', desc: 'Quick ID check to secure our community.' },
    { icon: '🚀', number: '03', title: 'Start Hosting', desc: 'List your property and welcome guests.' },
  ];

  const benefits = [
    { icon: '👁️', title: 'Wide Exposure', desc: 'Thousands of students & travelers across Tunisia.' },
    { icon: '💳', title: 'Secure Payments', desc: 'Every transaction is protected on our platform.' },
    { icon: '⚙️', title: 'Flexible Management', desc: 'Control availability, pricing & details easily.' },
    { icon: '📞', title: 'Support 24/7', desc: 'Dedicated team ready to assist you anytime.' },
  ];

  const doubledPartners = [...PARTNERS, ...PARTNERS];

  return (
    <>
      <Header />
      <div className="partnership-page">

        {/* ── HERO ─────────────────────────────────────── */}
        <section className="partnership-hero">
          <div className="hero-bg-pattern" />
          <div className="hero-floating-blob blob-1" />
          <div className="hero-floating-blob blob-2" />
          <div className="hero-floating-blob blob-3" />
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-6">
                <div className="hero-badge">
                  <span className="hero-badge-dot" />
                  Become a Partner
                </div>
                <h1 className="hero-title">
                  Turn Your Property Into{' '}
                  <span className="gradient-text">Steady Income</span>
                </h1>
                <p className="hero-description">
                  TuniLoc connects property owners with thousands of students and
                  travelers across Tunisia. List once, earn every month.
                </p>
                <div className="hero-actions">
                  <a href="/register" className="btn-hero-primary">
                    Get Started Free →
                  </a>
                  <a href="#how-it-works" className="btn-hero-secondary">
                    See How It Works
                  </a>
                </div>
                <div className="hero-stats-row">
                  <div className="hero-stat">
                    <div className="hero-stat-number">5 000<span>+</span></div>
                    <div className="hero-stat-label">Active Listings</div>
                  </div>
                  <div className="hero-stat">
                    <div className="hero-stat-number">92<span>%</span></div>
                    <div className="hero-stat-label">Avg Occupancy</div>
                  </div>
                  <div className="hero-stat">
                    <div className="hero-stat-number">4.9<span>★</span></div>
                    <div className="hero-stat-label">Partner Rating</div>
                  </div>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="hero-visual">
                  <div className="hero-card-float card-earning">
                    <div className="card-icon">💰</div>
                    <div className="card-label">Monthly Earnings</div>
                    <div className="card-value">+1 200 DT</div>
                  </div>
                  <div className="hero-phone-mockup">
                    <img
                      src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=520&h=900&fit=crop"
                      alt="Partner dashboard preview"
                    />
                  </div>
                  <div className="hero-card-float card-verified">
                    <div className="card-icon">✅</div>
                    <div className="card-label">Status</div>
                    <div className="card-value">Verified Partner</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── BENEFITS ─────────────────────────────────── */}
        <section className="benefits-section">
          <div className="container">
            <div className="text-center mb-5">
              <div className="section-eyebrow">Why TuniLoc</div>
              <h2 className="section-title">Everything You Need to Succeed</h2>
              <p className="section-subtitle">
                A complete platform built to help property owners grow their revenue effortlessly.
              </p>
            </div>
            <div className="row g-4">
              {benefits.map((b, i) => (
                <div key={i} className="col-lg-3 col-md-6">
                  <div className="benefit-card">
                    <div className="benefit-icon-wrap">{b.icon}</div>
                    <h3 className="benefit-title">{b.title}</h3>
                    <p className="benefit-description">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ─────────────────────────────── */}
        <section className="how-it-works-section" id="how-it-works" ref={hiwRef}>
          <div className="container">
            <div className="text-center hiw-section-header">
              <div className="section-eyebrow">Simple Process</div>
              <h2 className="section-title">How It Works</h2>
              <p className="section-subtitle">
                Start hosting in three easy steps — no experience required.
              </p>
            </div>
            <div className="hiw-steps-wrapper row g-4 mt-4">
              {hiwSteps.map((step, i) => (
                <div key={i} className="col-lg-4 col-md-4 col-12">
                  <div className={'hiw-step' + (hiwVisible ? ' visible' : '') + (activeStep === i ? ' active' : '')}>
                    <div className="hiw-icon-circle">
                      <span style={{ fontSize: '2rem' }}>{step.icon}</span>
                      <div className="hiw-step-number">{step.number}</div>
                    </div>
                    <h3 className="hiw-step-title">{step.title}</h3>
                    <p className="hiw-step-desc">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── DASHBOARD CARD SWAP ───────────────────────── */}
        <section className="dashboard-section">
          <div className="container">
            <div className="dashboard-section-inner">
              <div className="dashboard-text">
                <div className="section-eyebrow">Partner Dashboard</div>
                <h2 className="section-title">Your Command Center</h2>
                <p className="section-subtitle" style={{ textAlign: 'left', maxWidth: '100%' }}>
                  Manage all your properties, track revenue and reviews from a single,
                  beautifully designed dashboard.
                </p>
                <ul className="dashboard-features-list">
                  {[
                    'Real-time occupancy & revenue analytics',
                    'Instant booking notifications',
                    'Multi-property listing manager',
                    'Guest reviews & reputation tracking',
                    'Automatic monthly payout reports',
                  ].map((f, i) => (
                    <li key={i}>
                      <span className="feature-check">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <a href="/register" className="btn-hero-primary" style={{ display: 'inline-flex' }}>
                  Access Your Dashboard →
                </a>
              </div>
              <div className="dashboard-card-area">
                <CardSwap
                  width={420}
                  height={320}
                  cardDistance={55}
                  verticalDistance={65}
                  delay={4000}
                  pauseOnHover={true}
                  skewAmount={5}
                >
                  <Card><DashOverview /></Card>
                  <Card><DashListings /></Card>
                  <Card><DashRevenue /></Card>
                  <Card><DashReviews /></Card>
                </CardSwap>
              </div>
            </div>
          </div>
        </section>

        {/* ── HOW MUCH CAN YOU EARN ────────────────────── */}
        <section className="earn-section">
          <div className="container">
            <div className="row g-5 align-items-center">
              <div className="col-lg-7">
                <div className="earn-card">
                  <div className="earn-intro">
                    <div className="section-eyebrow">Revenue Potential</div>
                    <h2 className="earn-headline">
                      How Much Can <span className="em">You Earn</span>?
                    </h2>
                    <p className="earn-subtext">
                      Your income grows with each property you add. Partners with
                      3+ listings earn an average of <strong>4 500 DT/month</strong>.
                    </p>
                  </div>
                  <div className="earn-tiers">
                    <div className="earn-tier tier-starter">
                      <div className="earn-tier-icon">🌱</div>
                      <div className="earn-tier-label">Starter</div>
                      <div className="earn-tier-amount">450 DT</div>
                      <div className="earn-tier-period">1 property / month</div>
                    </div>
                    <div className="earn-tier tier-growth">
                      <div className="earn-tier-icon">📈</div>
                      <div className="earn-tier-label">Growth</div>
                      <div className="earn-tier-amount">1 200 DT</div>
                      <div className="earn-tier-period">2–3 properties / month</div>
                    </div>
                    <div className="earn-tier tier-pro">
                      <div className="earn-tier-icon">🏆</div>
                      <div className="earn-tier-label">Pro</div>
                      <div className="earn-tier-amount">3 000 DT</div>
                      <div className="earn-tier-period">4–6 properties / month</div>
                    </div>
                    <div className="earn-tier tier-elite">
                      <div className="earn-tier-icon">💎</div>
                      <div className="earn-tier-label">Elite</div>
                      <div className="earn-tier-amount">6 000+ DT</div>
                      <div className="earn-tier-period">7+ properties / month</div>
                    </div>
                  </div>
                  <div className="earn-cta-row">
                    <a href="/register" className="btn-hero-primary" style={{ display: 'inline-flex' }}>
                      Start Earning →
                    </a>
                    <span className="earn-cta-note">
                      🔒 No hidden fees · Free to join
                    </span>
                  </div>
                </div>
              </div>
              <div className="col-lg-5">
                <div className="earn-graph">
                  <div className="earn-graph-inner">
                    <div className="earn-graph-title">Average Monthly Revenue (DT)</div>
                    <div className="earn-bars-container">
                      {[
                        { cls: 'bar-1', label: 'Jan' },
                        { cls: 'bar-2', label: 'Mar' },
                        { cls: 'bar-3', label: 'May' },
                        { cls: 'bar-4', label: 'Jul' },
                        { cls: 'bar-5', label: 'Sep' },
                      ].map((b, i) => (
                        <div key={i} className="earn-bar-group">
                          <div className={'earn-bar-fill ' + b.cls} />
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                      {['Jan', 'Mar', 'May', 'Jul', 'Sep'].map((m, i) => (
                        <span key={i} className="earn-bar-label">{m}</span>
                      ))}
                    </div>
                    <div className="earn-graph-legend">
                      <div className="legend-dot" />
                      Earning trend over time
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── PARTNERS MARQUEE ─────────────────────────── */}
        <section className="partners-section">
          <div className="container">
            <div className="text-center mb-5">
              <div className="section-eyebrow">Our Network</div>
              <h2 className="section-title">Trusted Partners & Properties</h2>
              <p className="section-subtitle">
                Join hundreds of property owners and agencies already growing with TuniLoc.
              </p>
            </div>
          </div>
          <div className="marquee-wrapper">
            <div className="marquee-track">
              {doubledPartners.map((p, i) => (
                <div key={i} className="partner-logo-card">
                  <div className="partner-card-icon">{p.icon}</div>
                  <div className="partner-card-info">
                    <p className="partner-name">{p.name}</p>
                    <p className="partner-type">{p.type}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FINAL CTA ────────────────────────────────── */}
        <section className="partnership-cta">
          <div className="container">
            <div className="cta-inner">
              <h2 className="cta-title">Ready to List Your Property?</h2>
              <p className="cta-description">
                Join over 500 partners already earning on TuniLoc. It&apos;s free, fast and smart.
              </p>
              <div className="cta-buttons">
                <a href="/register" className="btn-hero-primary">
                  🏠 Add Your Property
                </a>
                <a href="/contact" className="btn-hero-secondary">
                  Talk to Us First
                </a>
              </div>
            </div>
          </div>
        </section>

      </div>
      <Footer />
    </>
  );
}

export default Partnership;
