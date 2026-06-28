import React, { useState, useEffect } from "react";
import { useLanguage } from "../../common/Language/LanguageContext";
import { fileUrl, httpGet } from "../../common/http";

// Témoignages statiques par défaut (utilisés si pas d'avis disponibles)
const DEFAULT_TESTIMONIALS = [
    {
        id: 'default-1',
        rating: 5,
        comment: {
            fr: "Trouver un appartement à Tunis était difficile jusqu'à ce que je découvre TuniLoc. La plateforme m'a permis de parcourir facilement des annonces vérifiées. J'ai trouvé mon appartement idéal en seulement deux semaines !",
            en: "Finding an apartment in Tunis was challenging until I discovered TuniLoc. Their platform made it incredibly easy to browse verified listings. I found my dream apartment in just two weeks!",
            ar: "كان العثور على شقة في تونس صعبا حتى اكتشفت تونيلوك. المنصة سهلت تصفح الإعلانات الموثقة، ووجدت شقتي المثالية خلال أسبوعين فقط!"
        },
        user: {
            name: "Sarah Martinez",
            avatar: "https://randomuser.me/api/portraits/women/44.jpg",
            role: { fr: "Étudiante", en: "Student", ar: "طالبة" }
        }
    },
    {
        id: 'default-2',
        rating: 5,
        comment: {
            fr: "Le service client de TuniLoc est exceptionnel. Ils m'ont accompagné tout au long du processus locatif, de la visite à la signature du contrat. Très professionnels et fiables !",
            en: "TuniLoc's customer service is exceptional. They helped me throughout the entire rental process, from viewing to signing the contract. Highly professional and trustworthy!",
            ar: "خدمة عملاء تونيلوك ممتازة. ساعدوني طوال عملية الإيجار من الزيارة إلى توقيع العقد. احترافية وثقة عالية!"
        },
        user: {
            name: "Ahmed Ben Ali",
            avatar: "https://randomuser.me/api/portraits/men/32.jpg",
            role: { fr: "Ingénieur", en: "Engineer", ar: "مهندس" }
        }
    },
    {
        id: 'default-3',
        rating: 5,
        comment: {
            fr: "En tant que propriétaire, TuniLoc a simplifié la location de mon appartement sans stress. La plateforme m'a relié rapidement à des locataires de qualité. Je suis très satisfait du service !",
            en: "As a property owner, TuniLoc made renting out my apartment stress-free. The platform connected me with quality tenants quickly. I couldn't be happier with the service!",
            ar: "بصفتي مالكة عقار، جعل تونيلوك تأجير شقتي سهلا وبدون ضغط. المنصة ربطتني بسرعة بمستأجرين موثوقين. أنا سعيدة جدا بالخدمة!"
        },
        user: {
            name: "Leila Trabelsi",
            avatar: "https://randomuser.me/api/portraits/women/65.jpg",
            role: { fr: "Propriétaire", en: "Property Owner", ar: "مالكة عقار" }
        }
    }
];

