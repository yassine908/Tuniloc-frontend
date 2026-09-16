import { useCallback, useEffect, useRef } from "react";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import { NavLink } from "react-router-dom";
import { useLanguage } from "../Language/LanguageContext";
import LanguageDropdown from "../Language/LanguageDropdown";
import logo from "../../../assets/logo sans background.png"; // ⚠️ adjust the relative depth if this file lives elsewhere
import "./Header.css";

function Header() {
    const { t, isArabic } = useLanguage();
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

    // Helper for NavLink active class (react-router v7 exposes { isActive })
    const navLinkClass = ({ isActive }) =>
        `navlink${isActive ? ' navlink--active' : ''}`;

    return (
        <header role="banner" ref={navbarRef}>
            <div className="container">
                <nav aria-label={t('Navigation principale', 'Main navigation', 'التنقل الرئيسي')}>
                    <Navbar expand="lg">
                        <Navbar.Brand
                            href="/"
                            className="logo"
                            aria-label={t("TuniLoc - Retour à l'accueil", 'TuniLoc - Back to home', 'تونيلوك - العودة إلى الصفحة الرئيسية')}
                        >
                            <img src={logo} alt="TuniLoc" className="logo-img" />
                        </Navbar.Brand>
                        <Navbar.Toggle
                            ref={toggleRef}
                            aria-controls="basic-navbar-nav"
                            aria-label={t('Ouvrir le menu', 'Open menu', 'فتح القائمة')}
                        />
                        <Navbar.Collapse id="basic-navbar-nav">
                            {/* Primary links: sit right after the logo, left-aligned, like the reference */}
                            <Nav className={`tl-nav-primary ${isArabic ? 'flex-row-reverse' : ''}`}>
                                <NavLink
                                    to="/"
                                    end
                                    className={navLinkClass}
                                    aria-label={t('Aller à l\'accueil', 'Go to home page', 'الذهاب إلى الصفحة الرئيسية')}
                                >
                                    {t('Accueil', 'Home', 'الصفحة الرئيسية')}
                                </NavLink>
                                <NavLink
                                    to="/about"
                                    className={navLinkClass}
                                    aria-label={t('Aller à la page à propos', 'Go to about page', 'الذهاب إلى صفحة من نحن')}
                                >
                                    {t('A propos', 'About', 'من نحن')}
                                </NavLink>
                                <NavLink
                                    to="/Partnership"
                                    className={navLinkClass}
                                    aria-label={t('Aller à la page partenariats', 'Go to partnerships page', 'الذهاب إلى صفحة الشراكات')}
                                >
                                    {t('Partenariats', 'Partnerships', 'الشراكات')}
                                </NavLink>
                                <NavLink
                                    to="/contactPage"
                                    className={navLinkClass}
                                    aria-label={t('Aller à la page contact', 'Go to contact page', 'الذهاب إلى صفحة اتصل بنا')}
                                >
                                    {t('Contact', 'Contact', 'اتصل بنا')}
                                </NavLink>
                            </Nav>

                            {/* Utility group: pinned to the far right, CTA last — like the reference */}
                            <Nav className={`tl-nav-utility ms-auto ${isArabic ? 'flex-row-reverse' : ''}`}>
                                <LanguageDropdown className="header-lang-dropdown" />
                                <NavLink
                                    to="/auth"
                                    className="btn-nav-signin"
                                    aria-label={t('Se connecter à votre compte', 'Sign in to your account', 'تسجيل الدخول إلى حسابك')}
                                >
                                    {t('Se connecter', 'Sign In', 'تسجيل الدخول')}
                                </NavLink>
                            </Nav>
                        </Navbar.Collapse>
                    </Navbar>
                </nav>
            </div>
        </header>
    );
}
export default Header;