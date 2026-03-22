import React, {
    Children,
    cloneElement,
    createRef,
    forwardRef,
    isValidElement,
    useEffect,
    useRef,
    useState
} from 'react';
import gsap from 'gsap';
import '../../css/Partnership.css';
import Footer from '../common/footer';
import SponsorsBar from '../common/SponsorsBar';
import Header from '../common/Header';
import { apiUrl } from '../common/http';
import { useLanguage } from '../common/LanguageContext';
import { resolveAvatarUrl } from '../common/profileUtils';
import dashPartner1 from '../../assets/dashPartner1.png';
import dashPartner2 from '../../assets/dashPartner2.png';
import dashPartner3 from '../../assets/dashParnter3.png';
import dashPartner4 from '../../assets/dashPartner4.png';

const Card = forwardRef(({ customClass, ...rest }, ref) => (
    <div
        ref={ref}
        {...rest}
        className={`partnership-card ${customClass ?? ''} ${rest.className ?? ''}`.trim()}
    />
));
Card.displayName = 'Card';

const makeSlot = (i, distX, distY, total) => ({
    x: i * distX,
    y: -i * distY,
    z: -i * distX * 1.5,
    zIndex: total - i
});

const placeNow = (el, slot, skew) =>
    gsap.set(el, {
        x: slot.x,
        y: slot.y,
        z: slot.z,
        xPercent: -50,
        yPercent: -50,
        skewY: skew,
        transformOrigin: 'center center',
        zIndex: slot.zIndex,
        force3D: true
    });

const CardSwap = ({
    width = 340,
    height = 220,
    cardDistance = 34,
    verticalDistance = 26,
    delay = 2200,
    pauseOnHover = true,
    skewAmount = 4,
    children
}) => {
    const childArr = Children.toArray(children);
    const childCount = childArr.length;
    const refsArray = useRef([]);
    const order = useRef([]);
    const tlRef = useRef(null);
    const intervalRef = useRef();
    const containerRef = useRef(null);

    // Keep refs array in sync with child count but don't recreate on every render
    if (refsArray.current.length !== childCount) {
        refsArray.current = Array.from({ length: childCount }, (_, i) =>
            refsArray.current[i] || createRef()
        );
        order.current = Array.from({ length: childCount }, (_, i) => i);
    }

    useEffect(() => {
        const refs = refsArray.current;
        const total = refs.length;
        if (total < 2) return;

        // Place all cards in initial positions
        refs.forEach((r, i) => {
            if (r.current) {
                placeNow(r.current, makeSlot(i, cardDistance, verticalDistance, total), skewAmount);
            }
        });

        const swap = () => {
            if (order.current.length < 2) return;
            if (tlRef.current && tlRef.current.isActive()) return;

            const [front, ...rest] = order.current;
            const elFront = refs[front]?.current;
            if (!elFront) return;

            const tl = gsap.timeline({
                onComplete: () => {
                    order.current = [...rest, front];
                }
            });
            tlRef.current = tl;

            // Drop the front card down
            tl.to(elFront, {
                y: '+=340',
                duration: 0.52,
                ease: 'power1.inOut'
            });

            // Promote remaining cards
            tl.addLabel('promote', '-=0.34');
            rest.forEach((idx, i) => {
                const el = refs[idx]?.current;
                if (!el) return;
                const slot = makeSlot(i, cardDistance, verticalDistance, total);
                tl.set(el, { zIndex: slot.zIndex }, 'promote');
                tl.to(el, {
                    x: slot.x,
                    y: slot.y,
                    z: slot.z,
                    duration: 0.52,
                    ease: 'power1.inOut'
                }, `promote+=${i * 0.08}`);
            });

            // Send front card to back
            const backSlot = makeSlot(total - 1, cardDistance, verticalDistance, total);
            tl.addLabel('return', `promote+=0.15`);
            tl.call(() => {
                gsap.set(elFront, { zIndex: backSlot.zIndex });
            }, undefined, 'return');
            tl.to(elFront, {
                x: backSlot.x,
                y: backSlot.y,
                z: backSlot.z,
                duration: 0.52,
                ease: 'power1.inOut'
            }, 'return');
        };

        intervalRef.current = window.setInterval(swap, delay);

        const node = containerRef.current;
        let onEnter, onLeave;
        if (pauseOnHover && node) {
            onEnter = () => {
                tlRef.current?.pause();
                clearInterval(intervalRef.current);
            };
            onLeave = () => {
                tlRef.current?.play();
                intervalRef.current = window.setInterval(swap, delay);
            };
            node.addEventListener('mouseenter', onEnter);
            node.addEventListener('mouseleave', onLeave);
        }

        return () => {
            clearInterval(intervalRef.current);
            if (tlRef.current) tlRef.current.kill();
            refs.forEach((r) => {
                if (r.current) gsap.killTweensOf(r.current);
            });
            if (pauseOnHover && node && onEnter) {
                node.removeEventListener('mouseenter', onEnter);
                node.removeEventListener('mouseleave', onLeave);
            }
        };
    }, [childCount, cardDistance, verticalDistance, delay, pauseOnHover, skewAmount]);

    const rendered = childArr.map((child, i) =>
        isValidElement(child)
            ? cloneElement(child, {
                key: i,
                ref: refsArray.current[i],
                style: { width, height, ...(child.props.style ?? {}) }
            })
            : child
    );

    return (
        <div
            ref={containerRef}
            className="partnership-card-swap-container"
            style={{ width, height }}
        >
            {rendered}
        </div>
    );
};


