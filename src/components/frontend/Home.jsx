import React, { useEffect } from "react";
import TextType from "./text-type";
import Header from "../common/Header";
import Footer from "../common/footer";
import Features_Section from "./feature_section";
import AboutComponent from "../common/AboutComponent";
import Testimonials from "./testimonials";
import LatestServices from "../clientInterface/latestService";

const Home = () => {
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
                                    text="welcome to Tuniloc"
                                    as="h3"
                                    typingSpeed={80}
                                    pauseDuration={10000}
                                />
                                <h1 className="hero-title">
                                    "Find your place <br /> Anytime, anywhere"
                                </h1>
                                <div className="hero-cta-group">
                                    <a href="/contactPage" className="hero-btn-primary">
                                        Contact Now
                                    </a>
                                    <a href="/homes" className="hero-btn-secondary">
                                        Discover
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
            <Footer />
        </>
    );
};

export default Home;