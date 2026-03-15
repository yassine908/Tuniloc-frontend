import React, { useState, useEffect, useRef, useCallback } from 'react';
import Footer from '../common/footer';
import Header from '../common/Header';

// ── Dashboard Card Swap ─────────────────────────────────────────────
const dashboardImages = [
    {
        id: 1,
        src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop",
        alt: "Partner Dashboard – Overview",
        label: "Dashboard Overview",
        badge: "📊 Analytics",
    },
    {
        id: 2,
        src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop",
        alt: "Partner Dashboard – Revenue",
        label: "Revenue Tracker",
        badge: "💰 Earnings",
    },
    {
        id: 3,
        src: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&h=600&fit=crop",
        alt: "Partner Dashboard – Properties",
        label: "Property Management",
        badge: "🏠 Listings",
    },
];

function DashboardCardSwap() {
    const [cards, setCards] = useState(dashboardImages);
    const [animating, setAnimating] = useState(false);
    const [exiting, setExiting] = useState(false);

    const handleSwap = useCallback(() => {
        if (animating) return;
        setAnimating(true);
        setExiting(true);
        setTimeout(() => {
            setCards(prev => {
                const [first, ...rest] = prev;
                return [...rest, first];   // front goes to back
            });
            setExiting(false);
            setAnimating(false);
        }, 420);
    }, [animating]);

    // auto-rotate
    useEffect(() => {
        const t = setInterval(handleSwap, 3500);
        return () => clearInterval(t);
    }, [handleSwap]);

    return (
        <div className="ds-swap-wrapper" onClick={handleSwap} title="Click to switch">
            <div className="ds-swap-deck">
                {[...cards].reverse().map((card, revIdx) => {
                    const idx = cards.length - 1 - revIdx;
                    const isFront = idx === 0;
                    return (
                        <div
                            key={card.id}
                            className={`ds-card ${isFront ? 'ds-card--front' + (exiting ? ' ds-card--exit' : '') : ''}`}
                            style={{
                                '--stack-offset': `${idx * 12}px`,
                                '--stack-rotate': `${idx * 3}deg`,
                                zIndex: cards.length - idx,
                            }}
                        >
                            <div className="ds-card-inner">
                                <img src={card.src} alt={card.alt} className="ds-card-img" />
                                <div className="ds-card-overlay">
                                    <span className="ds-badge">{card.badge}</span>
                                    <span className="ds-label">{card.label}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            <button className="ds-swap-btn" aria-label="Next dashboard view">
                <span>Next View</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
            {/* indicators */}
            <div className="ds-indicators">
                {cards.map((c, i) => (
                    <span key={c.id} className={`ds-dot${i === 0 ? ' ds-dot--active' : ''}`} />
                ))}
            </div>
        </div>
    );
}

// ── Scroll Animation Hook ───────────────────────────────────────────
function useScrollReveal(threshold = 0.15) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const obs = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
            { threshold }
        );
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, [threshold]);
    return [ref, visible];
}

function Partnership() {
    const benefits = [
        {
            id: 1,
            icon: "👁️",
            title: "Wide Exposure",
            description: "Your property will be visible to a large audience of students and travelers across Tunisia."
        },
        {
            id: 2,
            icon: "💳",
            title: "Secure Payments",
            description: "We ensure safe and reliable transactions for every booking made through our platform."
        },
        {
            id: 3,
            icon: "⚙️",
            title: "Flexible Management",
            description: "Control your availability, pricing, and property details with our easy-to-use dashboard."
        },
        {
            id: 4,
            icon: "📞",
            title: "Support 24/7",
            description: "Our dedicated team is here to assist you anytime, day or night."
        }
    ];

    const steps = [
        {
            id: 1,
            number: "01",
            title: "Create an Account",
            description: "Sign up for free and join our network of property owners."
        },
        {
            id: 2,
            number: "02",
            title: "List Your Property",
            description: "Add photos, description, and set your pricing."
        },
        {
            id: 3,
            number: "03",
            title: "Verify Your Identity",
            description: "Complete a quick verification process for security."
        },
        {
            id: 4,
            number: "04",
            title: "Start Hosting and Earning",
            description: "Welcome guests and start generating income."
        }
    ];

    const [benefitsRef, benefitsVisible] = useScrollReveal();
    const [stepsRef, stepsVisible] = useScrollReveal();
    const [ctaRef, ctaVisible] = useScrollReveal();

    return (
        <>
        <Header />
        <div className="partnership-page">
            {/* Hero Section */}
            <section className="partnership-hero">
                <div className="hero-overlay"></div>
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-6">
                            <div className="hero-content">
                                <span className="hero-eyebrow">
                                    <span className="eyebrow-dot"></span>
                                    Partner Program
                                </span>
                                <h1 className="hero-title">
                                    Your Property,<br/>
                                    <em>Your Opportunity</em>
                                </h1>
                                <p className="hero-description">
                                    TuniLoc connects property owners with thousands of students and travelers 
                                    looking for affordable and secure housing across Tunisia. Join our network 
                                    and start earning today!
                                </p>
                                <div className="hero-actions">
                                    <button className="btn-hero-cta">
                                        Get Started Now
                                        <span className="arrow">→</span>
                                    </button>
                                    <div className="hero-trust">
                                        <span>✓ Free to join</span>
                                        <span>✓ No hidden fees</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-6">
                            <DashboardCardSwap />
                        </div>
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="benefits-section py-5" ref={benefitsRef}>
                <div className="container">
                    <div className={`text-center mb-5 reveal-up${benefitsVisible ? ' is-visible' : ''}`}>
                        <span className="section-eyebrow">Why TuniLoc?</span>
                        <h2 className="section-title">Why Partner with TuniLoc?</h2>
                        <p className="section-subtitle">Discover the advantages of joining our platform</p>
                    </div>

                    <div className="row g-4">
                        {benefits.map((benefit, i) => (
                            <div key={benefit.id} className="col-lg-3 col-md-6">
                                <div
                                    className={`benefit-card reveal-up${benefitsVisible ? ' is-visible' : ''}`}
                                    style={{ transitionDelay: `${i * 0.1}s` }}
                                >
                                    <div className="benefit-icon">{benefit.icon}</div>
                                    <h3 className="benefit-title">{benefit.title}</h3>
                                    <p className="benefit-description">{benefit.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="how-it-works-section py-5" ref={stepsRef}>
                <div className="container">
                    <div className={`text-center mb-5 reveal-up${stepsVisible ? ' is-visible' : ''}`}>
                        <span className="section-eyebrow">Simple Process</span>
                        <h2 className="section-title">How It Works</h2>
                        <p className="section-subtitle">Start your journey in 4 simple steps</p>
                    </div>

                    <div className="row g-4">
                        {steps.map((step, index) => (
                            <div key={step.id} className="col-lg-3 col-md-6">
                                <div
                                    className={`step-card reveal-up${stepsVisible ? ' is-visible' : ''}`}
                                    style={{ transitionDelay: `${index * 0.12}s` }}
                                >
                                    <div className="step-number">{step.number}</div>
                                    <h3 className="step-title">{step.title}</h3>
                                    <p className="step-description">{step.description}</p>
                                    {index < steps.length - 1 && (
                                        <div className="step-arrow">→</div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section py-5" ref={ctaRef}>
                <div className="container">
                    <div className={`cta-box reveal-up${ctaVisible ? ' is-visible' : ''}`}>
                        <h2 className="cta-title">Ready to become a partner?</h2>
                        <p className="cta-description">
                            Add your property now and start welcoming guests across Tunisia!
                        </p>
                        <div className="cta-actions">
                            <button className="btn-cta-primary">
                                Add Your Property Now
                                <span className="btn-icon">🏠</span>
                            </button>
                            <p className="cta-note">Join 500+ partners already earning with TuniLoc</p>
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