function Testimonials(){
    const { language, t } = useLanguage();
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);

    // Move fetchTestimonials ABOVE useEffect
    const fetchTestimonials = async () => {
        try {
            const response = await httpGet(`testimonials?limit=6`);
            const data = await response.json();

            if (data.status && data.data && data.data.length > 0) {
                setTestimonials(data.data);
            } else {
                // Utiliser les témoignages par défaut si aucun avis disponible
                setTestimonials([]);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des témoignages:', error);
            setTestimonials([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTestimonials();
    }, []);

    // Utiliser les témoignages de l'API ou les valeurs par défaut
    const displayTestimonials = testimonials.length > 0 ? testimonials : DEFAULT_TESTIMONIALS;

    const renderStars = (rating) => {
        return Array.from({ length: rating }, (_, i) => (
            <span key={i} className="star">⭐</span>
        ));
    };

    const getComment = (testimonial) => {
        // Si c'est un témoignage de l'API
        if (typeof testimonial.comment === 'string') {
            return testimonial.comment;
        }
        // Si c'est un témoignage par défaut avec traductions
        return testimonial.comment[language] || testimonial.comment.fr;
    };

    const getUserAvatar = (testimonial) => {
        // Témoignage de l'API
        if (testimonial.user?.avatar) {
            // Si l'avatar est un chemin relatif, ajouter l'URL de base
            if (testimonial.user.avatar.startsWith('http')) {
                return testimonial.user.avatar;
            }
            return `${fileUrl}${testimonial.user.avatar}`;
        }
        // Témoignage par défaut
        return testimonial.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(testimonial.user?.name || 'Client')}&background=3b82f6&color=fff`;
    };

    const getUserRole = (testimonial) => {
        // Témoignage de l'API - pas de rôle spécifique
        if (testimonial.user?.member_since) {
            return t(`Membre depuis ${testimonial.user.member_since}`, `Member since ${testimonial.user.member_since}`, `عضو منذ ${testimonial.user.member_since}`);
        }
        // Témoignage par défaut avec rôle traduit
        if (testimonial.user?.role && typeof testimonial.user.role === 'object') {
            return testimonial.user.role[language] || testimonial.user.role.fr;
        }
        return t("Client TuniLoc", "TuniLoc Client", "عميل تونيلوك");
    };

    return(
        <section className="section-4 py-5">
                <div className="container">
                    {/* Section Header */}
                    <div className="text-center mb-5">
                        <span className="section-tag testimonials-tag">{t("TÉMOIGNAGES", "TESTIMONIALS", "آراء العملاء")}</span>
                        <h2 className="section-title mt-3">{t("Ce que les gens disent de nous", "What people are saying about us", "ماذا يقول الناس عنا")}</h2>
                        <p className="section-description">
                            {t("Découvrez pourquoi nos clients font confiance à TuniLoc pour leurs besoins locatifs en Tunisie.", "Discover why our clients trust TuniLoc for their rental needs across Tunisia.", "اكتشف لماذا يثق عملاؤنا في تونيلوك لتلبية احتياجاتهم السكنية في تونس.")}
                        </p>
                    </div>

                    {/* Loading state */}
                    {loading && (
                        <div className="text-center py-4">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Chargement...</span>
                            </div>
                        </div>
                    )}

                    {/* Testimonials Grid */}
                    {!loading && (
                        <div className="row g-4">
                            {displayTestimonials.slice(0, 3).map((testimonial) => (
                                <div key={testimonial.id} className="col-lg-4 col-md-6">
                                    <div className="testimonial-card">
                                        <div className="stars-rating">
                                            {renderStars(testimonial.rating)}
                                        </div>
                                        <p className="testimonial-text">
                                            {getComment(testimonial)}
                                        </p>
                                        <div className="testimonial-author">
                                            <img 
                                                src={getUserAvatar(testimonial)} 
                                                alt={testimonial.user?.name || 'Client'}
                                                className="author-image"
                                                onError={(e) => {
                                                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(testimonial.user?.name || 'Client')}&background=3b82f6&color=fff`;
                                                }}
                                            />
                                            <div className="author-info">
                                                <h4 className="author-name">{testimonial.user?.name || 'Client TuniLoc'}</h4>
                                                <p className="author-role">{getUserRole(testimonial)}</p>
                                            </div>
                                        </div>
                                        {testimonial.service_title && (
                                            <div className="testimonial-service mt-2">
                                                <small className="text-muted">
                                                    <i className="bi bi-house-door me-1"></i>
                                                    {testimonial.service_title}
                                                </small>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Carousel Dots */}
                    <div className="carousel-dots text-center mt-4">
                        <span className="dot active"></span>
                        <span className="dot"></span>
                        <span className="dot"></span>
                    </div>
                </div>
            </section>
    );
}export default Testimonials