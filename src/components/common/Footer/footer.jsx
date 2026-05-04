import { Link } from "react-router-dom";
import { useLanguage } from "../Language/LanguageContext";

function Footer() {
    const { t } = useLanguage();

    return (
        <footer className="site-footer">
            <div className="container">
                <div className="footer-grid">
                    {/* Brand Column */}
                    <div className="footer-col footer-brand-col">
                        <h3 className="footer-logo">
                            <i className="bi bi-house-door-fill"></i> TuniLoc
                        </h3>
                        <p className="footer-tagline">
                            {t(
                                "Votre plateforme de confiance pour trouver la location parfaite en Tunisie. Nous connectons les locataires avec des logements de qualite.",
                                "Your trusted platform for finding the perfect rental property in Tunisia. We connect tenants with quality homes.",
                                "منصتكم الموثوقة للعثور على السكن الايجاري المثالي في تونس. نربط المستاجرين بمنازل عالية الجودة."
                            )}
                        </p>
                        <div className="footer-socials">
                            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                                <i className="bi bi-facebook"></i>
                            </a>
                            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                                <i className="bi bi-instagram"></i>
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                                <i className="bi bi-twitter-x"></i>
                            </a>
                            <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                                <i className="bi bi-linkedin"></i>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="footer-col">
                        <h4 className="footer-heading">{t("Liens rapides", "Quick Links", "روابط سريعة")}</h4>
                        <ul className="footer-links">
                            <li><Link to="/">{t("Accueil", "Home", "الرئيسية")}</Link></li>
                            <li><Link to="/about">{t("A propos", "About Us", "من نحن")}</Link></li>
                            <li><Link to="/homes">{t("Biens", "Properties", "العقارات")}</Link></li>
                            <li><Link to="/partnership">{t("Partenariat", "Partnership", "الشراكة")}</Link></li>
                            <li><Link to="/contactPage">{t("Contact", "Contact", "اتصل بنا")}</Link></li>
                        </ul>
                    </div>

                    {/* Services */}
                    <div className="footer-col">
                        <h4 className="footer-heading">{t("Services", "Services", "الخدمات")}</h4>
                        <ul className="footer-links">
                            <li><Link to="/homes">{t("Locations", "Rental Properties", "عقارات للايجار")}</Link></li>
                            <li><Link to="/homes">{t("Logements etudiants", "Student Housing", "سكن طلابي")}</Link></li>
                            <li><Link to="/homes">{t("Sejours courte duree", "Short-term Stays", "اقامات قصيرة")}</Link></li>
                            <li><Link to="/partnership">{t("Programme partenaire", "Partner Program", "برنامج الشركاء")}</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div className="footer-col">
                        <h4 className="footer-heading">{t("Contact", "Contact", "اتصل بنا")}</h4>
                        <ul className="footer-contact-list">
                            <li>
                                <i className="bi bi-envelope"></i>
                                <span>yassine.charcheri@gmail.com</span>
                            </li>
                            <li>
                                <i className="bi bi-telephone"></i>
                                <span>+216 92 037 668</span>
                            </li>
                            <li>
                                <i className="bi bi-geo-alt"></i>
                                <span>{t("Tunis, Tunisie", "Tunis, Tunisia", "تونس، تونس")}</span>
                            </li>
                            <li>
                                <i className="bi bi-clock"></i>
                                <span>{t("Lun - Sam : 09:00 - 18:00", "Mon - Sat: 09:00 - 18:00", "الاثنين - السبت: 09:00 - 18:00")}</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="footer-bottom">
                <div className="container">
                    <div className="footer-bottom-inner">
                        <p>&copy; {new Date().getFullYear()} TuniLoc. {t("Tous droits reserves.", "All rights reserved.", "جميع الحقوق محفوظة.")}</p>
                        <div className="footer-bottom-links">
                            <Link to="/privacy-policy">{t("Politique de confidentialite", "Privacy Policy", "سياسة الخصوصية")}</Link>
                            <Link to="/terms-of-service">{t("Conditions d'utilisation", "Terms of Service", "شروط الاستخدام")}</Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;