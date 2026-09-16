import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../common/Language/LanguageContext";
import familleImg from "../../../assets/famille.png";
import maisonImg from "../../../assets/maison.png";

function Features_Section() {
  const { t, isArabic } = useLanguage();

  const advantages = [
    {
      id: 1,
      label: t(
        "Transactions 100% sécurisées",
        "100% Secure Transactions",
        "معاملات آمنة 100%"
      ),
    },
    {
      id: 2,
      label: t(
        "Large choix de biens",
        "Wide Range of Properties",
        "مجموعة واسعة من العقارات"
      ),
    },
    {
      id: 3,
      label: t(
        "Support 24/7",
        "24/7 Support",
        "دعم على مدار الساعة"
      ),
    },
    {
      id: 4,
      label: t(
        "Couverture toute la Tunisie",
        "Nationwide Coverage",
        "تغطية لكامل تراب تونس"
      ),
    },
  ];

  return (
    <section className="features-section">
      <div className="container">
        <div className="features-grid">
          <div className="features-collage">
            <div className="features-collage-col">
              <div className="features-collage-family">
                <img
                  src={familleImg}
                  alt={t(
                    "Famille heureuse",
                    "Happy family",
                    "عائلة سعيدة"
                  )}
                  className="features-img features-img--family"
                />
                <div className="features-badge">
                  <span className="features-badge-icon">
                    <i className="fas fa-home"></i>
                  </span>
                  <span className="features-badge-label">
                    {t(
                      "Biens disponibles",
                      "Properties Available",
                      "عقارات متوفرة"
                    )}
                  </span>
                  <span className="features-badge-value">2 500+</span>
                </div>
              </div>
            </div>
            <div className="features-collage-col features-collage-col--offset">
              <img
                src={maisonImg}
                alt={t(
                  "Belle maison",
                  "Beautiful home",
                  "منزل جميل"
                )}
                className="features-img features-img--house"
              />
            </div>
          </div>

          <div className="features-content">
            <span className="section-kicker">
              {t("POURQUOI TUNILOC", "WHY TUNILOC", "لماذا تونيلوك")}
            </span>
            <h2>
              {t("Trouvez votre bien idéal", "Find Your Ideal", "اعثر على عقارك المثالي")}
              <br />
              {t("en toute confiance", "Home with Confidence", "بكل ثقة")}
            </h2>
            <p className="features-subtitle">
              {t(
                "Tout ce dont vous avez besoin pour trouver, louer et vous installer dans le bien idéal partout en Tunisie.",
                "Everything you need to find, rent and settle in your ideal property across Tunisia.",
                "كل ما تحتاجه للعثور على العقار المثالي واستئجاره والاستقرار فيه عبر تونس."
              )}
            </p>

            <ul className="features-points">
              {advantages.map((item) => (
                <li key={item.id}>
                  <span className="features-check">
                    <i className="fas fa-check"></i>
                  </span>
                  <span className="features-points-label">{item.label}</span>
                </li>
              ))}
            </ul>

            <Link to="/homes" className="features-cta">
              {t(
                "Découvrir nos biens",
                "Explore Properties",
                "اكتشف عقاراتنا"
              )}
              <i className={`fas fa-arrow-${isArabic ? "left" : "right"}`}></i>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Features_Section;
