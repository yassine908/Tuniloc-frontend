import React, { useState } from "react";
import { useLanguage } from "../../common/Language/LanguageContext";

function DataDeletionPage() {
    const { t } = useLanguage();
    const [email, setEmail] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        // In production, this would send a request to your backend
        setSubmitted(true);
    };

    return (
        <div className="privacy-policy-page py-5">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-10">
                        <div className="policy-content bg-white p-4 p-md-5 rounded-4 shadow-sm">
                            <h1 className="text-center mb-4">
                                <i className="bi bi-trash3 me-2"></i>
                                {t("Suppression des Donnees", "Data Deletion", "حذف البيانات")}
                            </h1>

                            <p className="text-muted text-center mb-5">
                                {t(
                                    "Conformement au RGPD et aux politiques de Facebook",
                                    "In compliance with GDPR and Facebook policies",
                                    "وفقا للائحة العامة لحماية البيانات وسياسات فيسبوك"
                                )}
                            </p>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("Vos droits", "Your Rights", "حقوقك")}
                                </h2>
                                <p>
                                    {t(
                                        "Vous avez le droit de demander la suppression de toutes les donnees personnelles que nous avons collectees via votre utilisation de TuniLoc, y compris les donnees obtenues via la connexion Facebook.",
                                        "You have the right to request deletion of all personal data we have collected through your use of TuniLoc, including data obtained via Facebook Login.",
                                        "لديك الحق في طلب حذف جميع البيانات الشخصية التي جمعناها من خلال استخدامك لـ TuniLoc، بما في ذلك البيانات التي تم الحصول عليها عبر تسجيل الدخول بفيسبوك."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("Donnees concernees", "Data Affected", "البيانات المعنية")}
                                </h2>
                                <p>{t("La suppression inclut :", "Deletion includes:", "يشمل الحذف:")}</p>
                                <ul>
                                    <li>{t("Informations de profil (nom, email, photo)", "Profile information (name, email, photo)", "معلومات الملف الشخصي (الاسم، البريد الإلكتروني، الصورة)")}</li>
                                    <li>{t("Historique des reservations", "Booking history", "سجل الحجوزات")}</li>
                                    <li>{t("Favoris et preferences", "Favorites and preferences", "المفضلات والتفضيلات")}</li>
                                    <li>{t("Messages et communications", "Messages and communications", "الرسائل والاتصالات")}</li>
                                    <li>{t("Donnees de connexion Facebook", "Facebook login data", "بيانات تسجيل الدخول بفيسبوك")}</li>
                                </ul>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("Comment demander la suppression", "How to Request Deletion", "كيفية طلب الحذف")}
                                </h2>

                                <div className="mb-4">
                                    <h5>{t("Option 1 : Depuis votre compte", "Option 1: From your account", "الخيار 1: من حسابك")}</h5>
                                    <ol>
                                        <li>{t("Connectez-vous a votre compte TuniLoc", "Log in to your TuniLoc account", "سجل الدخول إلى حسابك في TuniLoc")}</li>
                                        <li>{t("Allez dans Parametres > Confidentialite", "Go to Settings > Privacy", "انتقل إلى الإعدادات > الخصوصية")}</li>
                                        <li>{t("Cliquez sur 'Supprimer mon compte'", "Click 'Delete my account'", "انقر على 'حذف حسابي'")}</li>
                                        <li>{t("Confirmez votre demande", "Confirm your request", "أكد طلبك")}</li>
                                    </ol>
                                </div>

                                <div className="mb-4">
                                    <h5>{t("Option 2 : Par email", "Option 2: By email", "الخيار 2: عبر البريد الإلكتروني")}</h5>
                                    <p>
                                        {t(
                                            "Envoyez un email a yassine.charcheri@gmail.com avec le sujet 'Demande de suppression de donnees' en incluant :",
                                            "Send an email to yassine.charcheri@gmail.com with the subject 'Data Deletion Request' including:",
                                            "أرسل بريدا إلكترونيا إلى yassine.charcheri@gmail.com بعنوان 'طلب حذف البيانات' مع تضمين:"
                                        )}
                                    </p>
                                    <ul>
                                        <li>{t("Votre adresse email associee au compte", "Your email address associated with the account", "عنوان بريدك الإلكتروني المرتبط بالحساب")}</li>
                                        <li>{t("Une piece d'identite pour verification", "ID for verification", "هوية للتحقق")}</li>
                                    </ul>
                                </div>

                                <div>
                                    <h5>{t("Option 3 : Formulaire ci-dessous", "Option 3: Form below", "الخيار 3: النموذج أدناه")}</h5>
                                </div>
                            </section>

                            {!submitted ? (
                                <section className="mb-4">
                                    <div className="bg-light p-4 rounded-3">
                                        <h2 className="h4 mb-3">
                                            {t("Formulaire de demande", "Request Form", "نموذج الطلب")}
                                        </h2>
                                        <form onSubmit={handleSubmit}>
                                            <div className="mb-3">
                                                <label className="form-label fw-semibold">
                                                    {t("Email associe a votre compte", "Email associated with your account", "البريد الإلكتروني المرتبط بحسابك")}
                                                </label>
                                                <input
                                                    type="email"
                                                    className="form-control"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    placeholder={t("votre@email.com", "your@email.com", "your@email.com")}
                                                    required
                                                />
                                            </div>
                                            <button type="submit" className="btn btn-danger">
                                                <i className="bi bi-trash3 me-2"></i>
                                                {t("Demander la suppression", "Request Deletion", "طلب الحذف")}
                                            </button>
                                        </form>
                                    </div>
                                </section>
                            ) : (
                                <section className="mb-4">
                                    <div className="alert alert-success d-flex align-items-center">
                                        <i className="bi bi-check-circle-fill me-3 fs-4"></i>
                                        <div>
                                            <strong>{t("Demande recue !", "Request received!", "تم استلام الطلب!")}</strong>
                                            <p className="mb-0 mt-1">
                                                {t(
                                                    "Nous traiterons votre demande dans un delai de 30 jours. Vous recevrez une confirmation par email.",
                                                    "We will process your request within 30 days. You will receive a confirmation by email.",
                                                    "سنقوم بمعالجة طلبك في غضون 30 يوما. ستتلقى تأكيدا عبر البريد الإلكتروني."
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </section>
                            )}

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("Delai de traitement", "Processing Time", "وقت المعالجة")}
                                </h2>
                                <p>
                                    {t(
                                        "Votre demande sera traitee dans un delai maximum de 30 jours. Une fois la suppression effectuee, vous recevrez une confirmation par email. Notez que certaines donnees peuvent etre conservees pour des raisons legales (facturation, prevention de la fraude).",
                                        "Your request will be processed within a maximum of 30 days. Once deletion is complete, you will receive a confirmation by email. Note that some data may be retained for legal reasons (billing, fraud prevention).",
                                        "ستتم معالجة طلبك في غضون 30 يوما كحد أقصى. بمجرد اكتمال الحذف، ستتلقى تأكيدا عبر البريد الإلكتروني. لاحظ أنه قد يتم الاحتفاظ ببعض البيانات لأسباب قانونية (الفوترة، منع الاحتيال)."
                                    )}
                                </p>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("Suppression via Facebook", "Deletion via Facebook", "الحذف عبر فيسبوك")}
                                </h2>
                                <p>
                                    {t(
                                        "Vous pouvez egalement supprimer l'acces de TuniLoc a vos donnees Facebook directement depuis les parametres de votre compte Facebook :",
                                        "You can also remove TuniLoc's access to your Facebook data directly from your Facebook account settings:",
                                        "يمكنك أيضا إزالة وصول TuniLoc إلى بيانات فيسبوك الخاصة بك مباشرة من إعدادات حساب فيسبوك:"
                                    )}
                                </p>
                                <ol>
                                    <li>{t("Allez sur Facebook > Parametres > Applications et sites web", "Go to Facebook > Settings > Apps and Websites", "انتقل إلى فيسبوك > الإعدادات > التطبيقات والمواقع")}</li>
                                    <li>{t("Trouvez TuniLoc dans la liste", "Find TuniLoc in the list", "ابحث عن TuniLoc في القائمة")}</li>
                                    <li>{t("Cliquez sur 'Supprimer'", "Click 'Remove'", "انقر على 'إزالة'")}</li>
                                </ol>
                            </section>

                            <section className="mb-4">
                                <h2 className="h4 mb-3">
                                    {t("Contact", "Contact", "الاتصال")}
                                </h2>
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

export default DataDeletionPage;
