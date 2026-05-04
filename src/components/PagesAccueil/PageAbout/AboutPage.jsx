import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import im1 from "../../../assets/im1.jpg";
import im2 from "../../../assets/im2.jpg";
import im3 from "../../../assets/im3.jpg";
import about_us from "../../../assets/about_us.png";
import "./about-page.css";
import { useLanguage } from "../../common/Language/LanguageContext";

/* ─── Animated counter hook ─── */
function useCountUp(target, duration = 2000, startOnView = true) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (!startOnView) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration, startOnView]);

  return [count, ref];
}

/* ─── Scroll-reveal wrapper ─── */
function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("abt-visible");
          observer.unobserve(el);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`abt-reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function normalizeSectionText(value) {
  return value
    .normalize("NFC")
    .replace(/\s+,/g, ",")
    .replace(/\s+/g, " ")
    .trim();
}

/* ═══════════════════════════════════════════
   ABOUT PAGE — FULL COMPONENT
   ═══════════════════════════════════════════ */
export default function AboutPage() {
  const { t } = useLanguage();

  /* ── Data ───────────────────────────────── */
  const values = [
    {
      icon: "bi-shield-check",
      label: t("Confiance", "Trust", "الثقة"),
      desc: t("Annonces verifiees et transactions securisees", "Verified listings and secure transactions", "إعلانات موثقة ومعاملات آمنة"),
    },
    {
      icon: "bi-lightning-charge",
      label: t("Simplicite", "Simplicity", "البساطة"),
      desc: t("Processus fluide de la recherche a l'installation", "Streamlined process from search to move-in", "عملية سلسة من البحث إلى السكن"),
    },
    {
      icon: "bi-clock-history",
      label: t("Rapidite", "Speed", "السرعة"),
      desc: t("Trouvez votre logement ideal en un temps record", "Find your ideal home in record time", "اعثر على منزلك المثالي بسرعة"),
    },
  ];

  const steps = [
    {
      num: "01",
      title: t("Rechercher", "Search", "ابحث"),
      desc: t("Parcourez des centaines d'annonces verifiees selon la localisation, le prix et les equipements.", "Browse hundreds of verified listings filtered by location, price and amenities.", "تصفح مئات الإعلانات الموثقة حسب الموقع والسعر والمزايا."),
      icon: "bi-search"
    },
    {
      num: "02",
      title: t("Reserver", "Book", "احجز"),
      desc: t("Planifiez une visite ou reservez directement en ligne avec confirmation immediate.", "Schedule a visit or reserve directly online with instant confirmation.", "حدد زيارة أو احجز مباشرة عبر الإنترنت مع تأكيد فوري."),
      icon: "bi-calendar-check"
    },
    {
      num: "03",
      title: t("Confirmer", "Confirm", "أكد"),
      desc: t("Signez votre contrat numeriquement avec une transparence complete.", "Sign your lease digitally with complete transparency on every term.", "وقّع عقد الإيجار رقميا مع شفافية كاملة في جميع البنود."),
      icon: "bi-patch-check"
    },
    {
      num: "04",
      title: t("Profiter", "Enjoy", "استمتع"),
      desc: t("Installez-vous sereinement avec notre support continu pour locataires et proprietaires.", "Move in worry-free with our ongoing tenant and owner support.", "انتقل للسكن بثقة مع دعم مستمر للمستأجرين والمالكين."),
      icon: "bi-house-heart"
    },
  ];

  const advantages = [
    { icon: "bi-headset", title: t("Support 24/7", "24/7 Support", "دعم 24/7"), desc: t("Notre equipe est disponible a chaque etape.", "Our team is always available to assist you at every stage.", "فريقنا متاح دائما لمساعدتك في كل خطوة.") },
    { icon: "bi-shield-lock", title: t("Plateforme securisee", "Secure Platform", "منصة آمنة"), desc: t("Un chiffrement avance et des comptes verifies protegent vos donnees.", "Advanced encryption and verified accounts protect your data.", "تشفير متقدم وحسابات موثقة تحمي بياناتك.") },
    { icon: "bi-eye", title: t("Transparence totale", "Full Transparency", "شفافية كاملة"), desc: t("Aucun frais cache - tous les couts sont annonces clairement.", "No hidden fees — every cost is clearly disclosed upfront.", "لا توجد رسوم مخفية — كل التكاليف واضحة من البداية.") },
    { icon: "bi-clock", title: t("Toujours disponible", "Always Available", "متاح دائما"), desc: t("La plateforme est accessible a tout moment sur tous les appareils.", "Our platform is accessible anytime, from any device.", "منصتنا متاحة في أي وقت ومن أي جهاز.") },
    { icon: "bi-hand-thumbs-up", title: t("Facile a utiliser", "Easy to Use", "سهل الاستخدام"), desc: t("Une interface intuitive pour une experience sans friction.", "An intuitive interface designed for a frictionless experience.", "واجهة بديهية لتجربة سهلة وسلسة.") },
    { icon: "bi-geo-alt", title: t("Couverture nationale", "Nationwide Coverage", "تغطية وطنية"), desc: t("Des biens dans toutes les grandes villes et regions de Tunisie.", "Properties across all major cities and regions of Tunisia.", "عقارات في جميع المدن والمناطق الرئيسية في تونس.") },
  ];

  const problems = [
    {
      problem: t("Annonces peu fiables avec fausses photos et informations obsoletes", "Unreliable listings with fake photos and outdated information", "إعلانات غير موثوقة بصور مزيفة ومعلومات قديمة"),
      solution: t("Chaque annonce sur TuniLoc est verifiee par notre equipe avant publication.", "Every listing on TuniLoc is verified by our team before publication.", "كل إعلان على تونيلوك يتم التحقق منه قبل النشر."),
      icon: "bi-image",
    },
    {
      problem: t("Manque de confiance entre locataires et proprietaires", "Lack of trust between tenants and property owners", "نقص الثقة بين المستأجرين والمالكين"),
      solution: t("Profils verifies, avis transparents et paiements securises.", "Verified profiles, transparent reviews, and secure payment processing.", "ملفات موثقة وتقييمات شفافة ومدفوعات آمنة."),
      icon: "bi-people",
    },
    {
      problem: t("Processus locatifs complexes et opaques avec frais caches", "Complicated and opaque rental processes with hidden fees", "عمليات إيجار معقدة وغير واضحة مع رسوم مخفية"),
      solution: t("Tarification claire, contrats numeriques et parcours guide etape par etape.", "Clear pricing, digital contracts, and a step-by-step guided process.", "تسعير واضح وعقود رقمية ومسار موجه خطوة بخطوة."),
      icon: "bi-receipt",
    },
    {
      problem: t("Temps de reponse lents et communication inefficace", "Slow response times and poor communication channels", "بطء في الاستجابة وضعف قنوات التواصل"),
      solution: t("Messagerie en temps reel, notifications instantanees et support dedie.", "Real-time messaging, instant notifications, and dedicated support.", "مراسلة فورية وإشعارات لحظية ودعم مخصص."),
      icon: "bi-chat-dots",
    },
  ];

  const stats = [
    { value: 500, suffix: "+", label: t("Annonces verifiees", "Verified Listings", "إعلانات موثقة") },
    { value: 2000, suffix: "+", label: t("Clients satisfaits", "Happy Clients", "عملاء سعداء") },
    { value: 98, suffix: "%", label: t("Taux de reponse", "Response Rate", "معدل الاستجابة") },
    { value: 24, suffix: "h", label: t("Temps moyen de reponse", "Avg. Response Time", "متوسط زمن الاستجابة") },
  ];

  const reviews = [
    {
      name: "Sarah Martinez",
      role: t("Etudiante", "Student", "طالبة"),
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      rating: 5,
      text: t("Trouver un appartement a Tunis etait difficile jusqu'a ce que je decouvre TuniLoc. J'ai trouve mon appartement ideal en deux semaines !", "Finding an apartment in Tunis was challenging until I discovered TuniLoc. I found my dream apartment in just two weeks!", "كان العثور على شقة في تونس صعبا حتى اكتشفت تونيلوك. وجدت شقتي المثالية خلال أسبوعين فقط!"),
    },
    {
      name: "Ahmed Ben Ali",
      role: t("Ingenieur", "Engineer", "مهندس"),
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      rating: 5,
      text: t("Le service client de TuniLoc est exceptionnel. Ils m'ont accompagne pendant tout le processus de location. Tres professionnels !", "TuniLoc's customer service is exceptional. They helped me throughout the entire rental process. Highly professional!", "خدمة عملاء تونيلوك ممتازة. ساعدوني طوال عملية الإيجار. احترافية عالية!"),
    },
    {
      name: "Leila Trabelsi",
      role: t("Proprietaire", "Property Owner", "مالك عقار"),
      avatar: "https://randomuser.me/api/portraits/women/65.jpg",
      rating: 5,
      text: t("En tant que proprietaire, TuniLoc a rendu la location de mon appartement simple et sans stress. J'ai rapidement trouve des locataires de qualite.", "As a property owner, TuniLoc made renting out my apartment stress-free. Connected me with quality tenants quickly.", "بصفتي مالك عقار، جعل تونيلوك تأجير شقتي سهلا وبدون ضغط، وربطني بسرعة بمستأجرين موثوقين."),
    },
    {
      name: "Karim Bouazizi",
      role: t("Chef d'entreprise", "Business Owner", "صاحب عمل"),
      avatar: "https://randomuser.me/api/portraits/men/75.jpg",
      rating: 4,
      text: t("La transparence et la simplicite de TuniLoc sont incomparables. Je le recommande a toute personne cherchant une location en Tunisie.", "The transparency and simplicity of TuniLoc is unmatched. I recommend it to anyone looking for a rental in Tunisia.", "شفافية وبساطة تونيلوك لا مثيل لهما. أوصي به لكل من يبحث عن سكن للإيجار في تونس."),
    },
    {
      name: "Nadia Mahjoub",
      role: t("Freelance", "Freelancer", "مستقلة"),
      avatar: "https://randomuser.me/api/portraits/women/68.jpg",
      rating: 5,
      text: t("J'ai demenage dans une nouvelle ville pour le travail, et TuniLoc a rendu la transition fluide. J'ai trouve un excellent logement dans mon budget en quelques jours.", "Moved to a new city for work and TuniLoc made the transition seamless. Found a great place within my budget in days.", "انتقلت لمدينة جديدة للعمل، وسهّل تونيلوك الانتقال بشكل ممتاز. وجدت مكانا رائعا ضمن ميزانيتي خلال أيام."),
    },
    {
      name: "Youssef Hamdi",
      role: t("Enseignant", "Teacher", "مدرس"),
      avatar: "https://randomuser.me/api/portraits/men/52.jpg",
      rating: 5,
      text: t("Fiable, rapide et digne de confiance. TuniLoc a restaure ma confiance dans les plateformes de location en ligne. Cinq etoiles !", "Reliable, fast, and trustworthy. TuniLoc restored my faith in online rental platforms. Five stars from me!", "موثوق وسريع وجدير بالثقة. أعاد تونيلوك ثقتي بمنصات الإيجار عبر الإنترنت. خمس نجوم!"),
    },
  ];

  const teamMembers = [
    {
      id: 1,
      name: "Yassine Charcheri",
      role: t("Directeur general", "Chief Executive Officer", "المدير التنفيذي"),
      specialty: t("Strategie & vision", "Strategy & Vision", "الاستراتيجية والرؤية"),
      image: im1,
      description: t("Pilote la mission de TuniLoc pour transformer le marche locatif tunisien grace a la technologie et a la confiance.", "Leading TuniLoc's mission to transform the Tunisian rental market through technology and trust.", "يقود مهمة تونيلوك لتحويل سوق الإيجار في تونس عبر التكنولوجيا والثقة."),
      github: "#",
      linkedin: "#",
      twitter: "#",
    },
    {
      id: 2,
      name: "Yassine Charcheri",
      role: t("Gestionnaire de biens", "Property Manager", "مدير العقارات"),
      specialty: t("Operations & annonces", "Operations & Listings", "العمليات والإعلانات"),
      image: im2,
      description: t("S'assure que chaque bien respecte nos standards de qualite avec une gestion fluide.", "Ensuring every listed property meets our quality standards with a seamless management experience.", "يضمن أن كل عقار يطابق معايير الجودة لدينا مع تجربة إدارة سلسة."),
      github: "#",
      linkedin: "#",
      twitter: "#",
    },
    {
      id: 3,
      name: "Yassine Charcheri",
      role: t("Responsable developpement", "Development Manager", "مدير التطوير"),
      specialty: t("Ingenierie & produit", "Engineering & Product", "الهندسة والمنتج"),
      image: im3,
      description: t("Construit la technologie qui alimente la plateforme TuniLoc avec performance et evolutivite.", "Building the technology that powers TuniLoc's platform with scalability and performance in mind.", "يبني التكنولوجيا التي تشغّل منصة تونيلوك مع التركيز على الأداء وقابلية التوسع."),
      github: "#",
      linkedin: "#",
      twitter: "#",
    },
  ];

  /* ─── Stars helper ─── */
  const renderStars = (count) =>
    Array.from({ length: 5 }, (_, i) => (
      <i
        key={i}
        className={`bi ${i < count ? "bi-star-fill" : "bi-star"} abt-star`}
      />
    ));

  /* ═══════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════ */
  return (
    <div className="abt-page">
      {/* ── 1. HERO — Who We Are ── */}
      <section className="abt-hero">
        <div className="abt-hero__bg" />
        <div className="container">
          <div className="abt-hero__grid">
            <Reveal className="abt-hero__text">
              <span className="abt-tag">{t("Qui sommes-nous", "Who We Are", "من نحن")}</span>
              <h1 className="abt-hero__title">
                {t("Rendre la location en Tunisie", "Making Renting in Tunisia", "نجعل الإيجار في تونس")}{" "}
                <span className="abt-gradient-text">{t("simple, fiable et rapide", "Simple, Trusted & Fast", "بسيطا وموثوقا وسريعا")}</span>
              </h1>
              <p className="abt-hero__sub">
                {t(
                  "TuniLoc a ete creee par des professionnels passionnes de l'immobilier, convaincus que chacun merite un logement de qualite. Nous connectons les personnes a leur foyer ideal partout en Tunisie via une plateforme fiable et orientee digital.",
                  "TuniLoc was founded by passionate real estate professionals who believe everyone deserves access to quality housing. We connect people with their perfect homes across Tunisia through a trusted, digital-first platform.",
                  "تم تأسيس تونيلوك على يد محترفين شغوفين بالعقارات يؤمنون بأن الجميع يستحق سكنا بجودة عالية. نربط الناس بمنازلهم المثالية عبر تونس من خلال منصة رقمية موثوقة."
                )}
              </p>
              <div className="abt-hero__ctas">
                <Link to="/homes" className="abt-btn abt-btn--primary">
                  <i className="bi bi-search" /> {t("تصفح الإعلانات", "Browse Listings", "تصفح الإعلانات")}
                </Link>
                <Link to="/contactPage" className="abt-btn abt-btn--outline">
                  <i className="bi bi-envelope" /> {t("Contactez-nous", "Contact Us", "اتصل بنا")}
                </Link>
              </div>
              <div className="abt-hero__values">
                {values.map((v, i) => (
                  <Reveal key={i} className="abt-value-chip" delay={i * 100}>
                    <i className={`bi ${v.icon}`} />
                    <div>
                      <strong>{v.label}</strong>
                      <span>{v.desc}</span>
                    </div>
                  </Reveal>
                ))}
              </div>
            </Reveal>
            <Reveal className="abt-hero__visual" delay={200}>
              <img src={about_us} alt="TuniLoc Team" className="abt-hero__img" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── 2. PROCESS — How We Work ── */}
      <section className="abt-process">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag">{t("Notre methode", "How We Work", "كيف نعمل")}</span>
            <h2 className="abt-section-title">
              {t("De la recherche a l", "From Search to ", "من البحث إلى ")}<span className="abt-gradient-text">{t("installation", "Move-In", "الانتقال")}</span>,
              {t("nous vous accompagnons a chaque etape", "We've Got You Covered", "نحن معك في كل خطوة")}
            </h2>
            <p className="abt-section-sub">
              {t("Notre processus en quatre etapes rend la recherche et la location simples et transparentes.", "Our streamlined four-step process makes finding and renting a home effortless and transparent.", "عمليتنا المبسطة من أربع خطوات تجعل البحث عن السكن واستئجاره سهلا وشفافا.")}
            </p>
          </Reveal>
          <div className="abt-process__grid">
            {steps.map((step, i) => (
              <Reveal key={i} className="abt-step" delay={i * 120}>
                <div className="abt-step__num">{step.num}</div>
                <div className="abt-step__icon">
                  <i className={`bi ${step.icon}`} />
                </div>
                <h3 className="abt-step__title">{step.title}</h3>
                <p className="abt-step__desc">{step.desc}</p>
                {i < steps.length - 1 && <div className="abt-step__connector" />}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. WHY — Why Choose TuniLoc ── */}
      <section className="abt-why">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag">{t("Pourquoi TuniLoc", "Why Choose TuniLoc", "لماذا تونيلوك")}</span>
            <h2 className="abt-section-title">
              {t("Tout ce qu'il vous faut,", "Everything You Need,", "كل ما تحتاجه،")}{" "}
              <span className="abt-gradient-text">{t("au meme endroit", "All in One Place", "في مكان واحد")}</span>
            </h2>
            <p className="abt-section-sub">
              {t("Nous combinons technologie, accompagnement humain et transparence pour offrir la meilleure experience locative en Tunisie.", "We combine technology, human support and transparency to deliver the best rental experience in Tunisia.", "نجمع بين التكنولوجيا والدعم البشري والشفافية لتقديم أفضل تجربة إيجار في تونس.")}
            </p>
          </Reveal>
          <div className="abt-why__grid">
            {advantages.map((adv, i) => (
              <Reveal key={i} className="abt-advantage" delay={i * 80}>
                <div className="abt-advantage__icon">
                  <i className={`bi ${adv.icon}`} />
                </div>
                <h3 className="abt-advantage__title">{adv.title}</h3>
                <p className="abt-advantage__desc">{adv.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. PROBLEMS — Problems We Solve ── */}
      <section className="abt-problems">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag abt-tag--light">{t("Problemes resolus", "Problems We Solve", "المشكلات التي نحلها")}</span>
            <h2 className="abt-section-title abt-section-title--light">
              {normalizeSectionText(t("De vrais problemes,", "Real Issues,", "مشاكل حقيقية،"))}{" "}
              <span className="abt-gradient-text">{normalizeSectionText(t("de vraies solutions", "Real Solutions", "حلول حقيقية"))}</span>
            </h2>
            <p className="abt-section-sub abt-section-sub--light">
              {t("Le marche locatif tunisien a ses defis. TuniLoc a ete creee pour y repondre.", "The Tunisian rental market has challenges. We built TuniLoc to solve them.", "سوق الإيجار التونسي يواجه تحديات. وقد أنشأنا تونيلوك لحلها.")}
            </p>
          </Reveal>
          <div className="abt-problems__grid">
            {problems.map((p, i) => (
              <Reveal key={i} className="abt-problem-card" delay={i * 100}>
                <div className="abt-problem-card__icon">
                  <i className={`bi ${p.icon}`} />
                </div>
                <div className="abt-problem-card__content">
                  <div className="abt-problem-card__problem">
                    <span className="abt-problem-label">{t("Probleme", "Problem", "المشكلة")}</span>
                    <p>{p.problem}</p>
                  </div>
                  <div className="abt-problem-card__arrow">
                    <i className="bi bi-arrow-right" />
                  </div>
                  <div className="abt-problem-card__solution">
                    <span className="abt-solution-label">{t("Solution", "Solution", "الحل")}</span>
                    <p>{p.solution}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. STATS — Our Statistics ── */}
      <section className="abt-stats">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag">{t("Nos chiffres", "Our Numbers", "أرقامنا")}</span>
            <h2 className="abt-section-title">
              {t("Approuve par des", "Trusted by ", "موثوق من قبل ")}<span className="abt-gradient-text">{t("milliers", "Thousands", "الآلاف")}</span>
            </h2>
          </Reveal>
          <div className="abt-stats__grid">
            {stats.map((s, i) => (
              <StatCard key={i} stat={s} delay={i * 100} />
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. REVIEWS ── */}
      <section className="abt-reviews">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag">{t("Temoignages", "Testimonials", "آراء العملاء")}</span>
            <h2 className="abt-section-title">
              {t("Ce que les gens", "What People ", "ماذا ")}<span className="abt-gradient-text">{t("disent de nous", "Say About Us", "يقول الناس عنا")}</span>
            </h2>
            <p className="abt-section-sub">
              {t("Decouvrez les avis de vrais clients et partenaires qui font confiance a TuniLoc chaque jour.", "Hear from real clients and partners who trust TuniLoc every day.", "استمع إلى آراء عملاء وشركاء حقيقيين يثقون بتونيلوك يوميا.")}
            </p>
          </Reveal>
          <div className="abt-reviews__grid">
            {reviews.map((r, i) => (
              <Reveal key={i} className="abt-review-card" delay={i * 80}>
                <div className="abt-review-card__stars">{renderStars(r.rating)}</div>
                <p className="abt-review-card__text">"{r.text}"</p>
                <div className="abt-review-card__author">
                  <img src={r.avatar} alt={r.name} className="abt-review-card__avatar" />
                  <div>
                    <strong className="abt-review-card__name">{r.name}</strong>
                    <span className="abt-review-card__role">{r.role}</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. TEAM ── */}
      <section className="abt-team">
        <div className="container">
          <Reveal className="abt-section-header">
            <span className="abt-tag">{t("Notre equipe", "Our Team", "فريقنا")}</span>
            <h2 className="abt-section-title">
              {t("Les personnes derriere", "The People Behind", "الفريق وراء")}{" "}
              <span className="abt-gradient-text">TuniLoc</span>
            </h2>
            <p className="abt-section-sub">
              {t("Une equipe engagee pour transformer l'experience locative en Tunisie.", "A dedicated team committed to transforming the rental experience in Tunisia.", "فريق ملتزم بتحويل تجربة الإيجار في تونس.")}
            </p>
          </Reveal>
          <div className="abt-team__grid">
            {teamMembers.map((m, i) => (
              <Reveal key={m.id} className="abt-team-card" delay={i * 120}>
                <div className="abt-team-card__img-wrap">
                  <img src={m.image} alt={m.name} className="abt-team-card__img" />
                  <span className="abt-team-card__specialty">{m.specialty}</span>
                </div>
                <div className="abt-team-card__body">
                  <h3 className="abt-team-card__name">{m.name}</h3>
                  <p className="abt-team-card__role">{m.role}</p>
                  <p className="abt-team-card__desc">{m.description}</p>
                  <div className="abt-team-card__links">
                    <a href={m.github} aria-label="GitHub">
                      <i className="bi bi-github" />
                    </a>
                    <a href={m.linkedin} aria-label="LinkedIn">
                      <i className="bi bi-linkedin" />
                    </a>
                    <a href={m.twitter} aria-label="Twitter">
                      <i className="bi bi-twitter-x" />
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 8. CTA ── */}
      <section className="abt-cta">
        <div className="container">
          <Reveal className="abt-cta__inner">
            <h2 className="abt-cta__title">
              {t("Pret a trouver votre logement ideal ?", "Ready to Find Your Perfect Home?", "جاهز للعثور على منزلك المثالي؟")}
            </h2>
            <p className="abt-cta__sub">
              {t("Rejoignez des milliers de locataires et proprietaires satisfaits a travers la Tunisie.", "Join thousands of satisfied tenants and property owners across Tunisia.", "انضم إلى آلاف المستأجرين والمالكين الراضين في مختلف أنحاء تونس.")}
            </p>
            <div className="abt-cta__buttons">
              <Link to="/contactPage" className="abt-btn abt-btn--white">
                <i className="bi bi-envelope" /> {t("Contactez-nous", "Contact Us", "اتصل بنا")}
              </Link>
              <Link to="/partnership" className="abt-btn abt-btn--glass">
                <i className="bi bi-handshake" /> {t("Devenir partenaire", "Become a Partner", "كن شريكا")}
              </Link>
              <Link to="/homes" className="abt-btn abt-btn--glass">
                <i className="bi bi-grid" /> {t("Parcourir les annonces", "Browse Listings", "تصفح الإعلانات")}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

/* ─── Stat card sub-component (uses the counter hook) ─── */
function StatCard({ stat, delay }) {
  const [count, ref] = useCountUp(stat.value, 2200);
  return (
    <Reveal className="abt-stat-card" delay={delay}>
      <div ref={ref} className="abt-stat-card__value">
        {count}
        {stat.suffix}
      </div>
      <div className="abt-stat-card__label">{stat.label}</div>
    </Reveal>
  );
}
