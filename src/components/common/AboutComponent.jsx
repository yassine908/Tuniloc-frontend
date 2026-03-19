import React from "react";
import about_us from '../../assets/about_us.png';
import { useLanguage } from "./LanguageContext";

function AboutComponent(){
    const { t } = useLanguage();

    return(
        <section className="section-2 py-5">
                <div className="container">
                    <div className="row align-items-center">
                        {/* Left Side - Text Content */}
                        <div className="col-lg-6 mb-6 mb-lg-5">
                            <h3>{t("A propos de nous", "About Us", "من نحن")}</h3>
                            <h2 className="mt-3 mb-4">{t("Notre reve: transformer le logement a grande echelle", "Our Dream is Global Housing Transformation", "حلمنا هو تحويل قطاع السكن عالميا")}</h2>
                            <p className="about-text">
                                {t(
                                    "TuniLoc a ete fondee par des professionnels passionnes de l'immobilier, convaincus que chacun merite un logement de qualite. Leur vision etait de creer une plateforme digitale qui connecte les personnes a leur foyer ideal en Tunisie. Unis par cette conviction, ils ont lance TuniLoc et reuni une equipe d'experts pour batir une communaute de confiance entre locataires et proprietaires.",
                                    "TuniLoc was founded by passionate real estate professionals who believed everyone deserves access to quality housing. Their shared vision was to create a digital platform that connects people with their perfect homes across Tunisia. United by their belief in the transformational power of finding the right place, they launched TuniLoc and built a trusted community of renters and property owners.",
                                    "تم تأسيس تونيلوك على يد محترفين شغوفين بالعقارات يؤمنون بأن الجميع يستحق سكنا عالي الجودة. كانت رؤيتهم إنشاء منصة رقمية تربط الناس بمنازلهم المثالية في تونس. وبفضل هذا الإيمان المشترك، أطلقوا تونيلوك وبنوا مجتمعا موثوقا يجمع المستأجرين والمالكين."
                                )}
                            </p>
                        </div>

                        {/* Right Side - Image & Stats */}
                        <div className="col-lg-6 mt-5">
                            <div className="about-image-container mt-5 mb-4">
                                <img 
                                    src={about_us} 
                                    alt={t("Equipe immobiliere", "Real Estate Team", "فريق العقارات")} 
                                    className="img-fluid rounded-4"
                                />
                            </div>

                            {/* Stats Grid */}
                            <div className="row g-3">
                                <div className="col-6">
                                    <div className="stat-card">
                                        <h3 className="stat-number">5+</h3>
                                        <p className="stat-label">{t("Annees d'experience", "Years Experience", "سنوات من الخبرة")}</p>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="stat-card">
                                        <h3 className="stat-number">100+</h3>
                                        <p className="stat-label">{t("Biens publies", "Properties Listed", "عقارات منشورة")}</p>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="stat-card">
                                        <h3 className="stat-number">500+</h3>
                                        <p className="stat-label">{t("Clients satisfaits", "Happy Clients", "عملاء سعداء")}</p>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="stat-card">
                                        <h3 className="stat-number">98%</h3>
                                        <p className="stat-label">{t("Taux de satisfaction", "Satisfaction Rate", "نسبة الرضا")}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
    );
}

export default AboutComponent;