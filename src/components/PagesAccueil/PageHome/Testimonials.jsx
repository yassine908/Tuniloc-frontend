import React, { useRef } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useLanguage } from "../../common/Language/LanguageContext";
import { Autoplay, EffectFade, Keyboard, A11y, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";

const TESTIMONIALS = [
  {
    id: "amira-gharbi",
    name: "Amira Gharbi",
    details: "Villa à Hammamet",
    initials: "AG",
    quote: "Réserver ma villa pour l'été a pris moins de dix minutes. Tout était exactement comme sur les photos, et le propriétaire nous attendait avec les clés.",
  },
  {
    id: "mohamed-triki",
    name: "Mohamed Triki",
    details: "Appartement à Sousse",
    initials: "MT",
    quote: "J'utilise TuniLoc depuis un an pour louer mon appartement aux touristes. Le tableau de bord partenaire me fait gagner un temps fou sur la gestion des réservations.",
  },
  {
    id: "olfa-mabrouk",
    name: "Olfa Mabrouk",
    details: "Maison de campagne à Tabarka",
    initials: "OM",
    quote: "Ce que j'ai préféré, c'est la tranquillité d'esprit : paiement sécurisé, annonce vérifiée, support disponible le jour de mon arrivée quand j'ai eu une question.",
  },
  {
    id: "youssef-ben-ali",
    name: "Youssef Ben Ali",
    details: "Villa à Djerba",
    initials: "YB",
    quote: "Nous cherchions un logement pour toute la famille pendant l'Aïd. TuniLoc nous a permis de comparer facilement plusieurs villas avec piscine dans le budget.",
  },
  {
    id: "sidi-bou-residences",
    name: "Sidi Bou Résidences",
    details: "Partenaire agence",
    initials: "SB",
    quote: "En tant qu'agence, la mise en avant multi-annonces et le suivi des demandes de réservation nous ont fait gagner en visibilité sans changer nos outils internes.",
  },
];

function Testimonials() {
  const { t } = useLanguage();
  const swiperRef = useRef(null);

  const pauseAutoplay = () => swiperRef.current?.autoplay?.stop();
  const resumeAutoplay = (event) => {
    if (event?.relatedTarget && event.currentTarget.contains(event.relatedTarget)) return;
    if (event?.currentTarget?.contains(document.activeElement)) return;
    swiperRef.current?.autoplay?.start();
  };

  return (
    <section className="section-4 tuniloc-testimonials py-5">
      <div className="container">
        <div className="tuniloc-testimonials__header text-center">
          <h2 className="section-title">
            {t("Ils ont trouvé leur chez-soi avec TuniLoc", "They found their home with TuniLoc", "لقد وجدوا منزلهم مع تونيلوك")}
          </h2>
          <p className="section-description">
            {t("Des expériences vécues, partout en Tunisie", "Real experiences from across Tunisia", "تجارب حقيقية من جميع أنحاء تونس")}
          </p>
        </div>

        <div
          className="tuniloc-testimonials__carousel"
          role="region"
          aria-roledescription="carrousel"
          aria-label="Témoignages clients"
          onMouseEnter={pauseAutoplay}
          onMouseLeave={resumeAutoplay}
          onFocusCapture={pauseAutoplay}
          onBlurCapture={resumeAutoplay}
        >
          <button className="tuniloc-testimonials__nav tuniloc-testimonials__nav--prev" type="button" aria-label="Témoignage précédent" onClick={() => swiperRef.current?.slidePrev()}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <Swiper
            className="tuniloc-testimonials__swiper"
            modules={[Autoplay, EffectFade, Keyboard, A11y, Pagination]}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            autoplay={{ delay: 6000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            keyboard={{ enabled: true }}
            a11y={{ enabled: true }}
            pagination={{ clickable: true, el: ".tuniloc-testimonials__pagination" }}
            slidesPerView={1}
            onSwiper={(swiper) => { swiperRef.current = swiper; }}
            aria-label="Témoignages clients"
          >
            {TESTIMONIALS.map((testimonial) => (
              <SwiperSlide key={testimonial.id}>
                <div className="tuniloc-testimonial-slide" aria-live="polite">
                  <span className="tuniloc-testimonial-slide__quote-mark" aria-hidden="true">“</span>
                  <blockquote className="tuniloc-testimonial-slide__quote">{testimonial.quote}</blockquote>
                  <div className="tuniloc-testimonial-slide__rating" aria-label="5 étoiles sur 5">
                    {Array.from({ length: 5 }, (_, index) => <Star key={index} aria-hidden="true" />)}
                  </div>
                  <div className="tuniloc-testimonial-slide__author">
                    <div className="tuniloc-testimonial-slide__avatar" aria-hidden="true">{testimonial.initials}</div>
                    <div>
                      <p className="tuniloc-testimonial-slide__name">{testimonial.name}</p>
                      <p className="tuniloc-testimonial-slide__details">{testimonial.details}</p>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
          <button className="tuniloc-testimonials__nav tuniloc-testimonials__nav--next" type="button" aria-label="Témoignage suivant" onClick={() => swiperRef.current?.slideNext()}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
        <div className="tuniloc-testimonials__pagination" aria-label="Position du témoignage" />
      </div>
    </section>
  );
}
export default Testimonials;
