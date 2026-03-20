import React, { useEffect } from "react";
import TextType from "./text-type";
import Header from "../common/Header";
import Footer from "../common/footer";
import SponsorsBar from "../common/SponsorsBar";
import Features_Section from "./feature_section";
import AboutComponent from "../common/AboutComponent";
import Testimonials from "./testimonials";
import LatestServices from "../clientInterface/latestService";
import { useLanguage } from "../common/LanguageContext";

const Home = () => {
    const { t } = useLanguage();

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                    }
                });
            },
            { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
        );
        document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    return (
        <>
            <Header />
            <main>
                {/* Hero section */}
                <div className="section-1">
                    <div className="hero d-flex align-items-center justify-content-center">
                        <div className="container">
                            <div className="hero-content">
                                <TextType
                                    text={t("bienvenue sur Tuniloc", "welcome to Tuniloc", "مرحبا بكم في تونيلوك")}
                                    as="h3"
                                    typingSpeed={80}
                                    pauseDuration={10000}
                                />
                                <h1 className="hero-title">
                                    {t(
                                        "Trouvez votre place a tout moment, partout",
                                        "Find your place Anytime, anywhere",
                                        "اعثر على مكانك في اي وقت ومن اي مكان"
                                    )}
                                </h1>
                                <div className="hero-cta-group">
                                    <a href="/contactPage" className="hero-btn-primary">
                                        {t("Contactez-nous", "Contact Now", "تواصل معنا")}
                                    </a>
                                    <a href="/homes" className="hero-btn-secondary">
                                        {t("Decouvrir", "Discover", "اكتشف")}
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Latest Listings Section */}
                <div className="reveal">
                    <LatestServices />
                </div>

                {/* Features section */}
                <div className="reveal">
                    <Features_Section />
                </div>

                {/* About us section */}
                <div className="reveal">
                    <AboutComponent />
                </div>

                {/* Testimonials Section */}
                <div className="reveal">
                    <Testimonials />
                </div>
            </main>
            <SponsorsBar />
            <Footer />
        </>
    );
};

export default Home;