import React from "react";

function Testimonials(){
    return(
        <section className="section-4 py-5">
                <div className="container">
                    {/* Section Header */}
                    <div className="text-center mb-5">
                        <span className="section-tag testimonials-tag">TESTIMONIALS</span>
                        <h2 className="section-title mt-3">What people are saying about us</h2>
                        <p className="section-description">
                            Discover why our clients trust TuniLoc for their rental needs across Tunisia.
                        </p>
                    </div>

                    {/* Testimonials Grid */}
                    <div className="row g-4">
                        {/* Testimonial Card 1 */}
                        <div className="col-lg-4 col-md-6">
                            <div className="testimonial-card">
                                <div className="stars-rating">
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                </div>
                                <p className="testimonial-text">
                                    "Finding an apartment in Tunis was challenging until I discovered TuniLoc. Their platform made it incredibly easy to browse verified listings. I found my dream apartment in just two weeks!"
                                </p>
                                <div className="testimonial-author">
                                    <img 
                                        src="https://randomuser.me/api/portraits/women/44.jpg" 
                                        alt="Sarah Martinez"
                                        className="author-image"
                                    />
                                    <div className="author-info">
                                        <h4 className="author-name">Sarah Martinez</h4>
                                        <p className="author-role">Student</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Testimonial Card 2 */}
                        <div className="col-lg-4 col-md-6">
                            <div className="testimonial-card">
                                <div className="stars-rating">
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                </div>
                                <p className="testimonial-text">
                                    "TuniLoc's customer service is exceptional. They helped me throughout the entire rental process, from viewing to signing the contract. Highly professional and trustworthy!"
                                </p>
                                <div className="testimonial-author">
                                    <img 
                                        src="https://randomuser.me/api/portraits/men/32.jpg" 
                                        alt="Ahmed Ben Ali"
                                        className="author-image"
                                    />
                                    <div className="author-info">
                                        <h4 className="author-name">Ahmed Ben Ali</h4>
                                        <p className="author-role">Engineer</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Testimonial Card 3 */}
                        <div className="col-lg-4 col-md-6">
                            <div className="testimonial-card">
                                <div className="stars-rating">
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                </div>
                                <p className="testimonial-text">
                                    "As a property owner, TuniLoc made renting out my apartment stress-free. The platform connected me with quality tenants quickly. I couldn't be happier with the service!"
                                </p>
                                <div className="testimonial-author">
                                    <img 
                                        src="https://randomuser.me/api/portraits/women/65.jpg" 
                                        alt="Leila Trabelsi"
                                        className="author-image"
                                    />
                                    <div className="author-info">
                                        <h4 className="author-name">Leila Trabelsi</h4>
                                        <p className="author-role">Property Owner</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Carousel Dots */}
                    <div className="carousel-dots text-center mt-4">
                        <span className="dot active"></span>
                        <span className="dot"></span>
                        <span className="dot"></span>
                    </div>
                </div>
            </section>
    );
}export default Testimonials