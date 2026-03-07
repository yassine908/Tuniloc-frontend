import React from "react";


function Features_Section() {
  const features = [
    {
      id: 1,
      icon: "fas fa-search",
      title: "Easy Search",
      description: "Find properties quickly with our advanced search filters",
    },
    {
      id: 2,
      icon: "fas fa-shield-alt",
      title: "Secure Transactions",
      description: "Safe and secure payment methods for all transactions",
    },
    {
      id: 3,
      icon: "fas fa-headset",
      title: "24/7 Support",
      description: "Our customer support team is always here to help",
    },
    {
      id: 4,
      icon: "fas fa-map-marker-alt",
      title: "Wide Coverage",
      description: "Properties available across all regions of Tunisia",
    },
  ];

  return (
    <section className="features-section">
      <div className="container">
        <div className="features-header">
          <span className="section-kicker">WHY TUNILOC</span>
          <h2>Why Choose TuniLoc?</h2>
          <p className="section-subtitle">
            Everything you need to find, rent and settle in your ideal property
            across Tunisia.
          </p>
        </div>
        <div className="row g-4">
          {features.map((feature) => (
            <div key={feature.id} className="col-lg-3 col-md-6">
              <div className="feature-card text-center">
                <i className={`${feature.icon} feature-icon`}></i>
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features_Section;
