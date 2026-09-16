import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "../../common/Language/LanguageContext";
import iconeMaison1 from "../../../assets/icone-maison1.png";
import iconeMaison2 from "../../../assets/icone-maison2.png";
import "./CtaCards.css";

function CtaCards() {
  const { t } = useLanguage();

  const cards = [
    {
      id: "looking-for-home",
      icon: iconeMaison1,
      alt: t(
        "Icône maison — chercher un logement",
        "Home icon — looking for a home",
        "أيقونة منزل — البحث عن سكن",
      ),
      title: t(
        "Vous cherchez un nouveau logement ?",
        "Looking for a new home?",
        "هل تبحث عن سكن جديد؟",
      ),
      text: t(
        "De nouvelles annonces vérifiées chaque jour, plébiscitées par une communauté de milliers d'utilisateurs tunisiens.",
        "New verified listings every day, trusted by a community of thousands of Tunisian users.",
        "إعلانات موثقة جديدة كل يوم، تلقى ثقة مجتمع يضم آلاف المستخدمين في تونس.",
      ),
      cta: t("Commencer", "Get Started", "ابدأ الآن"),
      to: "/homes",
    },
    {
      id: "rent-out-property",
      icon: iconeMaison2,
      alt: t(
        "Icône maison — louer son bien",
        "Home icon — renting out a property",
        "أيقونة منزل — تأجير عقار",
      ),
      title: t(
        "Vous voulez louer votre bien ?",
        "Want to rent out your property?",
        "هل تريد تأجير عقارك؟",
      ),
      text: t(
        "Publiez votre annonce en quelques minutes et touchez des milliers de locataires en recherche d'un logement.",
        "List your property in minutes and reach thousands of tenants looking for a home.",
        "انشر إعلانك في دقائق وتواصل مع آلاف المستأجرين الباحثين عن سكن.",
      ),
      cta: t("Commencer", "Get Started", "ابدأ الآن"),
      to: "/partnership",
    },
  ];

  return (
    <section className="tuniloc-cta py-5" aria-label={t("Nos services", "Our services", "خدماتنا")}>
      <div className="container">
        <div className="tuniloc-cta__grid">
          {cards.map((card, index) => (
            <article
              key={card.id}
              className={`tuniloc-cta-card tuniloc-cta-card--${index === 0 ? "blue" : "beige"}`}
            >
              <div className="tuniloc-cta-card__content">
                <h3 className="tuniloc-cta-card__title">{card.title}</h3>
                <p className="tuniloc-cta-card__text">{card.text}</p>
                <Link to={card.to} className="tuniloc-cta-card__btn">
                  <span>{card.cta}</span>
                  <ArrowRight className="tuniloc-cta-card__arrow" aria-hidden="true" />
                </Link>
              </div>
              <div className="tuniloc-cta-card__icon">
                <img src={card.icon} alt={card.alt} loading="lazy" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CtaCards;