import React, { useState } from "react";
import axios from "axios";
import Footer from "../../common/Footer/footer.jsx";
import SponsorsBar from "../../common/SponsorsBar";
import Header from "../../common/Header/Header.jsx";
import { useLanguage } from "../../common/Language/LanguageContext";
import { apiUrl } from "../../common/http";

function ContactPage() {
    const { t } = useLanguage();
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
            await axios.post(`${apiUrl}contact`, formData);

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
            if (err.response?.data?.errors) {
                const errorMessages = Object.values(err.response.data.errors).flat().join(', ');
                setError(errorMessages);
            } else if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError(t("Une erreur est survenue. Veuillez reessayer plus tard.", "Something went wrong. Please try again later.", "حدث خطأ. يرجى المحاولة مرة أخرى لاحقا."));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Header />
            
            {/* Hero Section — Professional & Confidential */}
            <section className="contact-hero">
                <div className="container">
                    <div className="text-center" style={{ position: 'relative', zIndex: 1 }}>
                        <span className="contact-hero-badge">
                            <i className="bi bi-shield-lock-fill"></i> {t("Securise & Confidentiel", "Secure & Confidential", "آمن وسري")}
                        </span>
                        <h1 className="contact-hero-title">{t("Commencons la discussion", "Let's Start a Conversation", "لنبدأ الحديث")}</h1>
                        <p className="contact-hero-description">
                            {t(
                                "Que vous ayez une question sur nos services, un partenariat ou tout autre sujet, notre equipe est prete a vous repondre.",
                                "Whether you have a question about our services, partnerships, or anything else — our team is ready to answer all your questions.",
                                "سواء كان لديك سؤال حول خدماتنا أو الشراكات أو أي موضوع آخر، فريقنا جاهز للإجابة على جميع استفساراتك."
                            )}
                        </p>
                        <div className="contact-hero-trust">
                            <div className="trust-item">
                                <i className="bi bi-clock-history"></i>
                                <span>{t("Reponse sous 24h", "Response within 24h", "رد خلال 24 ساعة")}</span>
                            </div>
                            <div className="trust-item">
                                <i className="bi bi-lock-fill"></i>
                                <span>{t("Donnees protegees", "Data protected", "بيانات محمية")}</span>
                            </div>
                            <div className="trust-item">
                                <i className="bi bi-headset"></i>
                                <span>{t("Support dedie", "Dedicated support", "دعم مخصص")}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact Info Cards — Unified Color Scheme */}
            <section className="contact-info-section">
                <div className="container">
                    <div className="row g-4">
                        {[
                            { icon: 'bi-geo-alt-fill', title: t('Rendez-nous visite', 'Visit Us', 'زرنا'), info: t('Avenue Ali riahi, Kelibia, Tunisie', 'Avenue Ali riahi, Kelibia, Tunisia', 'شارع علي الرياحي، قليبية، تونس') },
                            { icon: 'bi-envelope-fill', title: t('Ecrivez-nous', 'Email Us', 'راسلنا'), info: 'yassine.charcheri@gmail.com' },
                            { icon: 'bi-telephone-fill', title: t('Appelez-nous', 'Call Us', 'اتصل بنا'), info: '+216 92 037 668' },
                            { icon: 'bi-clock-fill', title: t('Horaires', 'Working Hours', 'ساعات العمل'), info: t('Lun - Sam : 9:00 - 18:00', 'Mon - Sat: 9:00 AM - 6:00 PM', 'الاثنين - السبت: 9:00 - 18:00') }
                        ].map((item, index) => (
                            <div key={index} className="col-lg-3 col-md-6">
                                <div className="contact-info-card">
                                    <div className="info-icon-wrap">
                                        <i className={`bi ${item.icon}`}></i>
                                    </div>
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
                                <h2 className="form-title">{t("Envoyez-nous un message", "Send Us a Message", "أرسل لنا رسالة")}</h2>
                                <p className="form-subtitle">{t("Remplissez le formulaire et nous vous repondrons rapidement.", "Fill out the form below and we'll get back to you shortly.", "املأ النموذج وسنعود إليك قريبا.")}</p>
                                
                                {submitted && (
                                    <div className="alert alert-success success-message" role="status" aria-live="polite">
                                        <span className="success-icon" aria-hidden="true"><i class="bi bi-check-lg"></i></span>
                                        <strong>{t("Succes !", "Success!", "تم بنجاح!")}</strong> {t("Votre message a ete envoye avec succes. Nous vous contacterons bientot.", "Your message has been sent successfully. We'll contact you soon.", "تم إرسال رسالتك بنجاح. سنتواصل معك قريبا.")}
                                    </div>
                                )}

                                {error && (
                                    <div className="alert alert-danger error-message" role="alert" aria-live="assertive">
                                        <span className="error-icon" aria-hidden="true"><i class="bi bi-x-lg"></i></span>
                                        <strong>{t("Erreur !", "Error!", "خطأ!")}</strong> {error}
                                    </div>
                                )}

                                <form className="contact-form" onSubmit={handleSubmit}>
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label htmlFor="name">{t("Nom complet *", "Full Name *", "الاسم الكامل *")}</label>
                                                <input 
                                                    required 
                                                    name="name" 
                                                    id="name" 
                                                    type="text"
                                                    autoComplete="name"
                                                    maxLength={100}
                                                    aria-describedby="name-hint"
                                                    placeholder={t("Jean Dupont", "John Doe", "محمد علي")}
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    disabled={loading}
                                                />
                                                <span id="name-hint" className="visually-hidden">{t("Entrez votre nom complet", "Enter your full name", "أدخل اسمك الكامل")}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label htmlFor="email">{t("Adresse email *", "Email Address *", "البريد الإلكتروني *")}</label>
                                                <input 
                                                    required 
                                                    name="email" 
                                                    id="email" 
                                                    type="email"
                                                    autoComplete="email"
                                                    inputMode="email"
                                                    maxLength={254}
                                                    pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                                                    aria-describedby="email-hint"
                                                    placeholder="name@example.com"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    disabled={loading}
                                                />
                                                <span id="email-hint" className="visually-hidden">{t("Entrez une adresse email valide", "Enter a valid email address", "أدخل بريد إلكتروني صحيح")}</span>
                                            </div>
                                        </div>

                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label htmlFor="phone">{t("Numero de telephone", "Phone Number", "رقم الهاتف")}</label>
                                                <input 
                                                    name="phone" 
                                                    id="phone" 
                                                    type="tel"
                                                    autoComplete="tel"
                                                    inputMode="tel"
                                                    maxLength={20}
                                                    pattern="[\+]?[0-9\s\-\(\)]{8,20}"
                                                    aria-describedby="phone-hint"
                                                    placeholder="+216 XX XXX XXX"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    disabled={loading}
                                                />
                                                <span id="phone-hint" className="visually-hidden">{t("Entrez votre numero de telephone", "Enter your phone number", "أدخل رقم هاتفك")}</span>
                                            </div>
                                        </div>

                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label htmlFor="subject">{t("Sujet *", "Subject *", "الموضوع *")}</label>
                                                <select 
                                                    required
                                                    name="subject" 
                                                    id="subject"
                                                    value={formData.subject}
                                                    onChange={handleChange}
                                                    disabled={loading}
                                                    aria-describedby="subject-hint"
                                                >
                                                    <option value="general">{t("Demande generale", "General Inquiry", "استفسار عام")}</option>
                                                    <option value="property">{t("Annonce de bien", "Property Listing", "إعلان عقار")}</option>
                                                    <option value="technical_support">{t("Support technique", "Technical Support", "دعم تقني")}</option>
                                                    <option value="partnership">{t("Partenariat", "Partnership", "شراكة")}</option>
                                                    <option value="other">{t("Autre", "Other", "أخرى")}</option>
                                                </select>
                                                <span id="subject-hint" className="visually-hidden">{t("Selectionnez le sujet de votre message", "Select the subject of your message", "اختر موضوع رسالتك")}</span>
                                            </div>
                                        </div>

                                        <div className="col-12">
                                            <div className="form-group">
                                                <label htmlFor="message">{t("Votre message *", "Your Message *", "رسالتك *")}</label>
                                                <textarea 
                                                    required 
                                                    cols="50" 
                                                    rows="6" 
                                                    id="message" 
                                                    name="message"
                                                    maxLength={2000}
                                                    aria-describedby="message-hint"
                                                    placeholder={t("Dites-nous comment nous pouvons vous aider...", "Tell us how we can help you...", "أخبرنا كيف يمكننا مساعدتك...")}
                                                    value={formData.message}
                                                    onChange={handleChange}
                                                    disabled={loading}
                                                />
                                                <span id="message-hint" className="visually-hidden">{t("Entrez votre message (max 2000 caracteres)", "Enter your message (max 2000 characters)", "أدخل رسالتك (الحد الأقصى 2000 حرف)")}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <button 
                                        type="submit" 
                                        className="form-submit-btn"
                                        disabled={loading}
                                        aria-busy={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                {t("Envoi en cours...", "Sending...", "جاري الإرسال...")}
                                                <span className="visually-hidden">{t("Veuillez patienter", "Please wait", "يرجى الانتظار")}</span>
                                            </>
                                        ) : (
                                            <>
                                                {t("Envoyer le message", "Send Message", "إرسال الرسالة")}
                                                <span className="btn-arrow" aria-hidden="true">→</span>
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
                                    alt={t("Equipe Tuniloc prete a vous accueillir", "TuniLoc team ready to assist you", "فريق تونيلوك جاهز لمساعدتك")}
                                    className="contact-image"
                                    loading="lazy"
                                />
                                <div className="contact-image-overlay">
                                    <div className="overlay-content">
                                        <h3>{t("Besoin d'aide immediate ?", "Need Immediate Help?", "هل تحتاج مساعدة فورية؟")}</h3>
                                        <p>{t("Notre equipe support est disponible 24/7", "Our support team is available 24/7", "فريق الدعم متاح 24/7")}</p>
                                        <a href="tel:+21692037668" className="call-now-btn">
                                            <i className="bi bi-telephone-fill"></i> {t("Appelez maintenant", "Call Now", "اتصل الآن")}
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Map Section — Enhanced with side info */}
            <section className="map-section">
                <div className="container">
                    <div className="text-center mb-5">
                        <span className="map-section-tag">{t("Notre localisation", "Our Location", "موقعنا")}</span>
                        <h2>{t("Retrouvez-nous ici", "Find Us Here", "اعثر علينا هنا")}</h2>
                        <p className="map-section-desc">{t("Visitez notre bureau ou contactez-nous en ligne - nous sommes toujours la pour vous aider.", "Visit our office or reach out online — we're always happy to help.", "زر مكتبنا أو تواصل معنا عبر الإنترنت — يسعدنا دائما مساعدتك.")}</p>
                    </div>
                    <div className="map-enhanced-grid">
                        <div className="map-side-info">
                            <div className="map-side-card">
                                <i className="bi bi-building"></i>
                                <div>
                                    <strong>{t("Bureau principal", "Main Office", "المكتب الرئيسي")}</strong>
                                    <span>{t("Avenue Ali riahi, Kelibia, Tunisie", "Avenue Ali riahi, Kelibia, Tunisia", "شارع علي الرياحي، قليبية، تونس")}</span>
                                </div>
                            </div>
                            <div className="map-side-card">
                                <i className="bi bi-telephone-inbound-fill"></i>
                                <div>
                                    <strong>{t("Telephone", "Phone", "الهاتف")}</strong>
                                    <span>+216 92 037 668</span>
                                </div>
                            </div>
                            <div className="map-side-card">
                                <i className="bi bi-envelope-open-fill"></i>
                                <div>
                                    <strong>{t("Email", "Email", "البريد الإلكتروني")}</strong>
                                    <span>yassine.charcheri@gmail.com</span>
                                </div>
                            </div>
                            <a href="https://maps.google.com/?q=36.8451,11.0930" target="_blank" rel="noreferrer" className="map-directions-btn">
                                <i className="bi bi-sign-turn-right-fill"></i> {t("Itineraire", "Get Directions", "الاتجاهات")}
                            </a>
                        </div>
                        <div className="map-container">
                            <iframe 
                                src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d2257.7138162617557!2d11.092975607416605!3d36.84512240962195!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sfr!2stn!4v1763589405400!5m2!1sfr!2stn" 
                                width="100%" 
                                height="100%" 
                                style={{border:0}}
                                allowFullScreen="" 
                                loading="lazy"
                                title="TuniLoc Location"
                            />
                        </div>
                    </div>
                </div>
            </section>
            
            <SponsorsBar />
            <Footer />
        </>
    );
}

export default ContactPage;