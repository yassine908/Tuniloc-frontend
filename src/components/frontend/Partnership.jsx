import React, {
    Children,
    cloneElement,
    createRef,
    forwardRef,
    isValidElement,
    useEffect,
    useMemo,
    useRef,
    useState
} from 'react';
import gsap from 'gsap';
import Footer from '../common/footer';
import Header from '../common/Header';

const CARD_DROP_OFFSET = 340;
const STEP_TRANSITION_DELAY = 2400;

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
    delay = 3500,
    pauseOnHover = true,
    skewAmount = 4,
    easing = 'power',
    children
}) => {
    const config = useMemo(
        () =>
            easing === 'elastic'
                ? {
                    ease: 'elastic.out(0.6,0.9)',
                    durDrop: 2,
                    durMove: 2,
                    durReturn: 2,
                    promoteOverlap: 0.9,
                    returnDelay: 0.05
                }
                : {
                    ease: 'power1.inOut',
                    durDrop: 0.75,
                    durMove: 0.75,
                    durReturn: 0.75,
                    promoteOverlap: 0.45,
                    returnDelay: 0.2
                },
        [easing]
    );

    const childArr = useMemo(() => Children.toArray(children), [children]);
    const refs = useMemo(() => childArr.map(() => createRef()), [childArr]);
    const order = useRef(Array.from({ length: childArr.length }, (_, i) => i));
    const tlRef = useRef(null);
    const intervalRef = useRef();
    const containerRef = useRef(null);

    useEffect(() => {
        const total = refs.length;
        refs.forEach((r, i) => {
            if (r.current) {
                placeNow(r.current, makeSlot(i, cardDistance, verticalDistance, total), skewAmount);
            }
        });

        const swap = () => {
            if (order.current.length < 2) return;

            const [front, ...rest] = order.current;
            const elFront = refs[front]?.current;
            if (!elFront) return;

            const tl = gsap.timeline();
            tlRef.current = tl;

            tl.to(elFront, {
                y: `+=${CARD_DROP_OFFSET}`,
                duration: config.durDrop,
                ease: config.ease
            });

            tl.addLabel('promote', `-=${config.durDrop * config.promoteOverlap}`);
            rest.forEach((idx, i) => {
                const el = refs[idx]?.current;
                if (!el) return;
                const slot = makeSlot(i, cardDistance, verticalDistance, refs.length);
                tl.set(el, { zIndex: slot.zIndex }, 'promote');
                tl.to(
                    el,
                    {
                        x: slot.x,
                        y: slot.y,
                        z: slot.z,
                        duration: config.durMove,
                        ease: config.ease
                    },
                    `promote+=${i * 0.12}`
                );
            });

            const backSlot = makeSlot(refs.length - 1, cardDistance, verticalDistance, refs.length);
            tl.addLabel('return', `promote+=${config.durMove * config.returnDelay}`);
            tl.call(() => {
                gsap.set(elFront, { zIndex: backSlot.zIndex });
            }, undefined, 'return');
            tl.to(
                elFront,
                {
                    x: backSlot.x,
                    y: backSlot.y,
                    z: backSlot.z,
                    duration: config.durReturn,
                    ease: config.ease
                },
                'return'
            );
            tl.call(() => {
                order.current = [...rest, front];
            });
        };

        swap();
        intervalRef.current = window.setInterval(swap, delay);

        const node = containerRef.current;
        if (pauseOnHover && node) {
            const pause = () => {
                tlRef.current?.pause();
                clearInterval(intervalRef.current);
            };
            const resume = () => {
                tlRef.current?.play();
                intervalRef.current = window.setInterval(swap, delay);
            };
            node.addEventListener('mouseenter', pause);
            node.addEventListener('mouseleave', resume);
            return () => {
                node.removeEventListener('mouseenter', pause);
                node.removeEventListener('mouseleave', resume);
                clearInterval(intervalRef.current);
            };
        }

        return () => clearInterval(intervalRef.current);
    }, [cardDistance, verticalDistance, delay, pauseOnHover, skewAmount, refs, config]);

    const rendered = childArr.map((child, i) =>
        isValidElement(child)
            ? cloneElement(child, {
                key: i,
                ref: refs[i],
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
    const heroHighlights = [
        {
            value: '250K+',
            label: 'active seekers'
        },
        {
            value: '48h',
            label: 'first booking avg.'
        },
        {
            value: '24/7',
            label: 'partner support'
        }
    ];

    const steps = useMemo(
        () => [
            {
                id: 1,
                icon: '📝',
                number: '01',
                title: 'Create account',
                description: 'Open your partner profile and add your rental details in minutes.'
            },
            {
                id: 2,
                icon: '🛡️',
                number: '02',
                title: 'Verify your identity',
                description: 'Complete verification to boost guest trust and improve conversion.'
            },
            {
                id: 3,
                icon: '🚀',
                number: '03',
                title: 'Start hosting',
                description: 'Go live and manage bookings, payouts and messaging from one dashboard.'
            }
        ],
        []
    );

    const dashboardFeatures = [
        {
            id: 1,
            title: 'Booking Center',
            stat: '92%',
            detail: 'Requests answered in less than 2h',
            items: ['Unified booking inbox', 'Automatic availability sync', 'Cancellation controls']
        },
        {
            id: 2,
            title: 'Revenue Analytics',
            stat: '+31%',
            detail: 'Average revenue lift after 60 days',
            items: ['Price recommendations', 'Occupancy trend charts', 'Payout forecasting']
        },
        {
            id: 3,
            title: 'Guest Experience',
            stat: '4.8/5',
            detail: 'Average partner rating on TuniLoc',
            items: ['Smart check-in guide', 'Instant messaging', 'Review management']
        }
    ];

    const earnings = [
        {
            id: 1,
            amount: '+25%',
            title: 'Smarter pricing',
            text: 'AI-based suggestions adjust nightly rates to demand.'
        },
        {
            id: 2,
            amount: '+18%',
            title: 'Higher occupancy',
            text: 'Faster visibility and verified profile ranking bring more bookings.'
        },
        {
            id: 3,
            amount: '-40%',
            title: 'Less vacancy time',
            text: 'Automated calendar and quick response tools reduce empty days.'
        }
    ];

    const partners = [
        { id: 1, name: 'Nour Résidence', property: 'Studios meublés', service: 'Check-in digital' },
        { id: 2, name: 'Carthage Suites', property: 'Appartements premium', service: 'Ménage hebdomadaire' },
        { id: 3, name: 'Sfax Student Hub', property: 'Logements étudiants', service: 'Assistance 24/7' },
        { id: 4, name: 'Medina Homes', property: 'Maisons traditionnelles', service: 'Conciergerie' },
        { id: 5, name: 'Blue Coast Stays', property: 'Villas bord de mer', service: 'Gestion des réservations' },
        { id: 6, name: 'Tunis City Flats', property: 'Studios urbains', service: 'Maintenance express' }
    ];

    const [activeStep, setActiveStep] = useState(0);

    useEffect(() => {
        const stepInterval = window.setInterval(() => {
            setActiveStep((prev) => (prev + 1) % steps.length);
        }, STEP_TRANSITION_DELAY);

        return () => window.clearInterval(stepInterval);
    }, [steps]);

    const partnerLoop = [...partners, ...partners].map((partner, index) => (
        <article
            key={`${partner.id}-${index}`}
            className="partner-pill"
            aria-label={`${partner.name} - ${partner.property} - ${partner.service}`}
        >
            <h3>{partner.name}</h3>
            <p>{partner.property}</p>
            <span>{partner.service}</span>
        </article>
    ));

    const dashboardCards = dashboardFeatures.map((feature) => (
        <Card key={feature.id} className="dashboard-swap-card">
            <div className="dashboard-swap-head">
                <p>{feature.title}</p>
                <strong>{feature.stat}</strong>
            </div>
            <span>{feature.detail}</span>
            <ul>
                {feature.items.map((item) => (
                    <li key={item}>{item}</li>
                ))}
            </ul>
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
                                <span className="hero-tag">Partner Program</span>
                                <h1 className="hero-title">
                                    Transform your property into a high-performing business with TuniLoc
                                </h1>
                                <p className="hero-description">
                                    A premium partner experience designed to fill your calendar, automate hosting tasks,
                                    and increase your monthly revenue.
                                </p>
                                <div className="hero-actions">
                                    <button className="btn-hero-cta">
                                        Become a partner
                                        <span className="arrow">→</span>
                                    </button>
                                    <button className="btn-hero-ghost">View demo</button>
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
                                    alt="Partner dashboard and property management"
                                />
                                <div className="hero-floating-card">
                                    <p>Monthly revenue</p>
                                    <strong>4,350 TND</strong>
                                    <span>+28% vs last month</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="how-it-works-section py-5">
                    <div className="container">
                        <div className="text-center mb-5">
                            <h2 className="section-title">How it works</h2>
                            <p className="section-subtitle">Create account → Verify your identity → Start hosting</p>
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
                                <p>Current step</p>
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
                                <h2 className="section-title">Your partner dashboard, in action</h2>
                                <p className="section-subtitle">
                                    Swipe-ready cards highlight the tools that help you manage every property with speed.
                                </p>
                                <ul>
                                    <li>📅 Real-time booking flow and calendar sync</li>
                                    <li>💸 Revenue tracking, payout status and analytics</li>
                                    <li>⭐ Guest messaging, reviews and service quality controls</li>
                                </ul>
                            </div>
                            <div className="dashboard-swap-wrapper">
                                <CardSwap>{dashboardCards}</CardSwap>
                                <div className="dashboard-swap-shadow" />
                            </div>
                        </div>
                    </div>
                </section>

                <section className="earnings-section py-5">
                    <div className="container">
                        <div className="text-center mb-5">
                            <h2 className="section-title">How much can you earn?</h2>
                            <p className="section-subtitle">More visibility, better pricing, less vacancy.</p>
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
                            <h2 className="section-title">Trusted by active partners</h2>
                            <p className="section-subtitle">Partners, properties and services already live on TuniLoc.</p>
                        </div>
                        <div className="partners-marquee" role="presentation">
                            <div className="partners-track">{partnerLoop}</div>
                        </div>
                    </div>
                </section>

                <section className="cta-section py-5">
                    <div className="container">
                        <div className="cta-box">
                            <h2 className="cta-title">Ready to scale your hosting business?</h2>
                            <p className="cta-description">
                                Join TuniLoc and activate your first listing today.
                            </p>
                            <button className="btn-cta-primary">
                                Get started
                                <span className="btn-icon">🏠</span>
                            </button>
                        </div>
                    </div>
                </section>
            </div>

            <Footer />
        </>
    );
}

export default Partnership;
