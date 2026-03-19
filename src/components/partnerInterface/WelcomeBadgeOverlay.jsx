import React, { useState, useEffect, useRef } from 'react';
import Lanyard from './Lanyard';
import './WelcomeBadgeOverlay.css';

const WelcomeBadgeOverlay = ({ onClose, partnerName = 'Partenaire' }) => {
  const [isClosing, setIsClosing]   = useState(false);
  const [cardReady, setCardReady]   = useState(false);
  const autoCloseRef                = useRef(null);

  /*
   * SEQUENCE:
   *  0.0s  — overlay fades in, lanyard drops & swings (Physics runs automatically)
   *  1.5s  — card slides up via CSS animation (cardRiseUp keyframe)
   *  2.22s — card pointer-events enabled
   *  2.2s+ — content items stagger in one by one
   * 10.0s  — auto-close
   */
  useEffect(() => {
    // Enable pointer events on card just after it finishes rising
    const readyTimer = setTimeout(() => setCardReady(true), 2220);

    // Auto-close after 10s
    autoCloseRef.current = setTimeout(handleClose, 10000);

    return () => {
      clearTimeout(readyTimer);
      clearTimeout(autoCloseRef.current);
    };
  }, []);

  const handleClose = () => {
    if (isClosing) return;
    clearTimeout(autoCloseRef.current);
    setIsClosing(true);
    setTimeout(onClose, 460);
  };

  return (
    <div className={`welcome-badge-overlay ${isClosing ? 'closing' : ''}`}>

      {/* ── BACKDROP (click to close) ── */}
      <div className="badge-overlay-backdrop" onClick={handleClose} />

      {/* ── LANYARD — physics starts immediately ── */}
      <div className="lanyard-container">
        <Lanyard position={[0, 0, 30]} gravity={[0, -40, 0]} fov={20} transparent={true} />
      </div>

      {/* ── CARD — animates up after 1.5s ── */}
      <div className={`welcome-badge-content-wrapper ${cardReady ? 'ready' : ''}`}>

        {/* Visual rope connector between lanyard bottom and card top */}
        <div className="badge-rope-connector">
          <div className="badge-rope-line" />
          <div className="badge-rope-hook" />
        </div>

        <div className="welcome-badge-content">

          {/* Drag handle */}
          <div className="badge-handle" />

          {/* Close button */}
          <button className="badge-close-btn" onClick={handleClose} aria-label="Fermer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          <div className="badge-message">

            {/* Kicker pill */}
            <div className="badge-kicker">
              <span className="badge-kicker-dot" />
              NOUVEAU PARTENAIRE
            </div>

            {/* Icon */}
            <div className="badge-icon" aria-hidden="true">
              <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="badgeGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%"   stopColor="#3278e0" />
                    <stop offset="100%" stopColor="#00c8a0" />
                  </linearGradient>
                  <linearGradient id="badgeGradInner" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%"   stopColor="#58a5ff" />
                    <stop offset="100%" stopColor="#00c8a0" />
                  </linearGradient>
                  <filter id="badgeGlow">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
                {/* Outer glow circle */}
                <circle cx="32" cy="32" r="30" fill="url(#badgeGrad)" opacity="0.12" />
                {/* Main shield */}
                <path
                  d="M32 6L10 16v14c0 12.1 9.3 23.4 22 26 12.7-2.6 22-13.9 22-26V16L32 6z"
                  fill="url(#badgeGradInner)"
                  opacity="0.18"
                />
                <path
                  d="M32 10L13 19v11c0 10.2 7.8 19.7 19 22 11.2-2.3 19-11.8 19-22V19L32 10z"
                  fill="url(#badgeGrad)"
                  filter="url(#badgeGlow)"
                />
                {/* Star */}
                <path
                  d="M32 22l2.9 5.9 6.5.95-4.7 4.6 1.1 6.5L32 37.1l-5.8 3.05 1.1-6.5-4.7-4.6 6.5-.95L32 22z"
                  fill="white"
                  opacity="0.95"
                />
              </svg>
              <span className="badge-icon-ring" />
            </div>

            {/* Heading */}
            <h2 className="badge-title">Bienvenue, {partnerName} 🎉</h2>
            <p className="badge-subtitle">Votre profil partenaire est maintenant actif</p>

            <p className="badge-description">
              Accédez à tous vos outils de gestion — propriétés, réservations et revenus — depuis votre espace dédié.
            </p>

            {/* Feature pills */}
            <div className="badge-highlights">
              <span>📊 Tableau de bord pro</span>
              <span>🏠 Gestion des biens</span>
              <span>📅 Suivi des réservations</span>
            </div>

            {/* CTA */}
            <button className="badge-cta-btn" onClick={handleClose}>
              Accéder à mon espace
              <svg
                className="badge-cta-arrow"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>

          </div>
        </div>
      </div>

    </div>
  );
};

export default WelcomeBadgeOverlay;