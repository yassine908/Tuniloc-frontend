import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import Footer from "../common/footer";
import Header from "../common/Header";

// Scroll-reveal hook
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

function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: 'general',
        message: ''
    });

    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [cardsRef, cardsVisible] = useReveal();
    const [formRef, formVisible] = useReveal(0.1);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await axios.post("http://127.0.0.1:8000/api/contact", formData);
            setSubmitted(true);
            setFormData({ name: '', email: '', phone: '', subject: 'general', message: '' });
            setTimeout(() => setSubmitted(false), 5000);
        } catch (err) {
            if (err.response?.data?.errors) {
                setError(Object.values(err.response.data.errors).flat().join(', '));
            } else if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError("Something went wrong. Please try again later.");
            }
        } finally {
            setLoading(false);
        }
    };

    const contactInfo = [
        { icon: "📍", title: "Visit Us",       info: "Avenue Ali Riahi, Kelibia, Tunisia", color: "#0A3D62" },
        { icon: "📧", title: "Email Us",        info: "yassine.charcheri@gmail.com",        color: "#82CCDD" },
        { icon: "📞", title: "Call Us",         info: "+216 92 037 668",                    color: "#FAD4C0" },
        { icon: "🕒", title: "Working Hours",   info: "Mon – Fri: 9:00 AM – 6:00 PM",      color: "#0A3D62" },
    ];

    return (
        <>
            <Header />

            {/* ── Hero ────────────────────────────────────────────── */}
            <section className="contact-hero">
                <div className="ch-particles">
                    {[...Array(8)].map((_, i) => <span key={i} className={`ch-particle ch-particle--${i+1}`} />)}
                </div>
                <div className="container position-relative" style={{ zIndex: 1 }}>
                    <div className="text-center">
                        <span className="contact-eyebrow">
                            <span className="contact-eyebrow-dot"></span>
                            Get In Touch
                        </span>
                        <h1 className="contact-hero-title">We'd Love to<br/><em>Hear From You</em></h1>
                        <p className="contact-hero-description">
                            Have a question, a partnership proposal, or just want to say hello?<br/>
                            Send us a message and we'll respond as soon as possible.
                        </p>
                        <div className="ch-hero-stats">
                            <div className="ch-stat"><span className="ch-stat-n">24/7</span><span className="ch-stat-l">Support</span></div>
                            <div className="ch-stat-divider"></div>
                            <div className="ch-stat"><span className="ch-stat-n">&lt;2h</span><span className="ch-stat-l">Response Time</span></div>
                            <div className="ch-stat-divider"></div>
                            <div className="ch-stat"><span className="ch-stat-n">98%</span><span className="ch-stat-l">Satisfaction</span></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Info Cards ──────────────────────────────────────── */}
            <section className="contact-info-section" ref={cardsRef}>
                <div className="container">
                    <div className="row g-4">
                        {contactInfo.map((item, index) => (
                            <div key={index} className="col-lg-3 col-md-6">
                                <div
                                    className={`contact-info-card ci-card${cardsVisible ? ' ci-card--in' : ''}`}
                                    style={{ transitionDelay: `${index * 0.1}s` }}
                                >
                                    <div className="ci-icon-wrap">
                                        <div className="ci-icon">{item.icon}</div>
                                    </div>
                                    <h3 className="info-title">{item.title}</h3>
                                    <p className="info-text">{item.info}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Form + Image ────────────────────────────────────── */}
            <section className="contact-form-section" ref={formRef}>
                <div className="container">
                    <div className="row g-5 align-items-stretch">
                        {/* Form */}
                        <div className={`col-lg-7 cf-col${formVisible ? ' cf-col--in' : ''}`}>
                            <div className="form-container cf-form-box">
                                <div className="cf-form-header">
                                    <div className="ab-eyebrow" style={{ marginBottom: '0.5rem' }}>Contact Form</div>
                                    <h2 className="form-title">Send Us a Message</h2>
                                    <p className="form-subtitle">Fill out the form below and we'll get back to you within 2 hours.</p>
                                </div>

                                {submitted && (
                                    <div className="alert alert-success success-message" role="alert">
                                        <span className="success-icon">✓</span>
                                        <div><strong>Message sent!</strong><br/>We'll get back to you shortly.</div>
                                    </div>
                                )}
                                {error && (
                                    <div className="alert alert-danger error-message" role="alert">
                                        <span className="error-icon">✗</span>
                                        <div><strong>Error!</strong> {error}</div>
                                    </div>
                                )}

                                <form className="contact-form" onSubmit={handleSubmit}>
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <div className="cf-field">
                                                <label htmlFor="name">Full Name <span className="cf-req">*</span></label>
                                                <input required name="name" id="name" type="text"
                                                    placeholder="John Doe" value={formData.name}
                                                    onChange={handleChange} disabled={loading} />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="cf-field">
                                                <label htmlFor="email">Email Address <span className="cf-req">*</span></label>
                                                <input required name="email" id="email" type="email"
                                                    placeholder="john@example.com" value={formData.email}
                                                    onChange={handleChange} disabled={loading} />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="cf-field">
                                                <label htmlFor="phone">Phone Number</label>
                                                <input name="phone" id="phone" type="tel"
                                                    placeholder="+216 XX XXX XXX" value={formData.phone}
                                                    onChange={handleChange} disabled={loading} />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="cf-field">
                                                <label htmlFor="subject">Subject <span className="cf-req">*</span></label>
                                                <select required name="subject" id="subject"
                                                    value={formData.subject} onChange={handleChange} disabled={loading}>
                                                    <option value="general">General Inquiry</option>
                                                    <option value="property">Property Listing</option>
                                                    <option value="technical_support">Technical Support</option>
                                                    <option value="partnership">Partnership</option>
                                                    <option value="other">Other</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="col-12">
                                            <div className="cf-field">
                                                <label htmlFor="message">Your Message <span className="cf-req">*</span></label>
                                                <textarea required rows="6" id="message" name="message"
                                                    placeholder="Tell us how we can help you..."
                                                    value={formData.message} onChange={handleChange} disabled={loading} />
                                            </div>
                                        </div>
                                    </div>

                                    <button type="submit" className="form-submit-btn cf-submit" disabled={loading}>
                                        {loading ? (
                                            <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Sending...</>
                                        ) : (
                                            <><span>Send Message</span><span className="cf-btn-arrow">→</span></>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Image side */}
                        <div className={`col-lg-5 cf-img-col${formVisible ? ' cf-img-col--in' : ''}`}>
                            <div className="contact-image-container ci-stack">
                                <img
                                    src="https://images.unsplash.com/photo-1423666639041-f56000c27a9a?w=600&h=800&fit=crop"
                                    alt="Contact Us"
                                    className="contact-image"
                                />
                                <div className="contact-image-overlay">
                                    <div className="overlay-content">
                                        <h3>Need Immediate Help?</h3>
                                        <p>Our support team is available 24/7 — just give us a call.</p>
                                        <a href="tel:+21692037668" className="call-now-btn">
                                            📞 Call Now
                                        </a>
                                    </div>
                                </div>
                                {/* floating badge */}
                                <div className="ci-floating-badge">
                                    <span className="ci-badge-icon">⚡</span>
                                    <div>
                                        <p className="ci-badge-title">Fast Response</p>
                                        <p className="ci-badge-sub">Under 2 hours</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Map ─────────────────────────────────────────────── */}
            <section className="map-section">
                <div className="container">
                    <div className="text-center mb-4">
                        <div className="ab-eyebrow" style={{ justifyContent: 'center', color: '#0A3D62' }}>Find Us</div>
                        <h2 className="map-title">Our Location</h2>
                    </div>
                    <div className="map-container">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d2257.7138162617557!2d11.092975607416605!3d36.84512240962195!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sfr!2stn!4v1763589405400!5m2!1sfr!2stn"
                            width="100%" height="450" style={{ border: 0 }}
                            allowFullScreen="" loading="lazy" title="TuniLoc Location"
                        />
                    </div>
                </div>
            </section>

            <Footer />
        </>
    );
}

export default ContactPage;