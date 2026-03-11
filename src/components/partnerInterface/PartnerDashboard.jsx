import React from "react";
import "../../css/ClientInterface/Variables.css";

function PartnerDashboard() {
  return (
    <div>
      {/* Welcome banner */}
      <div
        style={{
          background: "var(--c-grad)",
          backgroundSize: "200% 200%",
          animation: "tl-grad-move 8s ease infinite",
          borderRadius: "var(--r-2xl)",
          padding: "2.25rem 2.75rem",
          marginBottom: "2rem",
          boxShadow: "var(--sh-xl), var(--sh-glow)",
          color: "#fff",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "relative", zIndex: 1 }}>
          <p style={{ opacity: .78, fontSize: ".9rem", fontWeight: 600, marginBottom: 6 }}>
            🏠 Espace Partenaire
          </p>
          <h1 style={{ fontSize: "2rem", fontWeight: 900, letterSpacing: "-.7px", marginBottom: ".4rem" }}>
            Tableau de bord
          </h1>
          <p style={{ opacity: .8, fontSize: ".9rem", lineHeight: 1.55 }}>
            Bienvenue sur votre espace partenaire TuniLoc. Gérez vos propriétés, suivez vos réservations et analysez vos performances.
          </p>
        </div>
      </div>

      {/* Under construction card */}
      <div
        style={{
          background: "var(--c-surface)",
          borderRadius: "var(--r-lg)",
          padding: "3rem 2rem",
          border: "1px solid var(--c-border)",
          boxShadow: "var(--sh-sm)",
          textAlign: "center",
          maxWidth: 500,
          margin: "0 auto",
        }}
      >
        <span style={{ fontSize: "3rem", display: "block", marginBottom: "1rem", animation: "tl-float 3s ease-in-out infinite" }}>
          🚧
        </span>
        <h3 style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--c-text)", marginBottom: ".5rem" }}>
          Page en cours de développement
        </h3>
        <p style={{ color: "var(--c-sub)", fontSize: ".875rem", lineHeight: 1.65 }}>
          Le tableau de bord partenaire complet sera disponible prochainement avec toutes les statistiques et outils de gestion.
        </p>
      </div>
    </div>
  );
}

export default PartnerDashboard;