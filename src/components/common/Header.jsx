import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import { Link } from "react-router-dom";
import { useLanguage } from "./LanguageContext";
import LanguageDropdown from "./LanguageDropdown";
import { useTheme } from "./ThemeContext";

function Header() {
    const { t } = useLanguage();
    const { darkMode, toggleDarkMode } = useTheme();

    return(
        <header>
            <div className="container">
                <Navbar expand="lg">
                    <button
                        type="button"
                        className="tl-icon-btn header-dark-toggle"
                        onClick={toggleDarkMode}
                        aria-label={darkMode ? t('Activer le mode clair', 'Switch to light mode', 'التبديل إلى الوضع الفاتح') : t('Activer le mode sombre', 'Switch to dark mode', 'التبديل إلى الوضع الداكن')}
                        title={darkMode ? t('Mode clair', 'Light mode', 'الوضع الفاتح') : t('Mode sombre', 'Dark mode', 'الوضع الداكن')}
                    >
                        {darkMode ? (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="17" height="17">
                                <circle cx="12" cy="12" r="5" />
                                <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                                <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="17" height="17">
                                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                            </svg>
                        )}
                    </button>
                    <Navbar.Brand href="/" className="logo">TuniLoc</Navbar.Brand>
                    <Navbar.Toggle aria-controls="basic-navbar-nav" />
                    <Navbar.Collapse id="basic-navbar-nav">
                        <Nav className="ms-auto">
                            {/* Liens de navigation existants */}
                            <Link to="/" className="navlink">{t('Accueil', 'Home', 'الصفحة الرئيسية')}</Link>
                            <Link to="/about" className="navlink">{t('A propos', 'About', 'من نحن')}</Link>
                            <Link to="/Partnership" className="navlink">{t('Partenariats', 'Partnerships', 'الشراكات')}</Link>
                            <Link to="/contactPage" className="navlink">{t('Contact', 'Contact', 'اتصل بنا')}</Link>

                            <Link to="/auth" className="btn-nav-signin">
                                {t('Se connecter', 'Sign In', 'تسجيل الدخول')}
                            </Link>

                            <LanguageDropdown className="header-lang-dropdown" />
                        </Nav>
                    </Navbar.Collapse>
                </Navbar>
            </div>
        </header> 
    );
}
export default Header;