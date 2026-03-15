import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import "../../css/footer.css";

// ── Sponsors ────────────────────────────────────────────────────────
const sponsors = [
    { id: 1, name: "Immobilière Sfax",    icon: "🏢" },
    { id: 2, name: "TechTunisia",         icon: "💻" },
    { id: 3, name: "BNA Bank",            icon: "🏦" },
    { id: 4, name: "Tunisie Telecom",     icon: "📡" },
    { id: 5, name: "STB Finance",         icon: "💼" },
    { id: 6, name: "Orange Tunisia",      icon: "🔶" },
];

function Sponsors() {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const obs = new IntersectionObserver(
            ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
            { threshold: 0.2 }
        );
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, []);

    return (
        <div className="ft-sponsors" ref={ref}>
            <p className="ft-sponsors__title">Trusted Partners & Sponsors</p>
            <ul className="ft-sponsors__list">
                {sponsors.map((s, i) => (
                    <li
                        key={s.id}
                        className={`ft-sponsor-item${visible ? " ft-sponsor-item--in" : ""}`}
                        style={{ transitionDelay: `${i * 0.09}s` }}
                    >
                        <span className="ft-sponsor-icon">{s.icon}</span>
                        <span className="ft-sponsor-name">{s.name}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function Footer(){
    return(
        <footer className="tl-footer">
            {/* Sponsors bar */}
            <Sponsors />

            <div className="tl-footer__body">
                <div className="container">
                    <div className="row g-5">

                        {/* Brand column */}
                        <div className="col-lg-4 col-md-6">
                            <div className="ft-brand">
                                <h2 className="ft-brand__logo">
                                    <span className="ft-logo-tun">Tuni</span><span className="ft-logo-loc">Loc</span>
                                </h2>
                                <p className="ft-brand__tagline">
                                    Your trusted platform for finding the perfect rental property in Tunisia.
                                    Connecting owners and tenants seamlessly.
                                </p>
                                <div className="ft-socials">
                                    <a href="#" className="ft-social-link" aria-label="Facebook">
                                        <i className="bi bi-facebook"></i>
                                    </a>
                                    <a href="#" className="ft-social-link" aria-label="Instagram">
                                        <i className="bi bi-instagram"></i>
                                    </a>
                                    <a href="#" className="ft-social-link" aria-label="LinkedIn">
                                        <i className="bi bi-linkedin"></i>
                                    </a>
                                    <a href="#" className="ft-social-link" aria-label="Twitter/X">
                                        <i className="bi bi-twitter-x"></i>
                                    </a>
                                </div>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div className="col-lg-2 col-md-6 col-6">
                            <h4 className="ft-heading">Quick Links</h4>
                            <ul className="ft-links">
                                <li><Link to="/" className="ft-link">Home</Link></li>
                                <li><Link to="/about" className="ft-link">About Us</Link></li>
                                <li><Link to="/homes" className="ft-link">Browse Properties</Link></li>
                                <li><Link to="/partnership" className="ft-link">Become a Partner</Link></li>
                                <li><Link to="/contactPage" className="ft-link">Contact Us</Link></li>
                            </ul>
                        </div>

                        {/* Services */}
                        <div className="col-lg-2 col-md-6 col-6">
                            <h4 className="ft-heading">Services</h4>
                            <ul className="ft-links">
                                <li><span className="ft-link-plain">Property Listing</span></li>
                                <li><span className="ft-link-plain">Student Housing</span></li>
                                <li><span className="ft-link-plain">Vacation Rentals</span></li>
                                <li><span className="ft-link-plain">Partner Dashboard</span></li>
                                <li><span className="ft-link-plain">Support 24/7</span></li>
                            </ul>
                        </div>

                        {/* Contact */}
                        <div className="col-lg-4 col-md-6">
                            <h4 className="ft-heading">Get In Touch</h4>
                            <ul className="ft-contact-list">
                                <li>
                                    <span className="ft-contact-icon">📍</span>
                                    <span>Avenue Ali Riahi, Kelibia, Tunisia</span>
                                </li>
                                <li>
                                    <span className="ft-contact-icon">📧</span>
                                    <a href="mailto:yassine.charcheri@gmail.com" className="ft-contact-link">
                                        yassine.charcheri@gmail.com
                                    </a>
                                </li>
                                <li>
                                    <span className="ft-contact-icon">📞</span>
                                    <a href="tel:+21692037668" className="ft-contact-link">
                                        +216 92 037 668
                                    </a>
                                </li>
                                <li>
                                    <span className="ft-contact-icon">🕒</span>
                                    <span>Mon – Fri: 9:00 AM – 6:00 PM</span>
                                </li>
                            </ul>

                            {/* Newsletter micro-form */}
                            <div className="ft-newsletter">
                                <p className="ft-newsletter__label">Stay updated</p>
                                <form className="ft-newsletter__form" onSubmit={e => e.preventDefault()}>
                                    <input
                                        type="email"
                                        placeholder="Your email address"
                                        className="ft-newsletter__input"
                                    />
                                    <button type="submit" className="ft-newsletter__btn">→</button>
                                </form>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <div className="tl-footer__bottom">
                <div className="container">
                    <div className="ft-bottom-inner">
                        <p className="ft-copyright">
                            &copy; {new Date().getFullYear()} TuniLoc. All rights reserved.
                        </p>
                        <div className="ft-bottom-links">
                            <a href="#" className="ft-bottom-link">Privacy Policy</a>
                            <a href="#" className="ft-bottom-link">Terms of Service</a>
                            <a href="#" className="ft-bottom-link">Cookie Policy</a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
export default Footer;