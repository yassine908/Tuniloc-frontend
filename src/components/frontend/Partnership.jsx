import React from 'react';
import Footer from '../common/footer';
import Header from '../common/Header';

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
                                <h1 className="hero-title">
                                    Partner with TuniLoc  Your Property, Your Opportunity
                                </h1>
                                <p className="hero-description">
                                    TuniLoc connects property owners with thousands of students and travelers 
                                    looking for affordable and secure housing across Tunisia. Join our network 
                                    and start earning today!
                                </p>
                                <button className="btn-hero-cta">
                                    Get Started Now
                                    <span className="arrow">→</span>
                                </button>
                            </div>
                        </div>
                        <div className="col-lg-6">
                            <div className="hero-image">
                                <img 
                                    src="https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&h=600&fit=crop" 
                                    alt="Business Partnership"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="benefits-section py-5">
                <div className="container">
                    <div className="text-center mb-5">
                        <h2 className="section-title">Why Partner with TuniLoc?</h2>
                        <p className="section-subtitle">Discover the advantages of joining our platform</p>
                    </div>

                    <div className="row g-4">
                        {benefits.map((benefit) => (
                            <div key={benefit.id} className="col-lg-3 col-md-6">
                                <div className="benefit-card">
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
            <section className="how-it-works-section py-5">
                <div className="container">
                    <div className="text-center mb-5">
                        <h2 className="section-title">How It Works</h2>
                        <p className="section-subtitle">Start your journey in 4 simple steps</p>
                    </div>

                    <div className="row g-4">
                        {steps.map((step, index) => (
                            <div key={step.id} className="col-lg-3 col-md-6">
                                <div className="step-card">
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
            <section className="cta-section py-5">
                <div className="container">
                    <div className="cta-box">
                        <h2 className="cta-title">Ready to become a partner?</h2>
                        <p className="cta-description">
                            Add your property now and start welcoming guests!
                        </p>
                        <button className="btn-cta-primary">
                            Add Your Property Now
                            <span className="btn-icon">🏠</span>
                        </button>
                    </div>
                </div>
            </section>
        </div>
        
        </>
    );
}

export default Partnership;