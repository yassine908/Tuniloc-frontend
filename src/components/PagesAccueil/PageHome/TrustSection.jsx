import React from 'react';
import StrokeText from '../../common/StrokeText';
import TrustCard from './TrustCard';

import clientAvatar from '../../../assets/trust/client-avatar.jpg';
import verificationAvatar from '../../../assets/trust/verification-avatar.jpg';
import partnerAvatar from '../../../assets/trust/partner-avatar.jpg';

import './TrustSection.scss';

const TrustSection = () => {
  return (
    <section className="hdp-trust-section">
      <div className="hdp-trust-header">
        <StrokeText
          text="Confiance vérifiée"
          strokeColor="#78C9BA"
          fillColor="#1A3A5A"
          strokeWidth={1.6}
          drawDuration={1.5}
          fillDelay={0.15}
          stagger={0.04}
          ease="power2.out"
          trigger="scroll"
          fillMode="wipe"
          fontSize={120}
          fontWeight={900}
          letterSpacing={-2}
          className="hdp-trust-title"
        />
        <p className="hdp-trust-subtitle">
          Chaque profil est vérifié, chaque réservation confirmée des deux côtés.
        </p>
      </div>

      <div className="hdp-trust-grid">
        <TrustCard
          variant="client"
          image={clientAvatar}
          alt="Illustration d'un client tenant sa carte d'identité vérifiée"
          label="Client vérifié"
          caption="Chaque client confirme son identité avant sa première réservation."
        />
        <TrustCard
          variant="confirmation"
          image={verificationAvatar}
          alt="Illustration d'un client et d'un partenaire confirmant chacun la réservation depuis leur téléphone"
          label="Confirmation bilatérale"
          caption="Client et partenaire valident la réservation, chacun de son côté."
        />
        <TrustCard
          variant="partner"
          image={partnerAvatar}
          alt="Illustration d'un partenaire tenant sa carte d'identité vérifiée avec icône de clé"
          label="Partenaire vérifié"
          caption="Propriétaires et agences valident leur identité avant de publier une annonce."
        />
      </div>
    </section>
  );
};

export default TrustSection;
