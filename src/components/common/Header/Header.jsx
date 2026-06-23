import { useCallback, useEffect, useRef, useState } from "react";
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
    const [isScrolled, setIsScrolled] = useState(false);

    // Handle scroll behavior - hide on scroll down, show on scroll up, transparent at top of homepage
    useEffect(() => {
        const handleScroll = () => {
            const navbar = navbarRef.current;
            if (!navbar) return;

            const currentScrollY = window.scrollY;
            const isHome = window.location.pathname === "/";
            
            // Set scrolled state for class toggling
            const scrolled = currentScrollY >= 80;
            setIsScrolled(scrolled);

            // Homepage specific: keep header transparent and visible at top
            if (isHome && currentScrollY < 80) {
                navbar.classList.remove('header--hidden');
                navbar.classList.remove('header--visible');
                navbar.classList.remove('header--homepage-hidden');
                lastScrollY.current = currentScrollY;
                return;
            }
            
            // Don't hide navbar if we're near the top of any page (within 100px)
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

        // Initialize state on mount
        handleScroll();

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

    const isHome = window.location.pathname === "/";
    const headerClass = `app-header ${isHome ? 'header--homepage' : 'header--otherpage'} ${isScrolled ? 'header--scrolled' : 'header--top'}`;

    return (
        <header role="banner" ref={navbarRef} className={headerClass}>
            <div className="container">
                <nav aria-label={t('Navigation principale', 'Main navigation', 'التنقل الرئيسي')}>
                    <Navbar expand="lg">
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
                            <Nav className="mx-auto align-items-center">
                                <Link 
                                    to="/" 
                                    className="navlink"
                                    aria-label={t('Aller à l\'accueil', 'Go to home page', 'الذهاب إلى الصفحة الرئيسية')}
                                >
                                    {t('Accueil', 'Home', 'الصفحة الرئيسية')}
                                </Link>
                                <Link 
                                    to="/homes" 
                                    className="navlink"
                                    aria-label={t('Aller aux hébergements', 'Go to properties page', 'الذهاب إلى صفحة العقارات')}
                                >
                                    {t('Hébergements', 'Properties', 'العقارات')}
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
                            </Nav>

                            <div className="nav-actions d-flex align-items-center gap-3 ms-auto">
                                <span className="nav-phone d-none d-xl-inline-block">
                                    +216 71 123 456
                                </span>

                                <button
                                    type="button"
                                    className="nav-theme-toggle"
                                    onClick={handleThemeToggle}
                                    aria-label={darkMode ? t('Activer le mode clair', 'Switch to light mode', 'التبديل إلى الوضع الفاتح') : t('Activer le mode sombre', 'Switch to dark mode', 'التبديل إلى الوضع الداكن')}
                                    aria-pressed={darkMode}
                                    title={darkMode ? t('Mode clair', 'Light mode', 'الوضع الفاتح') : t('Mode sombre', 'Dark mode', 'الوضع الداكن')}
                                >
                                    {darkMode ? (
                                        <i className="bi bi-sun" aria-hidden="true"></i>
                                    ) : (
                                        <i className="bi bi-moon-stars" aria-hidden="true"></i>
                                    )}
                                </button>

                                <LanguageDropdown className="header-lang-dropdown" />

                                <Link 
                                    to="/auth" 
                                    className="btn-nav-signin"
                                    aria-label={t('Se connecter à votre compte', 'Sign in to your account', 'تسجيل الدخول إلى حسابك')}
                                >
                                    {t('Se connecter', 'Sign In', 'تسجيل الدخول')}
                                </Link>
                            </div>
                        </Navbar.Collapse>
                    </Navbar>
                </nav>
            </div>
        </header> 
    );
}

export default Header;