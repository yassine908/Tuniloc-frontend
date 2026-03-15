import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import im1 from "../../assets/im1.jpg";
import im2 from "../../assets/im2.jpg";
import im3 from "../../assets/im3.jpg";
import about_us from "../../assets/about_us.png";
import "../../css/about-page.css";

/* ─── Animated counter hook ─── */
function useCountUp(target, duration = 2000, startOnView = true) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (!startOnView) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration, startOnView]);

  return [count, ref];
}

/* ─── Scroll-reveal wrapper ─── */
function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("abt-visible");
          observer.unobserve(el);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`abt-reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════
   ABOUT PAGE — FULL COMPONENT
   ═══════════════════════════════════════════ */
export default function AboutPage() {
  /* ── Data ───────────────────────────────── */
  const values = [
    { icon: "bi-shield-check", label: "Trust", desc: "Verified listings and secure transactions" },
    { icon: "bi-lightning-charge", label: "Simplicity", desc: "Streamlined process from search to move-in" },
    { icon: "bi-clock-history", label: "Speed", desc: "Find your ideal home in record time" },
  ];

  const steps = [
    { num: "01", title: "Search", desc: "Browse hundreds of verified listings filtered by location, price and amenities.", icon: "bi-search" },
    { num: "02", title: "Book", desc: "Schedule a visit or reserve directly online with instant confirmation.", icon: "bi-calendar-check" },
    { num: "03", title: "Confirm", desc: "Sign your lease digitally with complete transparency on every term.", icon: "bi-patch-check" },
    { num: "04", title: "Enjoy", desc: "Move in worry-free with our ongoing tenant and owner support.", icon: "bi-house-heart" },
  ];

  const advantages = [
    { icon: "bi-headset", title: "24/7 Support", desc: "Our team is always available to assist you at every stage." },
    { icon: "bi-shield-lock", title: "Secure Platform", desc: "Advanced encryption and verified accounts protect your data." },
    { icon: "bi-eye", title: "Full Transparency", desc: "No hidden fees — every cost is clearly disclosed upfront." },
    { icon: "bi-clock", title: "Always Available", desc: "Our platform is accessible anytime, from any device." },
    { icon: "bi-hand-thumbs-up", title: "Easy to Use", desc: "An intuitive interface designed for a frictionless experience." },
    { icon: "bi-geo-alt", title: "Nationwide Coverage", desc: "Properties across all major cities and regions of Tunisia." },
  ];

  const problems = [
    {
      problem: "Unreliable listings with fake photos and outdated information",
      solution: "Every listing on TuniLoc is verified by our team before publication.",
      icon: "bi-image",
    },
    {
      problem: "Lack of trust between tenants and property owners",
      solution: "Verified profiles, transparent reviews, and secure payment processing.",
      icon: "bi-people",
    },
    {
      problem: "Complicated and opaque rental processes with hidden fees",
      solution: "Clear pricing, digital contracts, and a step-by-step guided process.",
      icon: "bi-receipt",
    },
    {
      problem: "Slow response times and poor communication channels",
      solution: "Real-time messaging, instant notifications, and dedicated support.",
      icon: "bi-chat-dots",
    },
  ];

  const stats = [
    { value: 500, suffix: "+", label: "Verified Listings" },
    { value: 2000, suffix: "+", label: "Happy Clients" },
    { value: 98, suffix: "%", label: "Response Rate" },
    { value: 24, suffix: "h", label: "Avg. Response Time" },
  ];

  const reviews = [
    {
      name: "Sarah Martinez",
      role: "Student",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      rating: 5,
      text: "Finding an apartment in Tunis was challenging until I discovered TuniLoc. I found my dream apartment in just two weeks!",
    },
    {
      name: "Ahmed Ben Ali",
      role: "Engineer",
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      rating: 5,
      text: "TuniLoc's customer service is exceptional. They helped me throughout the entire rental process. Highly professional!",
    },
    {
      name: "Leila Trabelsi",
      role: "Property Owner",
      avatar: "https://randomuser.me/api/portraits/women/65.jpg",
      rating: 5,
      text: "As a property owner, TuniLoc made renting out my apartment stress-free. Connected me with quality tenants quickly.",
    },
    {
      name: "Karim Bouazizi",
      role: "Business Owner",
      avatar: "https://randomuser.me/api/portraits/men/75.jpg",
      rating: 4,
      text: "The transparency and simplicity of TuniLoc is unmatched. I recommend it to anyone looking for a rental in Tunisia.",
    },
    {
      name: "Nadia Mahjoub",
      role: "Freelancer",
      avatar: "https://randomuser.me/api/portraits/women/68.jpg",
      rating: 5,
      text: "Moved to a new city for work and TuniLoc made the transition seamless. Found a great place within my budget in days.",
    },
    {
      name: "Youssef Hamdi",
      role: "Teacher",
      avatar: "https://randomuser.me/api/portraits/men/52.jpg",
      rating: 5,
      text: "Reliable, fast, and trustworthy. TuniLoc restored my faith in online rental platforms. Five stars from me!",
    },
  ];

  const teamMembers = [
    {
      id: 1,
      name: "Yassine Charcheri",
      role: "Chief Executive Officer",
      specialty: "Strategy & Vision",
      image: im1,
      description:
        "Leading TuniLoc's mission to transform the Tunisian rental market through technology and trust.",
      github: "#",
      linkedin: "#",
      twitter: "#",
    },
    {
      id: 2,
      name: "Yassine Charcheri",
      role: "Property Manager",
      specialty: "Operations & Listings",
      image: im2,
      description:
        "Ensuring every listed property meets our quality standards with a seamless management experience.",
      github: "#",
      linkedin: "#",
      twitter: "#",
    },
    {
      id: 3,
      name: "Yassine Charcheri",
      role: "Development Manager",
      specialty: "Engineering & Product",
      image: im3,
      description:
        "Building the technology that powers TuniLoc's platform with scalability and performance in mind.",
      github: "#",
      linkedin: "#",
      twitter: "#",
    },
  ];

  /* ─── Stars helper ─── */
  const renderStars = (count) =>
    Array.from({ length: 5 }, (_, i) => (
      <i
        key={i}
        className={`bi ${i < count ? "bi-star-fill" : "bi-star"} abt-star`}
      />
    ));

  /* ═══════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════ */
  return (
    <div className="abt-page">
      {/* ── 1. HERO — Who We Are ── */}
      <section className="abt-hero">
        <div className="abt-hero__bg" />
        <div className="container">
          <div className="abt-hero__grid">
            <Reveal className="abt-hero__text">
              <span className="abt-tag">Who We Are</span>
              <h1 className="abt-hero__title">
                Making Renting in Tunisia{" "}
                <span className="abt-gradient-text">Simple, Trusted & Fast</span>
              </h1>
              <p className="abt-hero__sub">
                TuniLoc was founded by passionate real estate professionals who
                believe everyone deserves access to quality housing. We connect
                people with their perfect homes across Tunisia through a trusted,
                digital-first platform.
              </p>
              <div className="abt-hero__ctas">
                <Link to="/homes" className="abt-btn abt-btn--primary">
                  <i className="bi bi-search" /> Browse Listings
                </Link>
                <Link to="/contactPage" className="abt-btn abt-btn--outline">
                  <i className="bi bi-envelope" /> Contact Us
                </Link>
              </div>
              <div className="abt-hero__values">
                {values.map((v, i) => (
                  <Reveal key={i} className="abt-value-chip" delay={i * 100}>
                    <i className={`bi ${v.icon}`} />
                    <div>
                      <strong>{v.label}</strong>
                      <span>{v.desc}</span>
                    </div>
                  </Reveal>
                ))}
              </div>
            </Reveal>
            <Reveal className="abt-hero__visual" delay={200}>
              <img src={about_us} alt="TuniLoc Team" className="abt-hero__img" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── 2. PROCESS — How We Work ── */}
      <section className="abt-process">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag">How We Work</span>
            <h2 className="abt-section-title">
              From Search to <span className="abt-gradient-text">Move-In</span>,
              We've Got You Covered
            </h2>
            <p className="abt-section-sub">
              Our streamlined four-step process makes finding and renting a home
              effortless and transparent.
            </p>
          </Reveal>
          <div className="abt-process__grid">
            {steps.map((step, i) => (
              <Reveal key={i} className="abt-step" delay={i * 120}>
                <div className="abt-step__num">{step.num}</div>
                <div className="abt-step__icon">
                  <i className={`bi ${step.icon}`} />
                </div>
                <h3 className="abt-step__title">{step.title}</h3>
                <p className="abt-step__desc">{step.desc}</p>
                {i < steps.length - 1 && <div className="abt-step__connector" />}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. WHY — Why Choose TuniLoc ── */}
      <section className="abt-why">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag">Why Choose TuniLoc</span>
            <h2 className="abt-section-title">
              Everything You Need,{" "}
              <span className="abt-gradient-text">All in One Place</span>
            </h2>
            <p className="abt-section-sub">
              We combine technology, human support and transparency to deliver the
              best rental experience in Tunisia.
            </p>
          </Reveal>
          <div className="abt-why__grid">
            {advantages.map((adv, i) => (
              <Reveal key={i} className="abt-advantage" delay={i * 80}>
                <div className="abt-advantage__icon">
                  <i className={`bi ${adv.icon}`} />
                </div>
                <h3 className="abt-advantage__title">{adv.title}</h3>
                <p className="abt-advantage__desc">{adv.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. PROBLEMS — Problems We Solve ── */}
      <section className="abt-problems">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag abt-tag--light">Problems We Solve</span>
            <h2 className="abt-section-title abt-section-title--light">
              Real Issues,{" "}
              <span className="abt-gradient-text">Real Solutions</span>
            </h2>
            <p className="abt-section-sub abt-section-sub--light">
              The Tunisian rental market has challenges. We built TuniLoc to solve
              them.
            </p>
          </Reveal>
          <div className="abt-problems__grid">
            {problems.map((p, i) => (
              <Reveal key={i} className="abt-problem-card" delay={i * 100}>
                <div className="abt-problem-card__icon">
                  <i className={`bi ${p.icon}`} />
                </div>
                <div className="abt-problem-card__content">
                  <div className="abt-problem-card__problem">
                    <span className="abt-problem-label">Problem</span>
                    <p>{p.problem}</p>
                  </div>
                  <div className="abt-problem-card__arrow">
                    <i className="bi bi-arrow-right" />
                  </div>
                  <div className="abt-problem-card__solution">
                    <span className="abt-solution-label">Solution</span>
                    <p>{p.solution}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. STATS — Our Statistics ── */}
      <section className="abt-stats">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag">Our Numbers</span>
            <h2 className="abt-section-title">
              Trusted by <span className="abt-gradient-text">Thousands</span>
            </h2>
          </Reveal>
          <div className="abt-stats__grid">
            {stats.map((s, i) => (
              <StatCard key={i} stat={s} delay={i * 100} />
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. REVIEWS ── */}
      <section className="abt-reviews">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag">Testimonials</span>
            <h2 className="abt-section-title">
              What People <span className="abt-gradient-text">Say About Us</span>
            </h2>
            <p className="abt-section-sub">
              Hear from real clients and partners who trust TuniLoc every day.
            </p>
          </Reveal>
          <div className="abt-reviews__grid">
            {reviews.map((r, i) => (
              <Reveal key={i} className="abt-review-card" delay={i * 80}>
                <div className="abt-review-card__stars">{renderStars(r.rating)}</div>
                <p className="abt-review-card__text">"{r.text}"</p>
                <div className="abt-review-card__author">
                  <img src={r.avatar} alt={r.name} className="abt-review-card__avatar" />
                  <div>
                    <strong className="abt-review-card__name">{r.name}</strong>
                    <span className="abt-review-card__role">{r.role}</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. TEAM ── */}
      <section className="abt-team">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag">Our Team</span>
            <h2 className="abt-section-title">
              The People Behind{" "}
              <span className="abt-gradient-text">TuniLoc</span>
            </h2>
            <p className="abt-section-sub">
              A dedicated team committed to transforming the rental experience in
              Tunisia.
            </p>
          </Reveal>
          <div className="abt-team__grid">
            {teamMembers.map((m, i) => (
              <Reveal key={m.id} className="abt-team-card" delay={i * 120}>
                <div className="abt-team-card__img-wrap">
                  <img src={m.image} alt={m.name} className="abt-team-card__img" />
                  <span className="abt-team-card__specialty">{m.specialty}</span>
                </div>
                <div className="abt-team-card__body">
                  <h3 className="abt-team-card__name">{m.name}</h3>
                  <p className="abt-team-card__role">{m.role}</p>
                  <p className="abt-team-card__desc">{m.description}</p>
                  <div className="abt-team-card__links">
                    <a href={m.github} aria-label="GitHub">
                      <i className="bi bi-github" />
                    </a>
                    <a href={m.linkedin} aria-label="LinkedIn">
                      <i className="bi bi-linkedin" />
                    </a>
                    <a href={m.twitter} aria-label="Twitter">
                      <i className="bi bi-twitter-x" />
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 8. CTA ── */}
      <section className="abt-cta">
        <div className="container">
          <Reveal className="abt-cta__inner">
            <h2 className="abt-cta__title">
              Ready to Find Your Perfect Home?
            </h2>
            <p className="abt-cta__sub">
              Join thousands of satisfied tenants and property owners across
              Tunisia.
            </p>
            <div className="abt-cta__buttons">
              <Link to="/contactPage" className="abt-btn abt-btn--white">
                <i className="bi bi-envelope" /> Contact Us
              </Link>
              <Link to="/partnership" className="abt-btn abt-btn--glass">
                <i className="bi bi-handshake" /> Become a Partner
              </Link>
              <Link to="/homes" className="abt-btn abt-btn--glass">
                <i className="bi bi-grid" /> Browse Listings
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

/* ─── Stat card sub-component (uses the counter hook) ─── */
function StatCard({ stat, delay }) {
  const [count, ref] = useCountUp(stat.value, 2200);
  return (
    <Reveal className="abt-stat-card" delay={delay}>
      <div ref={ref} className="abt-stat-card__value">
        {count}
        {stat.suffix}
      </div>
      <div className="abt-stat-card__label">{stat.label}</div>
    </Reveal>
  );
}