function PartnershipLegacy() {
    const { t } = useLanguage();

    const heroHighlights = [
        {
            value: '250K+',
            label: t('chercheurs actifs', 'active seekers', 'باحثون نشطون')
        },
        {
            value: '48h',
            label: t('1ere reservation en moyenne', 'first booking avg.', 'متوسط اول حجز')
        },
        {
            value: '24/7',
            label: t('support partenaires', 'partner support', 'دعم الشركاء')
        }
    ];

    const steps = [
        {
            id: 1,
            icon: '📝',
            number: '01',
            title: t('Creer un compte', 'Create account', 'انشاء حساب'),
            description: t('Ouvrez votre profil partenaire et ajoutez les details de votre location en quelques minutes.', 'Open your partner profile and add your rental details in minutes.', 'افتح ملف الشريك واضف تفاصيل عقارك خلال دقائق.')
        },
        {
            id: 2,
            icon: '🛡️',
            number: '02',
            title: t('Verifier votre identite', 'Verify your identity', 'تاكيد الهوية'),
            description: t('Finalisez la verification pour augmenter la confiance des clients et ameliorer les conversions.', 'Complete verification to boost guest trust and improve conversion.', 'اكمل التحقق لرفع ثقة الضيوف وتحسين التحويل.')
        },
        {
            id: 3,
            icon: '🚀',
            number: '03',
            title: t('Commencer a louer', 'Start hosting', 'ابدأ الاستضافة'),
            description: t('Mettez en ligne et gerez reservations, paiements et messages depuis un seul tableau de bord.', 'Go live and manage bookings, payouts and messaging from one dashboard.', 'انشر اعلانك وادِر الحجوزات والمدفوعات والرسائل من لوحة واحدة.')
        }
    ];

    const dashboardVisualCards = [
        {
            id: 1,
            image: dashPartner1,
            alt: t('Capture dashboard partenaire 1', 'Partner dashboard screenshot 1', 'لقطة لوحة الشريك 1')
        },
        {
            id: 2,
            image: dashPartner2,
            alt: t('Capture dashboard partenaire 2', 'Partner dashboard screenshot 2', 'لقطة لوحة الشريك 2')
        },
        {
            id: 3,
            image: dashPartner3,
            alt: t('Capture dashboard partenaire 3', 'Partner dashboard screenshot 3', 'لقطة لوحة الشريك 3')
        },
        {
            id: 4,
            image: dashPartner4,
            alt: t('Capture dashboard partenaire 4', 'Partner dashboard screenshot 4', 'لقطة لوحة الشريك 4')
        }
    ];

    const earnings = [
        {
            id: 1,
            amount: '+25%',
            title: t('Tarification plus intelligente', 'Smarter pricing', 'تسعير اكثر ذكاء'),
            text: t('Des suggestions basees sur la demande ajustent les tarifs journaliers.', 'AI-based suggestions adjust nightly rates to demand.', 'اقتراحات مبنية على الطلب تضبط السعر اليومي.')
        },
        {
            id: 2,
            amount: '+18%',
            title: t('Taux d occupation plus eleve', 'Higher occupancy', 'اشغال اعلى'),
            text: t('Une meilleure visibilite et un profil verifie apportent plus de reservations.', 'Faster visibility and verified profile ranking bring more bookings.', 'ظهور اسرع وترتيب افضل للحساب الموثق يجلب حجوزات اكثر.')
        },
        {
            id: 3,
            amount: '-40%',
            title: t('Moins de jours vides', 'Less vacancy time', 'ايام فراغ اقل'),
            text: t('Calendrier automatise et outils de reponse rapide reduisent les periodes sans location.', 'Automated calendar and quick response tools reduce empty days.', 'تقويم تلقائي وادوات رد سريعة تقلل ايام الفراغ.')
        }
    ];

    const [activeStep, setActiveStep] = useState(0);
    const [partners, setPartners] = useState([]);
    const [partnersLoading, setPartnersLoading] = useState(true);
    const [partnerStartIndex, setPartnerStartIndex] = useState(0);

    useEffect(() => {
        const stepInterval = window.setInterval(() => {
            setActiveStep((prev) => (prev + 1) % steps.length);
        }, STEP_TRANSITION_DELAY);

        return () => window.clearInterval(stepInterval);
    }, [steps]);

    useEffect(() => {
        const fetchPartners = async () => {
            try {
                const response = await fetch(`${apiUrl}partners-public`, {
                    method: 'GET',
                    headers: {
                        Accept: 'application/json'
                    }
                });

                if (!response.ok) {
                    setPartners([]);
                    return;
                }

                const payload = await response.json();
                const rawPartners = Array.isArray(payload?.data)
                    ? payload.data
                    : Array.isArray(payload)
                        ? payload
                        : [];

                if (!rawPartners.length) {
                    setPartners([]);
                    return;
                }

                const getNameParts = (value) => {
                    const clean = String(value || '').trim().replace(/\s+/g, ' ');
                    if (!clean) {
                        return {
                            firstName: t('Partenaire', 'Partner', 'شريك'),
                            lastName: 'TuniLoc'
                        };
                    }

                    const parts = clean.split(' ');
                    return {
                        firstName: parts[0] || t('Partenaire', 'Partner', 'شريك'),
                        lastName: parts.slice(1).join(' ') || 'TuniLoc'
                    };
                };

                const normalizedPartners = rawPartners.map((partner, index) => ({
                    id: partner.id ?? `partner-${index}`,
                    ...getNameParts(partner.name || partner.full_name || partner.firstname || ''),
                    email: partner.email || t('Email non renseigne', 'Email unavailable', 'البريد غير متوفر'),
                    photo: resolveAvatarUrl(partner)
                }));

                setPartners(normalizedPartners);
            } catch (error) {
                setPartners([]);
            } finally {
                setPartnersLoading(false);
            }
        };

        fetchPartners();
    }, [t]);

    const orderedPartners = partners.length
        ? [...partners.slice(partnerStartIndex), ...partners.slice(0, partnerStartIndex)]
        : [];

    const partnerCards = orderedPartners.map((partner) => {
        const initials = `${partner.firstName?.[0] || ''}${partner.lastName?.[0] || ''}`.toUpperCase() || 'TL';
        const partnerLabel = `${partner.firstName} ${partner.lastName}`.trim();

        return (
            <article key={partner.id} className="partner-profile-card" aria-label={partnerLabel}>
                <div className="partner-profile-meta">
                    <p className="partner-first-name">{partner.firstName}</p>
                    <h3 className="partner-last-name">{partner.lastName}</h3>
                    <span className="partner-email">{partner.email}</span>
                </div>

                <div className="partner-profile-photo-wrap">
                    {partner.photo ? (
                        <img src={partner.photo} alt={partnerLabel} className="partner-profile-photo" loading="lazy" />
                    ) : (
                        <div className="partner-profile-fallback" aria-hidden="true">{initials}</div>
                    )}
                </div>
            </article>
        );
    });

    const partnerLoop = [...partnerCards, ...partnerCards].map((card, index) =>
        cloneElement(card, { key: `partner-loop-${index}` })
    );

    const canNavigatePartners = partners.length > 1;

    const showPreviousPartner = () => {
        if (!canNavigatePartners) return;
        setPartnerStartIndex((prev) => (prev - 1 + partners.length) % partners.length);
    };

    const showNextPartner = () => {
        if (!canNavigatePartners) return;
        setPartnerStartIndex((prev) => (prev + 1) % partners.length);
    };

    const dashboardCards = dashboardVisualCards.map((card) => (
        <Card key={card.id} className="dashboard-swap-card dashboard-swap-card--visual">
            <img
                src={card.image}
                alt={card.alt}
                className="dashboard-swap-image"
                loading="lazy"
            />
        </Card>
    ));

    const currentStep = steps[activeStep];

    return (
        <>
            <Header />
            <div className="partnership-page">
                <section className="partnership-hero">
                    <div className="container">
                        <div className="partnership-hero-grid">
                            <div className="hero-content">
                                <span className="hero-tag">{t('Programme Partenaire', 'Partner Program', 'برنامج الشركاء')}</span>
                                <h1 className="hero-title">
                                    {t('Transformez votre bien en activite performante avec TuniLoc', 'Transform your property into a high-performing business with TuniLoc', 'حوّل عقارك الى نشاط عالي الاداء مع توني لوك')}
                                </h1>
                                <p className="hero-description">
                                    {t('Une experience premium pour remplir votre calendrier, automatiser vos operations et augmenter vos revenus mensuels.', 'A premium partner experience designed to fill your calendar, automate hosting tasks, and increase your monthly revenue.', 'تجربة شريك متقدمة لملء التقويم وادارة المهام تلقائيا وزيادة الدخل الشهري.')}
                                </p>
                                <div className="hero-actions">
                                    <button className="btn-hero-cta">
                                        {t('Devenir partenaire', 'Become a partner', 'اصبح شريكا')}
                                        <span className="arrow">→</span>
                                    </button>
                                    <button className="btn-hero-ghost">{t('Voir la demo', 'See demo', 'شاهد العرض')}</button>
                                </div>
                                <div className="hero-highlights">
                                    {heroHighlights.map((highlight) => (
                                        <div key={highlight.value} className="hero-highlight-item">
                                            <strong>{highlight.value}</strong>
                                            <span>{highlight.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="hero-image">
                                <img
                                    src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1000&h=760&fit=crop"
                                    alt={t('Tableau de bord partenaire et gestion des biens', 'Partner dashboard and property management', 'لوحة الشريك وادارة العقارات')}
                                />
                                <div className="hero-floating-card">
                                    <p>{t('Revenu mensuel', 'Monthly revenue', 'الدخل الشهري')}</p>
                                    <strong>4,350 TND</strong>
                                    <span>{t('+28% vs mois precedent', '+28% vs last month', '+28% مقارنة بالشهر السابق')}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="how-it-works-section py-5">
                    <div className="container">
                        <div className="text-center mb-5">
                            <h2 className="section-title">{t('Comment ca marche', 'How it works', 'كيف تعمل المنصة')}</h2>
                            <p className="section-subtitle">{t('Creer un compte → Verifier votre identite → Commencer a louer', 'Create account → Verify your identity → Start hosting', 'انشاء حساب → تاكيد الهوية → بدء الاستضافة')}</p>
                        </div>

                        <div className="workflow-container">
                            <div className="workflow-schema">
                                {steps.map((step, index) => (
                                    <div
                                        key={step.id}
                                        className={`workflow-step ${activeStep === index ? 'active' : ''}`}
                                    >
                                        <span className="workflow-step-badge">{step.number}</span>
                                        <div className="workflow-step-content">
                                            <p>{step.icon}</p>
                                            <h3>{step.title}</h3>
                                            <span>{step.description}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="workflow-preview">
                                <p>{t('Etape en cours', 'Current step', 'الخطوة الحالية')}</p>
                                <h3>{currentStep.title}</h3>
                                <span>{currentStep.description}</span>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="dashboard-showcase-section py-5">
                    <div className="container">
                        <div className="dashboard-showcase-grid">
                            <div className="dashboard-showcase-copy">
                                <h2 className="section-title">{t('Votre dashboard partenaire en action', 'Your partner dashboard, in action', 'لوحة الشريك في الواقع')}</h2>
                                <p className="section-subtitle">
                                    {t('Des cartes dynamiques presentent les outils qui accelerent la gestion de chaque bien.', 'Swipe-ready cards highlight the tools that help you manage every property with speed.', 'بطاقات تفاعلية تعرض الادوات التي تسرع ادارة كل عقار.')}
                                </p>
                                <ul>
                                    <li>{t('📅 Flux de reservation en temps reel et synchronisation calendrier', '📅 Real-time booking flow and calendar sync', '📅 تدفق حجوزات مباشر مع مزامنة التقويم')}</li>
                                    <li>{t('💸 Suivi des revenus, statut des paiements et analytics', '💸 Revenue tracking, payout status and analytics', '💸 تتبع الارباح وحالة الدفعات والتحليلات')}</li>
                                    <li>{t('⭐ Messagerie clients, avis et controle qualite', '⭐ Guest messaging, reviews and service quality controls', '⭐ رسائل الضيوف والتقييمات وضبط جودة الخدمة')}</li>
                                </ul>
                            </div>
                            <div className="dashboard-swap-wrapper">
                                <CardSwap delay={1600}>{dashboardCards}</CardSwap>
                                <div className="dashboard-swap-shadow" />
                            </div>
                        </div>
                    </div>
                </section>

                <section className="earnings-section py-5">
                    <div className="container">
                        <div className="text-center mb-5">
                            <h2 className="section-title">{t('Combien pouvez-vous gagner ?', 'How much can you earn?', 'كم يمكنك ان تربح؟')}</h2>
                            <p className="section-subtitle">{t('Plus de visibilite, meilleur pricing, moins de vacance.', 'More visibility, better pricing, less vacancy.', 'ظهور اكبر، تسعير افضل، وفراغ اقل.')}</p>
                        </div>
                        <div className="earnings-grid">
                            {earnings.map((item) => (
                                <article key={item.id} className="earnings-card">
                                    <strong>{item.amount}</strong>
                                    <h3>{item.title}</h3>
                                    <p>{item.text}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="partners-section py-5">
                    <div className="container">
                        <div className="text-center mb-4">
                            <h2 className="section-title">{t('Ils nous font confiance', 'Trusted by active partners', 'شركاء يثقون بنا')}</h2>
                            <p className="section-subtitle">{t('Partenaires reels recuperes depuis votre base de donnees.', 'Real partners fetched from your database.', 'شركاء حقيقيون تم جلبهم من قاعدة البيانات.')}</p>
                        </div>
                        {!partnersLoading && partnerCards.length > 0 && (
                            <div className="partners-controls" aria-label={t('Navigation partenaires', 'Partners navigation', 'التنقل بين الشركاء')}>
                                <button
                                    type="button"
                                    className="partners-nav-btn"
                                    onClick={showPreviousPartner}
                                    disabled={!canNavigatePartners}
                                    aria-label={t('Partenaire precedent', 'Previous partner', 'الشريك السابق')}
                                >
                                    ←
                                </button>
                                <button
                                    type="button"
                                    className="partners-nav-btn"
                                    onClick={showNextPartner}
                                    disabled={!canNavigatePartners}
                                    aria-label={t('Partenaire suivant', 'Next partner', 'الشريك التالي')}
                                >
                                    →
                                </button>
                            </div>
                        )}
                        <div className="partners-grid-wrap partners-marquee-shell">
                            {partnersLoading ? (
                                <p className="partners-empty-state">{t('Chargement des partenaires...', 'Loading partners...', 'جاري تحميل الشركاء...')}</p>
                            ) : partnerCards.length ? (
                                <div className="partners-marquee-full">
                                    <div className="partners-marquee" role="presentation">
                                        <div className="partners-track">{partnerLoop}</div>
                                    </div>
                                </div>
                            ) : (
                                <p className="partners-empty-state">{t('Aucun partenaire disponible pour le moment.', 'No partners available for now.', 'لا يوجد شركاء متاحون حاليا.')}</p>
                            )}
                        </div>
                    </div>
                </section>

                <section className="cta-section py-5">
                    <div className="container">
                        <div className="cta-box">
                            <h2 className="cta-title">{t('Pret a accelerer votre activite ?', 'Ready to scale your hosting business?', 'جاهز لتوسيع نشاطك؟')}</h2>
                            <p className="cta-description">
                                {t('Rejoignez TuniLoc et activez votre premiere annonce aujourd hui.', 'Join TuniLoc and activate your first listing today.', 'انضم الى توني لوك وفعّل اول اعلان لك اليوم.')}
                            </p>
                            <button className="btn-cta-primary">
                                {t('Commencer', 'Start now', 'ابدأ الان')}
                                <span className="btn-icon">🏠</span>
                            </button>
                        </div>
                    </div>
                </section>
            </div>

            <SponsorsBar />
            <Footer />
        </>
    );
  }

/* ── Partner dashboard card content ─────────────────────── */
function DashOverview() {
  return (
    <div className="dash-card-inner">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="card-emoji">📊</span> Overview
        </div>
        <span className="dash-badge">Live</span>
      </div>
      <div className="dash-stat-grid">
        <div className="dash-stat-box">
          <div className="dash-stat-value">1 240</div>
          <div className="dash-stat-label">Total Views</div>
        </div>
        <div className="dash-stat-box">
          <div className="dash-stat-value">38</div>
          <div className="dash-stat-label">Bookings</div>
        </div>
        <div className="dash-stat-box">
          <div className="dash-stat-value">4.9 ★</div>
          <div className="dash-stat-label">Avg Rating</div>
        </div>
        <div className="dash-stat-box">
          <div className="dash-stat-value">92%</div>
          <div className="dash-stat-label">Occupancy</div>
        </div>
      </div>
      <div className="dash-chart-bars">
        {[40, 60, 45, 75, 55, 80, 95].map((h, i) => (
          <div key={i} className="dash-bar" style={{ height: h + '%' }} />
        ))}
      </div>
      <div className="dash-notification">
        <div className="dash-notif-dot" />
        New booking request from Ahmed B.
      </div>
    </div>
  );
}

function DashListings() {
  const listings = [
    { name: 'Studio Lac 2', meta: 'Tunis · 2 guests', price: '450 DT/mo', img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=80&h=80&fit=crop' },
    { name: 'Appart Marsa', meta: 'La Marsa · 4 guests', price: '750 DT/mo', img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=80&h=80&fit=crop' },
    { name: 'Villa Gammarth', meta: 'Gammarth · 6 guests', price: '1 200 DT/mo', img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=80&h=80&fit=crop' },
  ];
  return (
    <div className="dash-card-inner">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="card-emoji">🏠</span> My Listings
        </div>
        <span className="dash-badge">3 Active</span>
      </div>
      {listings.map((l, i) => (
        <div key={i} className="dash-listing-item">
          <img src={l.img} alt={l.name} className="dash-listing-thumb" />
          <div className="dash-listing-info">
            <div className="dash-listing-name">{l.name}</div>
            <div className="dash-listing-meta">{l.meta}</div>
          </div>
          <div className="dash-listing-price">{l.price}</div>
        </div>
      ))}
    </div>
  );
}

function DashRevenue() {
  return (
    <div className="dash-card-inner">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="card-emoji">💰</span> Revenue
        </div>
        <span className="dash-badge">+24% ↑</span>
      </div>
      <div className="dash-stat-grid">
        <div className="dash-stat-box">
          <div className="dash-stat-value">4 850</div>
          <div className="dash-stat-label">This Month (DT)</div>
        </div>
        <div className="dash-stat-box">
          <div className="dash-stat-value">52 300</div>
          <div className="dash-stat-label">This Year (DT)</div>
        </div>
      </div>
      <div className="dash-chart-bars">
        {[30, 50, 65, 45, 70, 85, 100, 80, 90, 75, 60, 95].map((h, i) => (
          <div key={i} className="dash-bar" style={{ height: h + '%', opacity: i === 11 ? 1 : 0.55 }} />
        ))}
      </div>
      <div className="dash-notification">
        <div className="dash-notif-dot" />
        Payout of 1 200 DT scheduled for Friday
      </div>
    </div>
  );
}

function DashReviews() {
  const reviews = [
    { name: 'Sana M.', rating: 5, text: 'Amazing place, very clean and well located!', avatar: '👩' },
    { name: 'Karim B.', rating: 5, text: 'Host is very responsive. Highly recommend.', avatar: '👨' },
    { name: 'Lina T.', rating: 4, text: 'Great value for money in La Marsa.', avatar: '👩‍🦱' },
  ];
  return (
    <div className="dash-card-inner">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="card-emoji">⭐</span> Reviews
        </div>
        <span className="dash-badge">4.9 avg</span>
      </div>
      {reviews.map((r, i) => (
        <div key={i} className="dash-listing-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
            <span style={{ fontSize: '1.4rem' }}>{r.avatar}</span>
            <span className="dash-listing-name">{r.name}</span>
            <div className="dash-review-row" style={{ marginLeft: 'auto' }}>
              {'★'.repeat(r.rating)}
            </div>
          </div>
          <div className="dash-listing-meta" style={{ marginTop: '4px' }}>"{r.text}"</div>
        </div>
      ))}
    </div>
  );
}

/* ── Partners marquee data ───────────────────────────────── */
const PARTNERS = [
  { icon: '🏢', name: 'Résidence El Menzah', type: 'Résidence' },
  { icon: '🏡', name: 'Villa Sidi Bou Saïd', type: 'Villa' },
  { icon: '🏨', name: 'Appart Hôtel Hammamet', type: 'Appart-Hôtel' },
  { icon: '🏠', name: 'Studio Centre Tunis', type: 'Studio' },
  { icon: '🌴', name: 'Djerba Holiday Homes', type: 'Vacances' },
  { icon: '🏗️', name: 'Immobilière Carthage', type: 'Agence' },
  { icon: '🏬', name: 'Sfax Premium Apartments', type: 'Appartements' },
  { icon: '🛎️', name: 'Sousse Hospitality', type: 'Services' },
  { icon: '🏙️', name: 'Lac 2 Investments', type: 'Investissement' },
  { icon: '🌊', name: 'Kelibia Beach Stays', type: 'Bord de mer' },
];

/* ── Main Component ─────────────────────────────────────── */
function Partnership() {
  const hiwRef = useRef(null);
  const [hiwVisible, setHiwVisible] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setHiwVisible(true); },
      { threshold: 0.25 }
    );
    if (hiwRef.current) observer.observe(hiwRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hiwVisible) return;
    const timer = setInterval(() => {
      setActiveStep(prev => (prev + 1) % 3);
    }, 2000);
    return () => clearInterval(timer);
  }, [hiwVisible]);

  const hiwSteps = [
    { icon: '👤', number: '01', title: 'Create Account', desc: 'Sign up for free in under 2 minutes.' },
    { icon: '✅', number: '02', title: 'Verify Your Identity', desc: 'Quick ID check to secure our community.' },
    { icon: '🚀', number: '03', title: 'Start Hosting', desc: 'List your property and welcome guests.' },
  ];

  const benefits = [
    { icon: '👁️', title: 'Wide Exposure', desc: 'Thousands of students & travelers across Tunisia.' },
    { icon: '💳', title: 'Secure Payments', desc: 'Every transaction is protected on our platform.' },
    { icon: '⚙️', title: 'Flexible Management', desc: 'Control availability, pricing & details easily.' },
    { icon: '📞', title: 'Support 24/7', desc: 'Dedicated team ready to assist you anytime.' },
  ];

  const doubledPartners = [...PARTNERS, ...PARTNERS];

  return (
    <>
      <Header />
      <div className="partnership-page">

        {/* ── HERO ─────────────────────────────────────── */}
        <section className="partnership-hero">
          <div className="hero-bg-pattern" />
          <div className="hero-floating-blob blob-1" />
          <div className="hero-floating-blob blob-2" />
          <div className="hero-floating-blob blob-3" />
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-6">
                <div className="hero-badge">
                  <span className="hero-badge-dot" />
                  Become a Partner
                </div>
                <h1 className="hero-title">
                  Turn Your Property Into{' '}
                  <span className="gradient-text">Steady Income</span>
                </h1>
                <p className="hero-description">
                  TuniLoc connects property owners with thousands of students and
                  travelers across Tunisia. List once, earn every month.
                </p>
                <div className="hero-actions">
                  <a href="/register" className="btn-hero-primary">
                    Get Started Free →
                  </a>
                  <a href="#how-it-works" className="btn-hero-secondary">
                    See How It Works
                  </a>
                </div>
                <div className="hero-stats-row">
                  <div className="hero-stat">
                    <div className="hero-stat-number">5 000<span>+</span></div>
                    <div className="hero-stat-label">Active Listings</div>
                  </div>
                  <div className="hero-stat">
                    <div className="hero-stat-number">92<span>%</span></div>
                    <div className="hero-stat-label">Avg Occupancy</div>
                  </div>
                  <div className="hero-stat">
                    <div className="hero-stat-number">4.9<span>★</span></div>
                    <div className="hero-stat-label">Partner Rating</div>
                  </div>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="hero-visual">
                  <div className="hero-card-float card-earning">
                    <div className="card-icon">💰</div>
                    <div className="card-label">Monthly Earnings</div>
                    <div className="card-value">+1 200 DT</div>
                  </div>
                  <div className="hero-phone-mockup">
                    <img
                      src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=520&h=900&fit=crop"
                      alt="Partner dashboard preview"
                    />
                  </div>
                  <div className="hero-card-float card-verified">
                    <div className="card-icon">✅</div>
                    <div className="card-label">Status</div>
                    <div className="card-value">Verified Partner</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── BENEFITS ─────────────────────────────────── */}
        <section className="benefits-section">
          <div className="container">
            <div className="text-center mb-5">
              <div className="section-eyebrow">Why TuniLoc</div>
              <h2 className="section-title">Everything You Need to Succeed</h2>
              <p className="section-subtitle">
                A complete platform built to help property owners grow their revenue effortlessly.
              </p>
            </div>
            <div className="row g-4">
              {benefits.map((b, i) => (
                <div key={i} className="col-lg-3 col-md-6">
                  <div className="benefit-card">
                    <div className="benefit-icon-wrap">{b.icon}</div>
                    <h3 className="benefit-title">{b.title}</h3>
                    <p className="benefit-description">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ─────────────────────────────── */}
        <section className="how-it-works-section" id="how-it-works" ref={hiwRef}>
          <div className="container">
            <div className="text-center hiw-section-header">
              <div className="section-eyebrow">Simple Process</div>
              <h2 className="section-title">How It Works</h2>
              <p className="section-subtitle">
                Start hosting in three easy steps — no experience required.
              </p>
            </div>
            <div className="hiw-steps-wrapper row g-4 mt-4">
              {hiwSteps.map((step, i) => (
                <div key={i} className="col-lg-4 col-md-4 col-12">
                  <div className={'hiw-step' + (hiwVisible ? ' visible' : '') + (activeStep === i ? ' active' : '')}>
                    <div className="hiw-icon-circle">
                      <span style={{ fontSize: '2rem' }}>{step.icon}</span>
                      <div className="hiw-step-number">{step.number}</div>
                    </div>
                    <h3 className="hiw-step-title">{step.title}</h3>
                    <p className="hiw-step-desc">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── DASHBOARD CARD SWAP ───────────────────────── */}
        <section className="dashboard-section">
          <div className="container">
            <div className="dashboard-section-inner">
              <div className="dashboard-text">
                <div className="section-eyebrow">Partner Dashboard</div>
                <h2 className="section-title">Your Command Center</h2>
                <p className="section-subtitle" style={{ textAlign: 'left', maxWidth: '100%' }}>
                  Manage all your properties, track revenue and reviews from a single,
                  beautifully designed dashboard.
                </p>
                <ul className="dashboard-features-list">
                  {[
                    'Real-time occupancy & revenue analytics',
                    'Instant booking notifications',
                    'Multi-property listing manager',
                    'Guest reviews & reputation tracking',
                    'Automatic monthly payout reports',
                  ].map((f, i) => (
                    <li key={i}>
                      <span className="feature-check">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <a href="/register" className="btn-hero-primary" style={{ display: 'inline-flex' }}>
                  Access Your Dashboard →
                </a>
              </div>
              <div className="dashboard-card-area">
                <CardSwap
                  width={420}
                  height={320}
                  cardDistance={55}
                  verticalDistance={65}
                  delay={4000}
                  pauseOnHover={true}
                  skewAmount={5}
                >
                  <Card className="dashboard-swap-card dashboard-swap-card--visual">
                    <img src={dashPartner1} alt="Dashboard partenaire 1" className="dashboard-swap-image" loading="lazy" />
                  </Card>
                  <Card className="dashboard-swap-card dashboard-swap-card--visual">
                    <img src={dashPartner2} alt="Dashboard partenaire 2" className="dashboard-swap-image" loading="lazy" />
                  </Card>
                  <Card className="dashboard-swap-card dashboard-swap-card--visual">
                    <img src={dashPartner3} alt="Dashboard partenaire 3" className="dashboard-swap-image" loading="lazy" />
                  </Card>
                  <Card className="dashboard-swap-card dashboard-swap-card--visual">
                    <img src={dashPartner4} alt="Dashboard partenaire 4" className="dashboard-swap-image" loading="lazy" />
                  </Card>
                </CardSwap>
              </div>
            </div>
          </div>
        </section>

        {/* ── HOW MUCH CAN YOU EARN ────────────────────── */}
        <section className="earn-section">
          <div className="container">
            <div className="row g-5 align-items-center">
              <div className="col-lg-7">
                <div className="earn-card">
                  <div className="earn-intro">
                    <div className="section-eyebrow">Revenue Potential</div>
                    <h2 className="earn-headline">
                      How Much Can <span className="em">You Earn</span>?
                    </h2>
                    <p className="earn-subtext">
                      Your income grows with each property you add. Partners with
                      3+ listings earn an average of <strong>4 500 DT/month</strong>.
                    </p>
                  </div>
                  <div className="earn-tiers">
                    <div className="earn-tier tier-starter">
                      <div className="earn-tier-icon">🌱</div>
                      <div className="earn-tier-label">Starter</div>
                      <div className="earn-tier-amount">450 DT</div>
                      <div className="earn-tier-period">1 property / month</div>
                    </div>
                    <div className="earn-tier tier-growth">
                      <div className="earn-tier-icon">📈</div>
                      <div className="earn-tier-label">Growth</div>
                      <div className="earn-tier-amount">1 200 DT</div>
                      <div className="earn-tier-period">2–3 properties / month</div>
                    </div>
                    <div className="earn-tier tier-pro">
                      <div className="earn-tier-icon">🏆</div>
                      <div className="earn-tier-label">Pro</div>
                      <div className="earn-tier-amount">3 000 DT</div>
                      <div className="earn-tier-period">4–6 properties / month</div>
                    </div>
                    <div className="earn-tier tier-elite">
                      <div className="earn-tier-icon">💎</div>
                      <div className="earn-tier-label">Elite</div>
                      <div className="earn-tier-amount">6 000+ DT</div>
                      <div className="earn-tier-period">7+ properties / month</div>
                    </div>
                  </div>
                  <div className="earn-cta-row">
                    <a href="/register" className="btn-hero-primary" style={{ display: 'inline-flex' }}>
                      Start Earning →
                    </a>
                    <span className="earn-cta-note">
                      🔒 No hidden fees · Free to join
                    </span>
                  </div>
                </div>
              </div>
              <div className="col-lg-5">
                <div className="earn-graph">
                  <div className="earn-graph-inner">
                    <div className="earn-graph-title">Average Monthly Revenue (DT)</div>
                    <div className="earn-bars-container">
                      {[
                        { cls: 'bar-1', label: 'Jan' },
                        { cls: 'bar-2', label: 'Mar' },
                        { cls: 'bar-3', label: 'May' },
                        { cls: 'bar-4', label: 'Jul' },
                        { cls: 'bar-5', label: 'Sep' },
                      ].map((b, i) => (
                        <div key={i} className="earn-bar-group">
                          <div className={'earn-bar-fill ' + b.cls} />
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                      {['Jan', 'Mar', 'May', 'Jul', 'Sep'].map((m, i) => (
                        <span key={i} className="earn-bar-label">{m}</span>
                      ))}
                    </div>
                    <div className="earn-graph-legend">
                      <div className="legend-dot" />
                      Earning trend over time
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── PARTNERS MARQUEE ─────────────────────────── */}
        <section className="partners-section">
          <div className="container">
            <div className="text-center mb-5">
              <div className="section-eyebrow">Our Network</div>
              <h2 className="section-title">Trusted Partners & Properties</h2>
              <p className="section-subtitle">
                Join hundreds of property owners and agencies already growing with TuniLoc.
              </p>
            </div>
          </div>
          <div className="marquee-wrapper">
            <div className="marquee-track">
              {doubledPartners.map((p, i) => (
                <div key={i} className="partner-logo-card">
                  <div className="partner-card-icon">{p.icon}</div>
                  <div className="partner-card-info">
                    <p className="partner-name">{p.name}</p>
                    <p className="partner-type">{p.type}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FINAL CTA ────────────────────────────────── */}
        <section className="partnership-cta">
          <div className="container">
            <div className="cta-inner">
              <h2 className="cta-title">Ready to List Your Property?</h2>
              <p className="cta-description">
                Join over 500 partners already earning on TuniLoc. It&apos;s free, fast and smart.
              </p>
              <div className="cta-buttons">
                <a href="/register" className="btn-hero-primary">
                  🏠 Add Your Property
                </a>
                <a href="/contact" className="btn-hero-secondary">
                  Talk to Us First
                </a>
              </div>
            </div>
          </div>
        </section>

      </div>
      <Footer />
    </>
  );
}

export default Partnership;
