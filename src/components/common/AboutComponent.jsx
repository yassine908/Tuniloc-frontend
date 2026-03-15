import React, { useEffect, useRef, useState } from "react";
import about_us from '../../assets/about_us.png';
import im1 from '../../assets/im1.jpg';
import im2 from '../../assets/im2.jpg';
import im3 from '../../assets/im3.jpg';
import '../../css/about-us.css';

// ── Scroll-reveal hook ──────────────────────────────────────────────
function useReveal(threshold = 0.15) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const obs = new IntersectionObserver(
            ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
            { threshold }
        );
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, [threshold]);
    return [ref, visible];
}

// ── Animated counter ────────────────────────────────────────────────
function Counter({ target, suffix = "" }) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    useEffect(() => {
        const obs = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) {
                obs.disconnect();
                const num = parseInt(target, 10);
                const step = Math.ceil(num / 60);
                let current = 0;
                const t = setInterval(() => {
                    current = Math.min(current + step, num);
                    setVal(current);
                    if (current >= num) clearInterval(t);
                }, 25);
            }
        }, { threshold: 0.5 });
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, [target]);
    return <span ref={ref}>{val}{suffix}</span>;
}

function AboutComponent() {
    const [heroRef, heroVisible] = useReveal(0.1);
    const [missionRef, missionVisible] = useReveal(0.15);
    const [whyRef, whyVisible] = useReveal(0.12);
    const [ctaRef, ctaVisible] = useReveal(0.2);

    const values = [
        { icon: "💡", title: "Innovation", desc: "Bringing cutting-edge technology to Tunisia's real estate market." },
        { icon: "🛡️", title: "Trust & Safety", desc: "Verified listings and secure payments — your data is always protected." },
        { icon: "🤝", title: "Community", desc: "We build bridges between property owners, students, and travelers." },
        { icon: "🌍", title: "Accessibility", desc: "Quality housing for everyone, regardless of budget or location." },
    ];

    const whyCards = [
        { icon: "🏠", title: "1 000+ Listings", desc: "A growing catalog of verified properties across all major Tunisian cities." },
        { icon: "⚡", title: "Instant Booking", desc: "Book your ideal property in minutes — no paperwork, no delays." },
        { icon: "💬", title: "24/7 Support", desc: "Our team is always ready to assist you at any time, day or night." },
        { icon: "📊", title: "Smart Dashboard", desc: "Partners get real-time analytics to manage properties and track revenue." },
        { icon: "🔒", title: "Secure Payments", desc: "Every transaction is encrypted and handled with bank-level security." },
        { icon: "🌟", title: "Top Reviews", desc: "Thousands of happy tenants and property owners trust TuniLoc daily." },
    ];

    const stats = [
        { num: "5", suffix: "+", label: "Years Experience" },
        { num: "100", suffix: "+", label: "Properties Listed" },
        { num: "500", suffix: "+", label: "Happy Clients" },
        { num: "98", suffix: "%", label: "Satisfaction Rate" },
    ];

    const team = [
        { id: 1, name: "Yassine Charcheri", role: "Chief Executive Officer", img: im1, bio: "Leading TuniLoc's vision toward a transparent and modern real estate market." },
        { id: 2, name: "Yassine Charcheri", role: "Property Manager", img: im2, bio: "Pioneering innovation and technology to set new benchmarks in property management." },
        { id: 3, name: "Yassine Charcheri", role: "Development Manager", img: im3, bio: "Driving digital transformation in real estate through strategic solutions." },
    ];

    return (
        <div className="about-page">
            {/* ── Hero ─────────────────────────────────────────────── */}
            <section className="ab-hero" ref={heroRef}>
                <div className="ab-blob ab-blob--1"></div>
                <div className="ab-blob ab-blob--2"></div>
                <div className="ab-ring ab-ring--lg"></div>
                <div className="ab-ring ab-ring--sm"></div>
                <div className="container">
                    <div className="row align-items-center g-5">
                        <div className="col-lg-6">
                            <div className="ab-hero-eyebrow">
                                <span className="ab-hero-dot"></span>
                                Our Story
                            </div>
                            <h1 className="ab-hero-title">
                                Redefining Housing<br/>in <em>Tunisia</em>
                            </h1>
                            <p className="ab-hero-text">
                                TuniLoc was founded by passionate real estate professionals who believed everyone deserves access to quality housing. We created a digital platform that connects people with their perfect homes across Tunisia — uniting renters and property owners through trust, technology, and transparency.
                            </p>
                            <div className="ab-values-tags">
                                {["Innovation", "Trust", "Community", "Accessibility", "Growth"].map(v => (
                                    <span key={v} className="ab-val-tag">
                                        <span className="ab-val-dot"></span>{v}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div className="col-lg-6">
                            <div className="ab-img-wrap">
                                <div className="ab-img-deco"></div>
                                <img src={about_us} alt="TuniLoc Team" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Stats bar ────────────────────────────────────────── */}
            <div className="ab-stats">
                <div className="ab-stats__inner">
                    {stats.map((s, i) => (
                        <React.Fragment key={s.label}>
                            <div className="ab-stat">
                                <span className="ab-stat__num">
                                    <Counter target={s.num} suffix={s.suffix} />
                                </span>
                                <span className="ab-stat__label">{s.label}</span>
                            </div>
                            {i < stats.length - 1 && <div className="ab-stat__divider" />}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* ── Mission & Values ─────────────────────────────────── */}
            <section className={`ab-mission${missionVisible ? ' ab-mission--in' : ''}`} ref={missionRef}>
                <div className="container">
                    <div className="ab-eyebrow">Our Purpose</div>
                    <h2 className="ab-section-title">Mission &amp; <em>Core Values</em></h2>
                    <p className="ab-section-sub">What drives us every day as we build the future of housing in Tunisia.</p>
                    <div className="ab-mission-grid">
                        <div>
                            <p className="ab-mission-text">
                                TuniLoc's mission is to make quality housing accessible to everyone. We bridge the gap between property owners and those searching for a place to live — whether they're students moving to a new city, travelers looking for a short stay, or families seeking a long-term rental.
                            </p>
                            <p className="ab-mission-text">
                                We believe that finding a home should be simple, secure, and stress-free. By combining modern technology with a human touch, we're transforming how Tunisia rents and manages property.
                            </p>
                        </div>
                        <div className="ab-value-cards">
                            {values.map((v, i) => (
                                <div
                                    key={v.title}
                                    className="ab-value-card"
                                    style={{ animationDelay: `${i * 0.1 + 0.2}s` }}
                                >
                                    <div className="ab-value-card__icon">{v.icon}</div>
                                    <div>
                                        <p className="ab-value-card__title">{v.title}</p>
                                        <p className="ab-value-card__desc">{v.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Why TuniLoc ──────────────────────────────────────── */}
            <section className="ab-why" ref={whyRef}>
                <div className="container">
                    <div className="text-center">
                        <div className="ab-eyebrow">Why Choose Us</div>
                        <h2 className="ab-section-title">Why <em>TuniLoc</em>?</h2>
                        <p className="ab-section-sub">Six reasons why thousands of users choose our platform every day.</p>
                    </div>
                    <div className="ab-why-grid">
                        {whyCards.map((c, i) => (
                            <div
                                key={c.title}
                                className="ab-why-card"
                                style={{ animationDelay: `${i * 0.08 + 0.1}s` }}
                            >
                                <div className="ab-why-card__icon">{c.icon}</div>
                                <p className="ab-why-card__title">{c.title}</p>
                                <p className="ab-why-card__desc">{c.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Team ─────────────────────────────────────────────── */}
            <section className="ab-team">
                <div className="container">
                    <div className="text-center">
                        <div className="ab-eyebrow">Building Team</div>
                        <h2 className="ab-section-title">The People Behind<br/><em>TuniLoc</em></h2>
                        <p className="ab-section-sub">Dedicated professionals united by a shared vision of transforming housing in Tunisia.</p>
                    </div>
                    <div className="row g-4 justify-content-center mt-3">
                        {team.map((m) => (
                            <div key={m.id} className="col-lg-4 col-md-6">
                                <div className="ab-team-card" style={{ animationDelay: `${(m.id - 1) * 0.15}s` }}>
                                    <img src={m.img} alt={m.name} className="ab-team-card__img" />
                                    <div className="ab-team-card__body">
                                        <p className="ab-team-card__name">{m.name}</p>
                                        <p className="ab-team-card__role">{m.role}</p>
                                        <p className="ab-team-card__bio">{m.bio}</p>
                                        <div className="ab-team-card__socials">
                                            <a href="#" className="ab-team-social"><i className="bi bi-github"></i></a>
                                            <a href="#" className="ab-team-social"><i className="bi bi-twitter-x"></i></a>
                                            <a href="#" className="ab-team-social"><i className="bi bi-linkedin"></i></a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA ──────────────────────────────────────────────── */}
            <section className="ab-cta" ref={ctaRef}>
                <div className="container">
                    <div className={`ab-cta-box${ctaVisible ? ' ab-cta-box--in' : ''}`}>
                        <div className="ab-cta-blob ab-cta-blob--1"></div>
                        <div className="ab-cta-blob ab-cta-blob--2"></div>
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <div className="ab-eyebrow" style={{ justifyContent: 'center' }}>Join Us</div>
                            <h2 className="ab-cta-title">
                                Ready to find your<br/><em>perfect home?</em>
                            </h2>
                            <p className="ab-cta-sub">
                                Browse hundreds of verified properties across Tunisia and book your ideal space in minutes.
                            </p>
                            <div className="ab-cta-actions">
                                <a href="/homes" className="ab-btn-primary">
                                    <span>Browse Properties</span>
                                    <span>→</span>
                                </a>
                                <a href="/partnership" className="ab-btn-outline">
                                    <span>Become a Partner</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default AboutComponent;