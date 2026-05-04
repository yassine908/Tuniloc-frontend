import React from "react";
import { useLanguage } from "../../common/Language/LanguageContext";

function TermsOfServicePage() {
    const { t } = useLanguage();

    return (
        <div className="privacy-policy-page py-5">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-10">
                        <div className="policy-content bg-white p-4 p-md-5 rounded-4 shadow-sm">
                            <h1 className="text-center mb-4">
                                <i className="bi bi-file-earmark-text me-2"></i>
                                {t("Conditions d'Utilisation", "Terms of Service", "شروط الاستخدام")}
                            </h1>

                            <p className="text-muted text-center mb-5">
                                {t(
                                    "Derniere mise a jour : Mars 2026",
                                    "Last updated: March 2026",
                                    "اخر تحديث: مارس 2026"
                                )}
                            </p>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("1. Acceptation des conditions", "1. Acceptance of Terms", "1. قبول الشروط")}
                                </h2>
                                <p>
                                    {t(
                                        "En accedant et en utilisant la plateforme TuniLoc, vous acceptez d'etre lie par les presentes conditions d'utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser notre service.",
                                        "By accessing and using the TuniLoc platform, you agree to be bound by these terms of service. If you do not accept these terms, please do not use our service.",
                                        "من خلال الوصول إلى منصة TuniLoc واستخدامها، فإنك توافق على الالتزام بشروط الاستخدام هذه. إذا كنت لا توافق على هذه الشروط، يرجى عدم استخدام خدمتنا."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("2. Description du service", "2. Service Description", "2. وصف الخدمة")}
                                </h2>
                                <p>
                                    {t(
                                        "TuniLoc est une plateforme en ligne qui met en relation des proprietaires de biens immobiliers avec des locataires potentiels en Tunisie. Nous facilitons la recherche, la consultation et la reservation de logements.",
                                        "TuniLoc is an online platform that connects property owners with potential tenants in Tunisia. We facilitate the search, viewing, and booking of accommodations.",
                                        "TuniLoc هي منصة إلكترونية تربط أصحاب العقارات بالمستأجرين المحتملين في تونس. نحن نسهل البحث والاطلاع وحجز أماكن الإقامة."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("3. Inscription et compte", "3. Registration and Account", "3. التسجيل والحساب")}
                                </h2>
                                <p>{t("Pour utiliser certaines fonctionnalites, vous devez :", "To use certain features, you must:", "لاستخدام بعض الميزات، يجب عليك:")}</p>
                                <ul>
                                    <li>{t("Etre age d'au moins 18 ans", "Be at least 18 years old", "أن يكون عمرك 18 عاما على الأقل")}</li>
                                    <li>{t("Fournir des informations exactes et completes", "Provide accurate and complete information", "تقديم معلومات دقيقة وكاملة")}</li>
                                    <li>{t("Maintenir la confidentialite de vos identifiants", "Maintain the confidentiality of your credentials", "الحفاظ على سرية بيانات اعتمادك")}</li>
                                    <li>{t("Etre responsable de toutes les activites sur votre compte", "Be responsible for all activities on your account", "أن تكون مسؤولا عن جميع الأنشطة على حسابك")}</li>
                                </ul>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("4. Utilisation acceptable", "4. Acceptable Use", "4. الاستخدام المقبول")}
                                </h2>
                                <p>{t("Vous vous engagez a ne pas :", "You agree not to:", "توافق على عدم:")}</p>
                                <ul>
                                    <li>{t("Publier des contenus faux, trompeurs ou frauduleux", "Post false, misleading, or fraudulent content", "نشر محتوى كاذب أو مضلل أو احتيالي")}</li>
                                    <li>{t("Utiliser la plateforme a des fins illegales", "Use the platform for illegal purposes", "استخدام المنصة لأغراض غير قانونية")}</li>
                                    <li>{t("Harceler, menacer ou nuire a d'autres utilisateurs", "Harass, threaten, or harm other users", "مضايقة أو تهديد أو إيذاء المستخدمين الآخرين")}</li>
                                    <li>{t("Tenter de contourner les mesures de securite", "Attempt to bypass security measures", "محاولة تجاوز إجراءات الأمان")}</li>
                                    <li>{t("Collecter des informations sur d'autres utilisateurs sans autorisation", "Collect information about other users without permission", "جمع معلومات عن المستخدمين الآخرين دون إذن")}</li>
                                </ul>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("5. Responsabilites des proprietaires", "5. Property Owner Responsibilities", "5. مسؤوليات أصحاب العقارات")}
                                </h2>
                                <p>{t("Les proprietaires partenaires s'engagent a :", "Partner property owners agree to:", "يوافق أصحاب العقارات الشركاء على:")}</p>
                                <ul>
                                    <li>{t("Fournir des descriptions exactes de leurs biens", "Provide accurate descriptions of their properties", "تقديم أوصاف دقيقة لعقاراتهم")}</li>
                                    <li>{t("Maintenir les logements dans un etat propre et securitaire", "Maintain accommodations in a clean and safe condition", "الحفاظ على أماكن الإقامة في حالة نظيفة وآمنة")}</li>
                                    <li>{t("Respecter les reservations confirmees", "Honor confirmed bookings", "احترام الحجوزات المؤكدة")}</li>
                                    <li>{t("Se conformer aux lois locales sur la location", "Comply with local rental laws", "الامتثال لقوانين الإيجار المحلية")}</li>
                                </ul>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("6. Responsabilites des locataires", "6. Tenant Responsibilities", "6. مسؤوليات المستأجرين")}
                                </h2>
                                <p>{t("Les locataires s'engagent a :", "Tenants agree to:", "يوافق المستأجرون على:")}</p>
                                <ul>
                                    <li>{t("Respecter les biens loues et les regles du proprietaire", "Respect rented properties and owner's rules", "احترام العقارات المستأجرة وقواعد المالك")}</li>
                                    <li>{t("Effectuer les paiements dans les delais convenus", "Make payments within agreed deadlines", "سداد المدفوعات في المواعيد المتفق عليها")}</li>
                                    <li>{t("Signaler tout dommage ou probleme rapidement", "Report any damage or issues promptly", "الإبلاغ عن أي أضرار أو مشاكل على الفور")}</li>
                                    <li>{t("Ne pas sous-louer sans autorisation", "Not sublet without permission", "عدم التأجير من الباطن بدون إذن")}</li>
                                </ul>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("7. Reservations et paiements", "7. Bookings and Payments", "7. الحجوزات والمدفوعات")}
                                </h2>
                                <p>
                                    {t(
                                        "Les reservations sont soumises a la disponibilite et a la confirmation du proprietaire. Les modalites de paiement et les politiques d'annulation sont specifiques a chaque annonce et doivent etre consultees avant toute reservation.",
                                        "Bookings are subject to availability and owner confirmation. Payment terms and cancellation policies are specific to each listing and should be reviewed before booking.",
                                        "تخضع الحجوزات للتوافر وتأكيد المالك. شروط الدفع وسياسات الإلغاء خاصة بكل إعلان ويجب مراجعتها قبل الحجز."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("8. Propriete intellectuelle", "8. Intellectual Property", "8. الملكية الفكرية")}
                                </h2>
                                <p>
                                    {t(
                                        "Tout le contenu de la plateforme TuniLoc, y compris les textes, graphiques, logos, et logiciels, est protege par les droits de propriete intellectuelle. Toute reproduction non autorisee est interdite.",
                                        "All content on the TuniLoc platform, including text, graphics, logos, and software, is protected by intellectual property rights. Any unauthorized reproduction is prohibited.",
                                        "جميع المحتويات على منصة TuniLoc، بما في ذلك النصوص والرسومات والشعارات والبرامج، محمية بحقوق الملكية الفكرية. يحظر أي استنساخ غير مصرح به."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("9. Limitation de responsabilite", "9. Limitation of Liability", "9. تحديد المسؤولية")}
                                </h2>
                                <p>
                                    {t(
                                        "TuniLoc agit en tant qu'intermediaire et ne peut etre tenu responsable des litiges entre proprietaires et locataires. Nous ne garantissons pas l'exactitude des annonces publiees par les utilisateurs.",
                                        "TuniLoc acts as an intermediary and cannot be held liable for disputes between property owners and tenants. We do not guarantee the accuracy of listings posted by users.",
                                        "تعمل TuniLoc كوسيط ولا يمكن تحميلها المسؤولية عن النزاعات بين أصحاب العقارات والمستأجرين. نحن لا نضمن دقة الإعلانات المنشورة من قبل المستخدمين."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("10. Resiliation", "10. Termination", "10. الإنهاء")}
                                </h2>
                                <p>
                                    {t(
                                        "Nous nous reservons le droit de suspendre ou de resilier votre compte en cas de violation des presentes conditions, sans preavis ni remboursement.",
                                        "We reserve the right to suspend or terminate your account in case of violation of these terms, without notice or refund.",
                                        "نحتفظ بالحق في تعليق أو إنهاء حسابك في حالة انتهاك هذه الشروط، دون إشعار أو استرداد."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("11. Modifications des conditions", "11. Changes to Terms", "11. تعديلات الشروط")}
                                </h2>
                                <p>
                                    {t(
                                        "Nous pouvons modifier ces conditions a tout moment. Les modifications entrent en vigueur des leur publication sur la plateforme. Votre utilisation continue du service constitue votre acceptation des nouvelles conditions.",
                                        "We may modify these terms at any time. Changes take effect upon publication on the platform. Your continued use of the service constitutes acceptance of the new terms.",
                                        "يمكننا تعديل هذه الشروط في أي وقت. تدخل التعديلات حيز التنفيذ عند نشرها على المنصة. استمرار استخدامك للخدمة يشكل قبولك للشروط الجديدة."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("12. Loi applicable", "12. Applicable Law", "12. القانون المعمول به")}
                                </h2>
                                <p>
                                    {t(
                                        "Les presentes conditions sont regies par les lois de la Republique Tunisienne. Tout litige sera soumis a la competence exclusive des tribunaux de Tunis.",
                                        "These terms are governed by the laws of the Republic of Tunisia. Any dispute shall be subject to the exclusive jurisdiction of the courts of Tunis.",
                                        "تخضع هذه الشروط لقوانين الجمهورية التونسية. يخضع أي نزاع للاختصاص الحصري لمحاكم تونس."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("13. Contact", "13. Contact", "13. الاتصال")}
                                </h2>
                                <p>
                                    {t(
                                        "Pour toute question concernant ces conditions d'utilisation, contactez-nous :",
                                        "For any questions regarding these terms of service, contact us:",
                                        "لأي استفسارات حول شروط الاستخدام هذه، تواصلوا معنا:"
                                    )}
                                </p>
                                <div className="contact-info mt-3 p-3 bg-light rounded">
                                    <p className="mb-2">
                                        <i className="bi bi-envelope me-2"></i>
                                        <strong>Email:</strong> yassine.charcheri@gmail.com
                                    </p>
                                    <p className="mb-2">
                                        <i className="bi bi-telephone me-2"></i>
                                        <strong>{t("Telephone", "Phone", "الهاتف")}:</strong> +216 92 037 668
                                    </p>
                                    <p className="mb-0">
                                        <i className="bi bi-geo-alt me-2"></i>
                                        <strong>{t("Adresse", "Address", "العنوان")}:</strong> {t("Tunis, Tunisie", "Tunis, Tunisia", "تونس، تونس")}
                                    </p>
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TermsOfServicePage;
