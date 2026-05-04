import { useCallback, useEffect, useRef } from "react";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import { Link } from "react-router-dom";
import { useLanguage } from "../Language/LanguageContext";
import LanguageDropdown from "../Language/LanguageDropdown";
import { useTheme } from "../DarkMode/ThemeContext";
import "./Header.css";

function Header() {
    const { t, isArabic } = useLanguage();
    const { darkMode, toggleDarkMode } = useTheme();
    const navbarRef = useRef(null);
    const toggleRef = useRef(null);
    const lastScrollY = useRef(0);
    const ticking = useRef(false);

    // Handle scroll behavior - hide on scroll down, show on scroll up
    useEffect(() => {
        const handleScroll = () => {
            const navbar = navbarRef.current;
            if (!navbar) return;

            const currentScrollY = window.scrollY;
            
            // Don't hide navbar if we're at the top of the page (within 100px)
            if (currentScrollY < 100) {
                navbar.classList.remove('header--hidden');
                navbar.classList.remove('header--visible');
                lastScrollY.current = currentScrollY;
                return;
            }

            // Scrolling down - hide navbar
            if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
                navbar.classList.add('header--hidden');
                navbar.classList.remove('header--visible');
            } 
            // Scrolling up - show navbar
            else if (currentScrollY < lastScrollY.current) {
                navbar.classList.remove('header--hidden');
                navbar.classList.add('header--visible');
            }

            lastScrollY.current = currentScrollY;
        };

        const requestTick = () => {
            if (!ticking.current) {
                requestAnimationFrame(() => {
                    handleScroll();
                    ticking.current = false;
                });
                ticking.current = true;
            }
        };

        window.addEventListener('scroll', requestTick, { passive: true });
        
        return () => {
            window.removeEventListener('scroll', requestTick);
        };
    }, []);

    // Handle keyboard navigation for navbar collapse
    const handleKeyDown = useCallback((event) => {
        // Close navbar on Escape key
        if (event.key === 'Escape') {
            const collapseElement = navbarRef.current?.querySelector('.navbar-collapse.show');
            const toggleButton = toggleRef.current;
            
            if (collapseElement && toggleButton) {
                toggleButton.click();
                toggleButton.focus();
            }
        }
    }, []);

    // Trap focus within expanded navbar on mobile
    useEffect(() => {
        const navbar = navbarRef.current;
        if (!navbar) return;

        const handleFocusTrap = (event) => {
            const collapseElement = navbar.querySelector('.navbar-collapse.show');
            if (!collapseElement) return;

            const focusableElements = collapseElement.querySelectorAll(
                'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
            );
            
            if (focusableElements.length === 0) return;

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            // Trap focus within navbar when expanded
            if (event.key === 'Tab') {
                if (event.shiftKey && document.activeElement === firstElement) {
                    event.preventDefault();
                    lastElement.focus();
                } else if (!event.shiftKey && document.activeElement === lastElement) {
                    event.preventDefault();
                    firstElement.focus();
                }
            }
        };

        navbar.addEventListener('keydown', handleKeyDown);
        navbar.addEventListener('keydown', handleFocusTrap);

        return () => {
            navbar.removeEventListener('keydown', handleKeyDown);
            navbar.removeEventListener('keydown', handleFocusTrap);
        };
    }, [handleKeyDown]);

    // Safe toggle with error handling
    const handleThemeToggle = useCallback(() => {
        try {
            toggleDarkMode();
        } catch (error) {
            console.error('Theme toggle failed:', error);
            // Fail silently - theme toggle is non-critical
        }
    }, [toggleDarkMode]);

    return(
        <header role="banner" ref={navbarRef}>
            <div className="container">
                <nav aria-label={t('Navigation principale', 'Main navigation', 'التنقل الرئيسي')}>
                    <Navbar expand="lg">
                        <button
                            type="button"
                            className="tl-icon-btn header-dark-toggle"
                            onClick={handleThemeToggle}
                            aria-label={darkMode ? t('Activer le mode clair', 'Switch to light mode', 'التبديل إلى الوضع الفاتح') : t('Activer le mode sombre', 'Switch to dark mode', 'التبديل إلى الوضع الداكن')}
                            aria-pressed={darkMode}
                            title={darkMode ? t('Mode clair', 'Light mode', 'الوضع الفاتح') : t('Mode sombre', 'Dark mode', 'الوضع الداكن')}
                        >
                            {darkMode ? (
                                <svg 
                                    viewBox="0 0 24 24" 
                                    fill="none" 
                                    stroke="currentColor" 
                                    strokeWidth="2" 
                                    className="tl-icon"
                                    aria-hidden="true"
                                    focusable="false"
                                >
                                    <circle cx="12" cy="12" r="5" />
                                    <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                                    <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                                </svg>
                            ) : (
                                <svg 
                                    viewBox="0 0 24 24" 
                                    fill="none" 
                                    stroke="currentColor" 
                                    strokeWidth="2" 
                                    className="tl-icon"
                                    aria-hidden="true"
                                    focusable="false"
                                >
                                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                                </svg>
                            )}
                        </button>
                        <Navbar.Brand 
                            href="/" 
                            className="logo"
                            aria-label={t("TuniLoc - Retour à l'accueil", 'TuniLoc - Back to home', 'تونيلوك - العودة إلى الصفحة الرئيسية')}
                        >
                            <span aria-hidden="true">TuniLoc</span>
                        </Navbar.Brand>
                        <Navbar.Toggle 
                            ref={toggleRef}
                            aria-controls="basic-navbar-nav"
                            aria-label={t('Ouvrir le menu', 'Open menu', 'فتح القائمة')}
                        />
                        <Navbar.Collapse id="basic-navbar-nav">
                            <Nav className={`ms-auto ${isArabic ? 'flex-row-reverse' : ''}`}>
                                <Link 
                                    to="/" 
                                    className="navlink"
                                    aria-label={t('Aller à l\'accueil', 'Go to home page', 'الذهاب إلى الصفحة الرئيسية')}
                                >
                                    {t('Accueil', 'Home', 'الصفحة الرئيسية')}
                                </Link>
                                <Link 
                                    to="/about" 
                                    className="navlink"
                                    aria-label={t('Aller à la page à propos', 'Go to about page', 'الذهاب إلى صفحة من نحن')}
                                >
                                    {t('A propos', 'About', 'من نحن')}
                                </Link>
                                <Link 
                                    to="/Partnership" 
                                    className="navlink"
                                    aria-label={t('Aller à la page partenariats', 'Go to partnerships page', 'الذهاب إلى صفحة الشراكات')}
                                >
                                    {t('Partenariats', 'Partnerships', 'الشراكات')}
                                </Link>
                                <Link 
                                    to="/contactPage" 
                                    className="navlink"
                                    aria-label={t('Aller à la page contact', 'Go to contact page', 'الذهاب إلى صفحة اتصل بنا')}
                                >
                                    {t('Contact', 'Contact', 'اتصل بنا')}
                                </Link>

                                <Link 
                                    to="/auth" 
                                    className="btn-nav-signin"
                                    aria-label={t('Se connecter à votre compte', 'Sign in to your account', 'تسجيل الدخول إلى حسابك')}
                                >
                                    {t('Se connecter', 'Sign In', 'تسجيل الدخول')}
                                </Link>

                                <LanguageDropdown className="header-lang-dropdown" />
                            </Nav>
                        </Navbar.Collapse>
                    </Navbar>
                </nav>
            </div>
        </header> 
    );
}
export default Header;