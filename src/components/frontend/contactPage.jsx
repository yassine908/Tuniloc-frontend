import React, { useState } from "react";
import axios from "axios";
import Footer from "../common/footer";
import Header from "../common/Header";

function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: 'general', // ✅ Valeur par défaut
        message: ''
    });

    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError(null);

        try {
            await axios.post("http://127.0.0.1:8000/api/contact", formData);

            setSubmitted(true);

            setFormData({
                name: '',
                email: '',
                phone: '',
                subject: 'general',
                message: ''
            });

            setTimeout(() => {
                setSubmitted(false);
            }, 5000);

        } catch (err) {
            console.error("Error details:", err.response?.data);

            if (err.response?.data?.errors) {
                // Afficher les erreurs de validation Laravel
                const errorMessages = Object.values(err.response.data.errors).flat().join(', ');
                setError(errorMessages);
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
        {
            icon: "📍",
            title: "Visit Us",
            info: "Avenue Ali riahi, kelibia, Tunisia"
        },
        {
            icon: "📧",
            title: "Email Us",
            info: "yassine.charcheri@gmail.com"
        },
        {
            icon: "📞",
            title: "Call Us",
            info: "+216 92 037 668"
        },
        {
            icon: "🕒",
            title: "Working Hours",
            info: "Mon - Fri: 9:00 AM - 6:00 PM"
        }
    ];

    return (
        <>
            <Header />
            
            {/* Hero Section */}
            <section className="contact-hero">
                <div className="container">
                    <div className="text-center">
                        <h1 className="contact-hero-title">Get In Touch</h1>
                        <p className="contact-hero-description">
                            Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
                        </p>
                    </div>
                </div>
            </section>

            {/* Contact Info Cards */}
            <section className="contact-info-section">
                <div className="container">
                    <div className="row g-4">
                        {contactInfo.map((item, index) => (
                            <div key={index} className="col-lg-3 col-md-6">
                                <div className="contact-info-card">
                                    <div className="info-icon">{item.icon}</div>
                                    <h3 className="info-title">{item.title}</h3>
                                    <p className="info-text">{item.info}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Form Section */}
            <section className="contact-form-section">
                <div className="container">
                    <div className="row g-5 align-items-center">
                        {/* Left Side - Form */}
                        <div className="col-lg-7">
                            <div className="form-container">
                                <h2 className="form-title">Send Us a Message</h2>
                                <p className="form-subtitle">Fill out the form below and we'll get back to you shortly.</p>
                                
                                {submitted && (
                                    <div className="alert alert-success success-message" role="alert">
                                        <span className="success-icon">✓</span>
                                        <strong>Success!</strong> Your message has been sent successfully. We'll contact you soon.
                                    </div>
                                )}

                                {error && (
                                    <div className="alert alert-danger error-message" role="alert">
                                        <span className="error-icon">✗</span>
                                        <strong>Error!</strong> {error}
                                    </div>
                                )}

                                <form className="contact-form" onSubmit={handleSubmit}>
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label htmlFor="name">Full Name *</label>
                                                <input 
                                                    required 
                                                    name="name" 
                                                    id="name" 
                                                    type="text"
                                                    placeholder="John Doe"
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>
                                        
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label htmlFor="email">Email Address *</label>
                                                <input 
                                                    required 
                                                    name="email" 
                                                    id="email" 
                                                    type="email"
                                                    placeholder="john@example.com"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>

                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label htmlFor="phone">Phone Number</label>
                                                <input 
                                                    name="phone" 
                                                    id="phone" 
                                                    type="tel"
                                                    placeholder="+216 XX XXX XXX"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>

                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label htmlFor="subject">Subject *</label>
                                                <select 
                                                    required
                                                    name="subject" 
                                                    id="subject"
                                                    value={formData.subject}
                                                    onChange={handleChange}
                                                    disabled={loading}
                                                >
                                                    <option value="general">General Inquiry</option>
                                                    <option value="property">Property Listing</option>
                                                    <option value="technical_support">Technical Support</option>
                                                    <option value="partnership">Partnership</option>
                                                    <option value="other">Other</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="col-12">
                                            <div className="form-group">
                                                <label htmlFor="message">Your Message *</label>
                                                <textarea 
                                                    required 
                                                    cols="50" 
                                                    rows="6" 
                                                    id="message" 
                                                    name="message"
                                                    placeholder="Tell us how we can help you..."
                                                    value={formData.message}
                                                    onChange={handleChange}
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <button 
                                        type="submit" 
                                        className="form-submit-btn"
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Sending...
                                            </>
                                        ) : (
                                            <>
                                                Send Message
                                                <span className="btn-arrow">→</span>
                                            </>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Right Side - Image/Map */}
                        <div className="col-lg-5">
                            <div className="contact-image-container">
                                <img 
                                    src="https://images.unsplash.com/photo-1423666639041-f56000c27a9a?w=600&h=800&fit=crop" 
                                    alt="Contact Us"
                                    className="contact-image"
                                />
                                <div className="contact-image-overlay">
                                    <div className="overlay-content">
                                        <h3>Need Immediate Help?</h3>
                                        <p>Our support team is available 24/7</p>
                                        <a href="tel:+21692037668" className="call-now-btn">
                                            📞 Call Now
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Map Section */}
            <section className="map-section">
                <div className="container">
                    <h2 className="text-center mb-4">Find Us Here</h2>
                    <div className="map-container">
                        <iframe 
                            src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d2257.7138162617557!2d11.092975607416605!3d36.84512240962195!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sfr!2stn!4v1763589405400!5m2!1sfr!2stn" 
                            width="100%" 
                            height="450" 
                            style={{border:0}}
                            allowFullScreen="" 
                            loading="lazy"
                            title="TuniLoc Location"
                        />
                    </div>
                </div>
            </section>
            
            <Footer />
        </>
    );
}

export default ContactPage;