import React from "react";
import { useLanguage } from "../common/LanguageContext";

function Testimonials(){
    const { t } = useLanguage();

    return(
        <section className="section-4 py-5">
                <div className="container">
                    {/* Section Header */}
                    <div className="text-center mb-5">
                        <span className="section-tag testimonials-tag">{t("TEMOIGNAGES", "TESTIMONIALS", "آراء العملاء")}</span>
                        <h2 className="section-title mt-3">{t("Ce que les gens disent de nous", "What people are saying about us", "ماذا يقول الناس عنا")}</h2>
                        <p className="section-description">
                            {t("Decouvrez pourquoi nos clients font confiance a TuniLoc pour leurs besoins locatifs en Tunisie.", "Discover why our clients trust TuniLoc for their rental needs across Tunisia.", "اكتشف لماذا يثق عملاؤنا في تونيلوك لتلبية احتياجاتهم السكنية في تونس.")}
                        </p>
                    </div>

                    {/* Testimonials Grid */}
                    <div className="row g-4">
                        {/* Testimonial Card 1 */}
                        <div className="col-lg-4 col-md-6">
                            <div className="testimonial-card">
                                <div className="stars-rating">
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                </div>
                                <p className="testimonial-text">
                                    {t("Trouver un appartement a Tunis etait difficile jusqu'a ce que je decouvre TuniLoc. La plateforme m'a permis de parcourir facilement des annonces verifiees. J'ai trouve mon appartement ideal en seulement deux semaines !", "Finding an apartment in Tunis was challenging until I discovered TuniLoc. Their platform made it incredibly easy to browse verified listings. I found my dream apartment in just two weeks!", "كان العثور على شقة في تونس صعبا حتى اكتشفت تونيلوك. المنصة سهلت تصفح الإعلانات الموثقة، ووجدت شقتي المثالية خلال أسبوعين فقط!")}
                                </p>
                                <div className="testimonial-author">
                                    <img 
                                        src="https://randomuser.me/api/portraits/women/44.jpg" 
                                        alt="Sarah Martinez"
                                        className="author-image"
                                    />
                                    <div className="author-info">
                                        <h4 className="author-name">Sarah Martinez</h4>
                                        <p className="author-role">{t("Etudiante", "Student", "طالبة")}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Testimonial Card 2 */}
                        <div className="col-lg-4 col-md-6">
                            <div className="testimonial-card">
                                <div className="stars-rating">
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                </div>
                                <p className="testimonial-text">
                                    {t("Le service client de TuniLoc est exceptionnel. Ils m'ont accompagne tout au long du processus locatif, de la visite a la signature du contrat. Tres professionnels et fiables !", "TuniLoc's customer service is exceptional. They helped me throughout the entire rental process, from viewing to signing the contract. Highly professional and trustworthy!", "خدمة عملاء تونيلوك ممتازة. ساعدوني طوال عملية الإيجار من الزيارة إلى توقيع العقد. احترافية وثقة عالية!")}
                                </p>
                                <div className="testimonial-author">
                                    <img 
                                        src="https://randomuser.me/api/portraits/men/32.jpg" 
                                        alt="Ahmed Ben Ali"
                                        className="author-image"
                                    />
                                    <div className="author-info">
                                        <h4 className="author-name">Ahmed Ben Ali</h4>
                                        <p className="author-role">{t("Ingenieur", "Engineer", "مهندس")}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Testimonial Card 3 */}
                        <div className="col-lg-4 col-md-6">
                            <div className="testimonial-card">
                                <div className="stars-rating">
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                    <span className="star">⭐</span>
                                </div>
                                <p className="testimonial-text">
                                    {t("En tant que proprietaire, TuniLoc a simplifie la location de mon appartement sans stress. La plateforme m'a relie rapidement a des locataires de qualite. Je suis tres satisfait du service !", "As a property owner, TuniLoc made renting out my apartment stress-free. The platform connected me with quality tenants quickly. I couldn't be happier with the service!", "بصفتي مالكة عقار، جعل تونيلوك تأجير شقتي سهلا وبدون ضغط. المنصة ربطتني بسرعة بمستأجرين موثوقين. أنا سعيدة جدا بالخدمة!")}
                                </p>
                                <div className="testimonial-author">
                                    <img 
                                        src="https://randomuser.me/api/portraits/women/65.jpg" 
                                        alt="Leila Trabelsi"
                                        className="author-image"
                                    />
                                    <div className="author-info">
                                        <h4 className="author-name">Leila Trabelsi</h4>
                                        <p className="author-role">{t("Proprietaire", "Property Owner", "مالكة عقار")}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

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