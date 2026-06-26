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

/* eslint-disable react-hooks/refs -- 3D card-swap carousel: refs array is lazily (re)initialized
   from the children count during render on purpose (GSAP integration). Refactoring to a callback
   ref / effect-based init would alter the animation timing. Intentional. */
import Footer from "../../common/Footer/footer.jsx";
import SponsorsBar from '../../common/SponsorsBar';
import Header from "../../common/Header/Header.jsx";
import { apiUrl, httpGet } from '../../common/http';
import { useLanguage } from '../../common/Language/LanguageContext';
import { resolveAvatarUrl } from '../../common/Avatar/profileUtils';
import dashPartner1 from '../../../assets/dashPartner1.png';
import dashPartner2 from '../../../assets/dashPartner2.png';
import dashPartner3 from '../../../assets/dashParnter3.png';
import dashPartner4 from '../../../assets/dashPartner4.png';

const Card = forwardRef(({ customClass, ...rest }, ref) => (
    <div
        ref={ref}
        {...rest}
        className={`partnership-card ${customClass ?? ''} ${rest.className ?? ''}`.trim()}
    />
));
Card.displayName = 'Card';

const makeSlot = (i, distX, distY, total, yOffset = 35) => ({
    x: i * distX,
    y: yOffset - i * distY,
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


function Partnership() {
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
        }, 2400);

        return () => window.clearInterval(stepInterval);
    }, [steps.length]);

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
            } catch {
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

export default Partnership;
