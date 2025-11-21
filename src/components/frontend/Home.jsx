import React from "react";
import TextType from "./text-type";
import Header from "../common/Header";
import Footer from "../common/footer";
import Features_Section from "./feature_section";
import AboutComponent from "../common/AboutComponent";
import Testimonials from "./testimonials";
function Home() {
return (
    <>
        <Header/>
        <main>

            {/*hero section*/}
            <div className="section-1">
                <div className="hero d-flex align-items-center justify-content-center min-vh-75">
                    <div className="container">
                        <div className="text-center ">
                            <TextType 
                              text="welcome to Tuniloc"
                              as="h3"
                              typingSpeed={80}
                              pauseDuration={10000}
                            />
                            <br />
                            <h1>"Find your place <br/> Anytime, anywhere"</h1>
                            <div className="justify-content-center mt-5 d-flex" >
                                <a className="btn btn-primary">Contact Now</a>
                                <a className="btn btn-secondary ms-5">Discover</a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/*Available Now Section*/}
            <section className="section-3 py-5">
                <div className="container">
                    {/* Section Header */}
                    <div className="text-center mb-5">
                        <span className="section-tag">AVAILABLE NOW</span>
                        <h2 className="section-title mt-3">Ready-to-Book Stays</h2>
                        <p className="section-description">
                            Explore curated listings available right now, offering comfort, convenience, and verified quality.
                        </p>
                    </div>

                    {/* Properties Grid */}
                    <div className="row g-4">
                        {/* Property Card 1 */}
                        <div className="col-lg-4 col-md-6">
                            <div className="property-card">
                                <div className="property-image">
                                    <img 
                                        src="https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&h=400&fit=crop" 
                                        alt="Modern Apartment"
                                    />
                                    <div className="property-badge">Featured</div>
                                </div>
                                <div className="property-content">
                                    <div className="property-header">
                                        <h3 className="property-title">Modern Apartment in Tunis</h3>
                                        <span className="property-price">850 DT<span>/month</span></span>
                                    </div>
                                    <p className="property-location">📍 Centre Ville, Tunis</p>
                                    <div className="property-features">
                                        <span>🛏️ 3 Beds</span>
                                        <span>🚿 2 Baths</span>
                                        <span>📐 120m²</span>
                                    </div>
                                </div>
                                <div className="property-overlay">
                                    <p className="overlay-description">
                                        Spacious modern apartment in the heart of Tunis. Features include air conditioning, fully equipped kitchen, and stunning city views.
                                    </p>
                                    <button className="btn-reserve">Reserve Now</button>
                                </div>
                            </div>
                        </div>

                        {/* Property Card 2 */}
                        <div className="col-lg-4 col-md-6">
                            <div className="property-card">
                                <div className="property-image">
                                    <img 
                                        src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&h=400&fit=crop" 
                                        alt="Cozy Villa"
                                    />
                                    <div className="property-badge new">New</div>
                                </div>
                                <div className="property-content">
                                    <div className="property-header">
                                        <h3 className="property-title">Cozy Villa with Garden</h3>
                                        <span className="property-price">1200 DT<span>/month</span></span>
                                    </div>
                                    <p className="property-location">📍 La Marsa, Tunis</p>
                                    <div className="property-features">
                                        <span>🛏️ 4 Beds</span>
                                        <span>🚿 3 Baths</span>
                                        <span>📐 200m²</span>
                                    </div>
                                </div>
                                <div className="property-overlay">
                                    <p className="overlay-description">
                                        Beautiful villa with private garden and pool. Perfect for families. Close to beaches and international schools.
                                    </p>
                                    <button className="btn-reserve">Reserve Now</button>
                                </div>
                            </div>
                        </div>

                        {/* Property Card 3 */}
                        <div className="col-lg-4 col-md-6">
                            <div className="property-card">
                                <div className="property-image">
                                    <img 
                                        src="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&h=400&fit=crop" 
                                        alt="Studio Apartment"
                                    />
                                    <div className="property-badge hot">Hot Deal</div>
                                </div>
                                <div className="property-content">
                                    <div className="property-header">
                                        <h3 className="property-title">Charming Studio Downtown</h3>
                                        <span className="property-price">450 DT<span>/month</span></span>
                                    </div>
                                    <p className="property-location">📍 Lafayette, Tunis</p>
                                    <div className="property-features">
                                        <span>🛏️ 1 Bed</span>
                                        <span>🚿 1 Bath</span>
                                        <span>📐 45m²</span>
                                    </div>
                                </div>
                                <div className="property-overlay">
                                    <p className="overlay-description">
                                        Compact and efficient studio perfect for students or young professionals. Walking distance to cafes and public transport.
                                    </p>
                                    <button className="btn-reserve">Reserve Now</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* View More Button */}
                    <div className="text-center mt-5">
                        <button className="btn-view-more">
                            View All Properties
                            <span className="arrow-icon">→</span>
                        </button>
                    </div>
                </div>
            </section>

            {/*features section*/}
            <Features_Section/>

            {/*about us section*/}
            <AboutComponent/>
            

            {/* Testimonials Section */}
            <Testimonials/>
            

        </main>
        <Footer/>
        
    </>
);
}

export default Home;