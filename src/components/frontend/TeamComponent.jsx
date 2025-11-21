import React from 'react';
import '../../css/team.css';

function Team() {
    const teamMembers = [
        {
            id: 1,
            name: "Yassine Charcheri",
            role: "Chief Executive Officer",
            image: "https://randomuser.me/api/portraits/men/75.jpg",
            description: "The CEO's role in raising a company's corporate IQ is to establish an atmosphere that promotes knowledge sharing and collaboration.",
            github: "#",
            twitter: "#",
            instagram: "#"
        },
        {
            id: 2,
            name: "Amira Ben Salem",
            role: "Property Manager",
            image: "https://randomuser.me/api/portraits/women/68.jpg",
            description: "The emphasis on innovation and technology in our platform has resulted in establishing global benchmarks in property management and development.",
            github: "#",
            twitter: "#",
            instagram: "#"
        },
        {
            id: 3,
            name: "Mehdi Trabelsi",
            role: "Development Manager",
            image: "https://randomuser.me/api/portraits/men/46.jpg",
            description: "Our services encompass the assessment and management of property solutions. We can also be a part of the digital transformation in real estate.",
            github: "#",
            twitter: "#",
            instagram: "#"
        }
    ];

    return (
        <section className="team-section py-5">
            <div className="container">
                {/* Section Header */}
                <div className="text-center mb-5">
                    <span className="section-tag team-tag">BUILDING TEAM</span>
                    <h2 className="section-title mt-3">
                        The Talented People Behind the Scenes<br/>of the Organization
                    </h2>
                </div>

                {/* Team Members Grid */}
                <div className="row g-4 justify-content-center">
                    {teamMembers.map((member) => (
                        <div key={member.id} className="col-lg-4 col-md-6">
                            <div className="team-card">
                                <div className="team-image-container">
                                    <img 
                                        src={member.image} 
                                        alt={member.name}
                                        className="team-image"
                                    />
                                </div>
                                <div className="team-content">
                                    <h3 className="team-name">{member.name}</h3>
                                    <p className="team-role">{member.role}</p>
                                    <p className="team-description">
                                        {member.description}
                                    </p>
                                    <div className="team-social">
                                        <a href={member.github} className="social-link">
                                            <i className="fab fa-github"></i>
                                        </a>
                                        <a href={member.twitter} className="social-link">
                                            <i className="fab fa-twitter"></i>
                                        </a>
                                        <a href={member.instagram} className="social-link">
                                            <i className="fab fa-instagram"></i>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Team;