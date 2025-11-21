import React from "react";
import about_us from '../../assets/about_us.png';

function AboutComponent(){
    return(
        <section className="section-2 py-5">
                <div className="container">
                    <div className="row align-items-center">
                        {/* Left Side - Text Content */}
                        <div className="col-lg-6 mb-6 mb-lg-5">
                            <h3>About Us </h3>
                            <h2 className="mt-3 mb-4">Our Dream is Global Housing Transformation</h2>
                            <p className="about-text">
                                TuniLoc was founded by passionate real estate professionals who believed everyone deserves access to quality housing. Their shared vision was to create a digital platform that connects people with their perfect homes across Tunisia. United by their belief in the transformational power of finding the right place, they embarked on a journey to build 'TuniLoc'. With relentless dedication, they gathered a team of experts and launched this innovative platform, creating a trusted community of renters and property owners, all connected by the desire to find, rent, and thrive.
                            </p>
                        </div>

                        {/* Right Side - Image & Stats */}
                        <div className="col-lg-6 mt-5">
                            <div className="about-image-container mt-5 mb-4">
                                <img 
                                    src={about_us} 
                                    alt="Real Estate Team" 
                                    className="img-fluid rounded-4"
                                />
                            </div>

                            {/* Stats Grid */}
                            <div className="row g-3">
                                <div className="col-6">
                                    <div className="stat-card">
                                        <h3 className="stat-number">5+</h3>
                                        <p className="stat-label">Years Experience</p>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="stat-card">
                                        <h3 className="stat-number">100+</h3>
                                        <p className="stat-label">Properties Listed</p>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="stat-card">
                                        <h3 className="stat-number">500+</h3>
                                        <p className="stat-label">Happy Clients</p>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="stat-card">
                                        <h3 className="stat-number">98%</h3>
                                        <p className="stat-label">Satisfaction Rate</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
    );
}

export default AboutComponent;