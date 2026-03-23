import React, { useContext, useState } from "react";
import "../../../css/ClientInterface/variables.css";
import WelcomeBadgeOverlay from "./WelcomeBadgeOverlay";
import { useFirstPartnerVisit } from "./usePartnerVisit";
import { Authcontext } from "../../authentication/Auth";
import { useLanguage } from "../../common/LanguageContext";

function PartnerDashboard() {
  const { user } = useContext(Authcontext);
  const { t } = useLanguage();
  const [showWelcomeBadge, setShowWelcomeBadge] = useState(true);
  const { isFirstVisit, isLoading, markAsVisited } = useFirstPartnerVisit(user);

  const handleCloseBadge = () => {
    markAsVisited();
    setShowWelcomeBadge(false);
  };

  const shouldShowBadge = showWelcomeBadge && isFirstVisit && !isLoading;

  return (
    <div>
      {shouldShowBadge && (
        <WelcomeBadgeOverlay 
          onClose={handleCloseBadge} 
          partnerName={user?.name || user?.firstname || t("Partenaire", "Partner", "شريك")}
        />
      )}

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
            🏠 {t("Espace Partenaire", "Partner Space", "مساحة الشريك")}
          </p>
          <h1 style={{ fontSize: "2rem", fontWeight: 900, letterSpacing: "-.7px", marginBottom: ".4rem" }}>
            {t("Tableau de bord", "Dashboard", "لوحة التحكم")}
          </h1>
          <p style={{ opacity: .8, fontSize: ".9rem", lineHeight: 1.55 }}>
            {t(
              "Bienvenue sur votre espace partenaire TuniLoc. Gere vos proprietes, suivez vos reservations et analysez vos performances.",
              "Welcome to your TuniLoc partner space. Manage your properties, track your bookings, and analyze your performance.",
              "مرحبا بك في مساحة الشريك على تونيلوك. قم بادارة عقاراتك، وتتبع حجوزاتك، وحلل اداءك."
            )}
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
          {t("Page en cours de developpement", "Page under development", "الصفحة قيد التطوير")}
        </h3>
        <p style={{ color: "var(--c-sub)", fontSize: ".875rem", lineHeight: 1.65 }}>
          {t(
            "Le tableau de bord partenaire complet sera disponible prochainement avec toutes les statistiques et outils de gestion.",
            "The complete partner dashboard will be available soon with all analytics and management tools.",
            "ستتوفر لوحة الشريك الكاملة قريبا مع كل الاحصاءات وادوات الادارة."
          )}
        </p>
      </div>
    </div>
  );
}

export default PartnerDashboard;