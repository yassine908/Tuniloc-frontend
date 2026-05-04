import React from "react";
import { useLanguage } from "../../common/Language/LanguageContext";

function PrivacyPolicyPage() {
    const { t } = useLanguage();

    return (
        <div className="privacy-policy-page py-5">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-10">
                        <div className="policy-content bg-white p-4 p-md-5 rounded-4 shadow-sm">
                            <h1 className="text-center mb-4">
                                <i className="bi bi-shield-check me-2"></i>
                                {t("Politique de Confidentialite", "Privacy Policy", "سياسة الخصوصية")}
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
                                    {t("1. Introduction", "1. Introduction", "1. مقدمة")}
                                </h2>
                                <p>
                                    {t(
                                        "Bienvenue sur TuniLoc. Nous nous engageons a proteger votre vie privee et vos donnees personnelles. Cette politique de confidentialite explique comment nous collectons, utilisons, stockons et protegeons vos informations lorsque vous utilisez notre plateforme de location immobiliere.",
                                        "Welcome to TuniLoc. We are committed to protecting your privacy and personal data. This privacy policy explains how we collect, use, store, and protect your information when you use our property rental platform.",
                                        "مرحبا بكم في TuniLoc. نحن ملتزمون بحماية خصوصيتكم وبياناتكم الشخصية. توضح سياسة الخصوصية هذه كيفية جمع واستخدام وتخزين وحماية معلوماتكم عند استخدام منصتنا للايجار العقاري."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("2. Donnees collectees", "2. Data We Collect", "2. البيانات التي نجمعها")}
                                </h2>
                                <p>{t("Nous collectons les types de donnees suivants :", "We collect the following types of data:", "نجمع الانواع التالية من البيانات:")}</p>
                                <ul>
                                    <li>
                                        <strong>{t("Informations d'identification", "Identification Information", "معلومات التعريف")}</strong>:
                                        {t(" nom, prenom, adresse email, numero de telephone", " name, surname, email address, phone number", " الاسم، اللقب، البريد الإلكتروني، رقم الهاتف")}
                                    </li>
                                    <li>
                                        <strong>{t("Informations de compte", "Account Information", "معلومات الحساب")}</strong>:
                                        {t(" identifiants de connexion, preferences utilisateur", " login credentials, user preferences", " بيانات الدخول، تفضيلات المستخدم")}
                                    </li>
                                    <li>
                                        <strong>{t("Donnees de localisation", "Location Data", "بيانات الموقع")}</strong>:
                                        {t(" adresses des proprietes, zones de recherche preferees", " property addresses, preferred search areas", " عناوين العقارات، مناطق البحث المفضلة")}
                                    </li>
                                    <li>
                                        <strong>{t("Donnees d'utilisation", "Usage Data", "بيانات الاستخدام")}</strong>:
                                        {t(" interactions avec la plateforme, historique de recherche, reservations", " platform interactions, search history, reservations", " التفاعل مع المنصة، سجل البحث، الحجوزات")}
                                    </li>
                                    <li>
                                        <strong>{t("Donnees de connexion sociale", "Social Login Data", "بيانات تسجيل الدخول الاجتماعي")}</strong>:
                                        {t(" si vous utilisez Facebook ou Google pour vous connecter, nous recevons votre email et informations de profil public", " if you use Facebook or Google to sign in, we receive your email and public profile information", " إذا استخدمت Facebook أو Google للدخول، نتلقى بريدك الإلكتروني ومعلومات ملفك الشخصي العام")}
                                    </li>
                                </ul>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("3. Comment nous utilisons vos donnees", "3. How We Use Your Data", "3. كيف نستخدم بياناتكم")}
                                </h2>
                                <p>{t("Vos donnees sont utilisees pour :", "Your data is used to:", "تستخدم بياناتكم من اجل:")}</p>
                                <ul>
                                    <li>{t("Gerer votre compte et authentification", "Manage your account and authentication", "ادارة حسابكم والمصادقة")}</li>
                                    <li>{t("Faciliter les reservations et la communication entre locataires et proprietaires", "Facilitate bookings and communication between tenants and property owners", "تسهيل الحجوزات والتواصل بين المستاجرين واصحاب العقارات")}</li>
                                    <li>{t("Ameliorer nos services et personnaliser votre experience", "Improve our services and personalize your experience", "تحسين خدماتنا وتخصيص تجربتكم")}</li>
                                    <li>{t("Vous envoyer des notifications importantes concernant vos reservations", "Send you important notifications regarding your bookings", "ارسال اشعارات مهمة بخصوص حجوزاتكم")}</li>
                                    <li>{t("Assurer la securite de la plateforme", "Ensure platform security", "ضمان امان المنصة")}</li>
                                </ul>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("4. Partage des donnees", "4. Data Sharing", "4. مشاركة البيانات")}
                                </h2>
                                <p>
                                    {t(
                                        "Nous ne vendons jamais vos donnees personnelles. Nous pouvons partager vos informations avec :",
                                        "We never sell your personal data. We may share your information with:",
                                        "نحن لا نبيع بياناتكم الشخصية ابدا. قد نشارك معلوماتكم مع:"
                                    )}
                                </p>
                                <ul>
                                    <li>{t("Les proprietaires/locataires dans le cadre d'une reservation", "Property owners/tenants as part of a booking", "اصحاب العقارات/المستاجرين في اطار الحجز")}</li>
                                    <li>{t("Les prestataires de services (paiement, hebergement)", "Service providers (payment, hosting)", "مقدمي الخدمات (الدفع، الاستضافة)")}</li>
                                    <li>{t("Les autorites competentes si requis par la loi", "Competent authorities if required by law", "السلطات المختصة إذا اقتضى القانون")}</li>
                                </ul>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("5. Protection des donnees", "5. Data Protection", "5. حماية البيانات")}
                                </h2>
                                <p>
                                    {t(
                                        "Nous mettons en oeuvre des mesures de securite techniques et organisationnelles pour proteger vos donnees, notamment le chiffrement SSL, le stockage securise et l'acces limite aux donnees personnelles.",
                                        "We implement technical and organizational security measures to protect your data, including SSL encryption, secure storage, and limited access to personal data.",
                                        "ننفذ تدابير امنية تقنية وتنظيمية لحماية بياناتكم، بما في ذلك تشفير SSL والتخزين الامن والوصول المحدود للبيانات الشخصية."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("6. Vos droits", "6. Your Rights", "6. حقوقكم")}
                                </h2>
                                <p>{t("Vous avez le droit de :", "You have the right to:", "لديكم الحق في:")}</p>
                                <ul>
                                    <li>{t("Acceder a vos donnees personnelles", "Access your personal data", "الوصول الى بياناتكم الشخصية")}</li>
                                    <li>{t("Corriger vos donnees inexactes", "Correct inaccurate data", "تصحيح البيانات غير الدقيقة")}</li>
                                    <li>{t("Demander la suppression de vos donnees", "Request deletion of your data", "طلب حذف بياناتكم")}</li>
                                    <li>{t("Retirer votre consentement a tout moment", "Withdraw your consent at any time", "سحب موافقتكم في اي وقت")}</li>
                                    <li>{t("Supprimer votre compte", "Delete your account", "حذف حسابكم")}</li>
                                </ul>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("7. Cookies", "7. Cookies", "7. ملفات تعريف الارتباط")}
                                </h2>
                                <p>
                                    {t(
                                        "Nous utilisons des cookies pour ameliorer votre experience de navigation, memoriser vos preferences et analyser l'utilisation de notre site. Vous pouvez gerer vos preferences de cookies dans les parametres de votre navigateur.",
                                        "We use cookies to improve your browsing experience, remember your preferences, and analyze site usage. You can manage your cookie preferences in your browser settings.",
                                        "نستخدم ملفات تعريف الارتباط لتحسين تجربة التصفح وتذكر تفضيلاتكم وتحليل استخدام الموقع. يمكنكم إدارة تفضيلات ملفات تعريف الارتباط في إعدادات المتصفح."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("8. Conservation des donnees", "8. Data Retention", "8. الاحتفاظ بالبيانات")}
                                </h2>
                                <p>
                                    {t(
                                        "Nous conservons vos donnees aussi longtemps que votre compte est actif ou selon les obligations legales. Vous pouvez demander la suppression de votre compte et de vos donnees a tout moment.",
                                        "We retain your data as long as your account is active or as required by legal obligations. You can request deletion of your account and data at any time.",
                                        "نحتفظ ببياناتكم طالما حسابكم نشط أو حسب المتطلبات القانونية. يمكنكم طلب حذف حسابكم وبياناتكم في أي وقت."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("9. Modifications", "9. Changes", "9. التعديلات")}
                                </h2>
                                <p>
                                    {t(
                                        "Nous pouvons mettre a jour cette politique de temps en temps. Nous vous informerons de tout changement important par email ou via une notification sur notre plateforme.",
                                        "We may update this policy from time to time. We will notify you of any significant changes by email or through a notification on our platform.",
                                        "قد نقوم بتحديث هذه السياسة من وقت لاخر. سنعلمكم باي تغييرات مهمة عبر البريد الإلكتروني أو من خلال إشعار على منصتنا."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("10. Contact", "10. Contact", "10. الاتصال")}
                                </h2>
                                <p>
                                    {t(
                                        "Pour toute question concernant cette politique de confidentialite ou vos donnees personnelles, contactez-nous :",
                                        "For any questions regarding this privacy policy or your personal data, contact us:",
                                        "لاي استفسارات حول سياسة الخصوصية هذه أو بياناتكم الشخصية، تواصلوا معنا:"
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

export default PrivacyPolicyPage;
