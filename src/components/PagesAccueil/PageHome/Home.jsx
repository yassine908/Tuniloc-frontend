import React, { useEffect, useRef } from "react";
import TextType from "./text-type";
import Header from "../../common/Header/Header.jsx";
import Footer from "../../common/Footer/footer.jsx";
import Features_Section from "./Features";
import Testimonials from "./Testimonials";
import CtaCards from "./CtaCards";
import LatestServices from "./LatestService";
import TrustSection from "./TrustSection";
import { useLanguage } from "../../common/Language/LanguageContext";
import heroVideo from "../../../assets/HEROVIDEO.mp4";

const Home = () => {
    const { t } = useLanguage();
    const heroVideoRef = useRef(null);

    useEffect(() => {
        const video = heroVideoRef.current;
        if (!video) return;
        video.muted = true;
        video.defaultMuted = true;
        const playPromise = video.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {});
        }
    }, []);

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
                        <video
                            ref={heroVideoRef}
                            className="hero-video"
                            src={heroVideo}
                            muted
                            playsInline
                            preload="auto"
                            aria-hidden="true"
                            tabIndex="-1"
                            onEnded={(e) => {
                                e.currentTarget.pause();
                                e.currentTarget.currentTime = e.currentTarget.duration;
                            }}
                        />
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

                {/* Trust Section */}
                <div className="reveal">
                    <TrustSection />
                </div>

                {/* Testimonials Section */}
                <div className="reveal">
                    <Testimonials />
                </div>

                {/* CTA Section */}
                <div className="reveal">
                    <CtaCards />
                </div>
            </main>
            <Footer />
        </>
    );
};

export default Home;