import React, { useEffect } from "react";
import TextType from "./text-type";
import Header from "../../common/Header/Header.jsx";
import Footer from "../../common/Footer/footer.jsx";
import SponsorsBar from "../../common/SponsorsBar";
import Features_Section from "./Features";
import Testimonials from "./Testimonials";
import LatestServices from "./LatestService";
import { useLanguage } from "../../common/Language/LanguageContext";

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
                        <div className="hero-frame-container">
                            <div className="hero-frame">
                                
                                {/* Empty top spacing since header is now global */}
                                <div className="hero-frame-top-spacer" />
                                
                                {/* Hero Body Content */}
                                <div className="hero-frame-body text-start">
                                    <div className="hero-subtitle-wrap">
                                        <TextType
                                            text={t("bienvenue sur Tuniloc", "welcome to Tuniloc", "مرحبا بكم في تونيلوك")}
                                            as="h3"
                                            typingSpeed={80}
                                            pauseDuration={10000}
                                        />
                                    </div>
                                    <h1 className="hero-title">
                                        {t(
                                            "Trouvez votre place a tout moment, partout",
                                            "Find your place Anytime, anywhere",
                                            "اعثر على مكانك في اي وقت ومن اي مكان"
                                        )}
                                    </h1>
                                </div>
                                
                                {/* Hero Footer Description */}
                                <div className="hero-frame-footer">
                                    <p className="hero-description-text">
                                        {t(
                                            "TuniLoc est votre plateforme de confiance pour trouver et réserver les meilleurs hébergements en Tunisie. Des villas de luxe aux appartements modernes, découvrez l'endroit idéal pour votre prochain séjour.",
                                            "TuniLoc is your trusted platform to find and book the best accommodations in Tunisia. From luxury villas to modern apartments, discover the perfect place for your next stay.",
                                            "تونيلوك هي منصتك الموثوقة للعثور على أفضل أماكن الإقامة وحجزها في تونس. من الفيلات الفاخرة إلى الشقق الحديثة، اكتشف المكان المثالي لإقامتك القادمة."
                                        )}
                                    </p>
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