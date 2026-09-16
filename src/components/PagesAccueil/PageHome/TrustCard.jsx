import React from 'react';

const TrustCard = ({ variant, image, alt, label, caption }) => {
  return (
    <div className={`hdp-trust-card hdp-trust-card--${variant}`}>
      <div className="hdp-trust-card__frame">
        <img src={image} alt={alt} className="hdp-trust-card__image" />
        <div className="hdp-trust-card__label">{label}</div>
      </div>
      <p className="hdp-trust-card__caption">{caption}</p>
    </div>
  );
};

export default TrustCard;
