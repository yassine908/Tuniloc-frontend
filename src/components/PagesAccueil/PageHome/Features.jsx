import React from "react";
import { useLanguage } from "../../common/Language/LanguageContext";


function Features_Section() {
  const { t } = useLanguage();

  const features = [
    {
      id: 1,
      icon: "fas fa-search",
      title: t("Recherche facile", "Easy Search", "بحث سهل"),
      description: t("Trouvez rapidement des biens grace a nos filtres avances", "Find properties quickly with our advanced search filters", "اعثر بسرعة على العقارات عبر فلاتر بحث متقدمة"),
    },
    {
      id: 2,
      icon: "fas fa-shield-alt",
      title: t("Transactions securisees", "Secure Transactions", "معاملات آمنة"),
      description: t("Des methodes de paiement fiables et securisees pour chaque transaction", "Safe and secure payment methods for all transactions", "وسائل دفع آمنة وموثوقة لكل المعاملات"),
    },
    {
      id: 3,
      icon: "fas fa-headset",
      title: t("Support 24/7", "24/7 Support", "دعم 24/7"),
      description: t("Notre equipe support est toujours disponible pour vous aider", "Our customer support team is always here to help", "فريق الدعم متاح دائما لمساعدتك"),
    },
    {
      id: 4,
      icon: "fas fa-map-marker-alt",
      title: t("Couverture etendue", "Wide Coverage", "تغطية واسعة"),
      description: t("Des biens disponibles dans toutes les regions de Tunisie", "Properties available across all regions of Tunisia", "عقارات متاحة في جميع مناطق تونس"),
    },
  ];

  return (
    <section className="features-section">
      <div className="container">
        <div className="features-header">
          <span className="section-kicker">{t("POURQUOI TUNILOC", "WHY TUNILOC", "لماذا تونيلوك")}</span>
          <h2>{t("Pourquoi choisir TuniLoc ?", "Why Choose TuniLoc?", "لماذا تختار تونيلوك؟")}</h2>
          <p className="section-subtitle">
            {t(
              "Tout ce dont vous avez besoin pour trouver, louer et vous installer dans le bien ideal partout en Tunisie.",
              "Everything you need to find, rent and settle in your ideal property across Tunisia.",
              "كل ما تحتاجه للعثور على العقار المثالي واستئجاره والاستقرار فيه عبر تونس."
            )}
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
