import React, { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "@toast";
import {
  httpGet,
  httpPost,
  httpDelete,
} from "../../../common/http";
import { signedUpload } from "../../../common/cloudinary";
import { useLanguage } from "../../../common/Language/LanguageContext";
import "./PartnerRequestFlow.css";

/* ─── Composants externes (pas dans le render) ───────────────────── */
const StepCircle = ({ s, step }) => {
  const done = step > s.num;
  const active = step === s.num;
  return (
    <div
      className={`tl-step${active ? " tl-step--active" : ""}${done ? " tl-step--done" : ""}`}
    >
      <div className="tl-step__circle">
        {done ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            width="16"
            height="16"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : (
          s.num
        )}
      </div>
      <span className="tl-step__label">{s.label}</span>
    </div>
  );
};

const FileUpload = ({
  type,
  file,
  preview,
  refEl,
  error,
  onFileChange,
  onRemove,
  t,
}) => (
  <div>
    {!file ? (
      <label className={`tl-upload${error ? " tl-upload--error" : ""}`}>
        <input
          ref={refEl}
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          hidden
          onChange={(e) => onFileChange(e, type)}
        />
        <div className="tl-upload__content">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            width="32"
            height="32"
            style={{ color: "var(--c-muted)" }}
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <span className="tl-upload__text">
            {type === "cin"
              ? t(
                  "Photo du CIN (recto/verso)",
                  "CIN photo (front/back)",
                  "صورة بطاقة الهوية (الوجه/الظهر)",
                )
              : t("Contrat de propriete", "Property contract", "عقد الملكية")}
          </span>
          <span className="tl-upload__hint">
            {t(
              "JPG, PNG ou PDF - max 5 Mo",
              "JPG, PNG or PDF - max 5 MB",
              "JPG او PNG او PDF - الحد الاقصى 5MB",
            )}
          </span>
        </div>
      </label>
    ) : (
      <div className="tl-file-preview">
        {preview ? (
          <img
            className="tl-file-preview__img"
            src={preview}
            alt={t("Apercu", "Preview", "معاينة")}
          />
        ) : (
          <div className="tl-file-preview__pdf">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              width="20"
              height="20"
              style={{ color: "var(--c-red)" }}
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            {file.name}
          </div>
        )}
        <button
          className="tl-file-preview__remove"
          onClick={() => onRemove(type)}
        >
          ×
        </button>
      </div>
    )}
    {error && <span className="tl-field__error">⚠ {error}</span>}
  </div>
);

const initForm = { full_name: "", cin_number: "", phone: "", address: "" };
const initErrors = {};

const PartnerRequestFlow = () => {
  const navigate = useNavigate();
  const { darkMode } = useOutletContext?.() || {};
  const { t } = useLanguage();

  const STEPS = [
    { num: 1, label: t("Informations", "Information", "المعلومات") },
    { num: 2, label: t("Documents", "Documents", "المستندات") },
    { num: 3, label: t("Recapitulatif", "Summary", "الملخص") },
  ];

  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [existingRequest, setExistingRequest] = useState(null);
  const [loadingRequest, setLoadingRequest] = useState(true);

  const [form, setForm] = useState(initForm);
  const [errors, setErrors] = useState(initErrors);

  const [cinFile, setCinFile] = useState(null);
  const [cinPreview, setCinPreview] = useState(null);
  const [contractFile, setContractFile] = useState(null);
  const [contractPreview, setContractPreview] = useState(null);
  const [fileErrors, setFileErrors] = useState({});

  const [submitting, setSubmitting] = useState(false);

  const cinRef = useRef();
  const contractRef = useRef();

  // Charger la demande existante
  useEffect(() => {
    const check = async () => {
      setLoadingRequest(true);
      try {
        const res = await httpGet(`client/partner-request`);
        if (res.ok) {
          const data = await res.json();
          if (data.data) setExistingRequest(data.data);
        }
      } catch {
        /* ignore existing request check */
      }
      setLoadingRequest(false);
    };
    check();
  }, []);

  // Validation étape 1
  const validateStep1 = () => {
    const e = {};
    if (!form.full_name.trim())
      e.full_name = t(
        "Le nom complet est requis.",
        "Full name is required.",
        "الاسم الكامل مطلوب.",
      );
    if (!form.cin_number.trim())
      e.cin_number = t(
        "Le numero CIN est requis.",
        "CIN number is required.",
        "رقم بطاقة الهوية مطلوب.",
      );
    else if (!/^\d{8}$/.test(form.cin_number))
      e.cin_number = t(
        "Le CIN doit contenir exactement 8 chiffres.",
        "CIN must contain exactly 8 digits.",
        "يجب ان يحتوي رقم الهوية على 8 ارقام.",
      );
    if (!form.phone.trim())
      e.phone = t(
        "Le numero de telephone est requis.",
        "Phone number is required.",
        "رقم الهاتف مطلوب.",
      );
    else if (!/^(\+216)?[0-9]{8}$/.test(form.phone.replace(/\s/g, "")))
      e.phone = t(
        "Numero de telephone tunisien invalide.",
        "Invalid Tunisian phone number.",
        "رقم الهاتف التونسي غير صالح.",
      );
    if (!form.address.trim())
      e.address = t(
        "L'adresse est requise.",
        "Address is required.",
        "العنوان مطلوب.",
      );
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Validation étape 2
  const validateStep2 = () => {
    const e = {};
    if (!cinFile)
      e.cin = t(
        "La photo du CIN est requise.",
        "CIN photo is required.",
        "صورة بطاقة الهوية مطلوبة.",
      );
    if (!contractFile)
      e.contract = t(
        "Le contrat est requis.",
        "Contract is required.",
        "العقد مطلوب.",
      );
    setFileErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowed.includes(file.type)) {
      toast.error(
        t(
          "Format non supporte. Utilisez JPG, PNG ou PDF.",
          "Unsupported format. Use JPG, PNG, or PDF.",
          "صيغة غير مدعومة. استخدم JPG او PNG او PDF.",
        ),
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(
        t(
          "Fichier trop volumineux (max 5 Mo).",
          "File too large (max 5 MB).",
          "الملف كبير جدا (الحد الاقصى 5MB).",
        ),
      );
      return;
    }
    const preview = file.type.startsWith("image/")
      ? URL.createObjectURL(file)
      : null;
    if (type === "cin") {
      setCinFile(file);
      setCinPreview(preview);
      setFileErrors((p) => ({ ...p, cin: undefined }));
    } else {
      setContractFile(file);
      setContractPreview(preview);
      setFileErrors((p) => ({ ...p, contract: undefined }));
    }
  };

  const handleRemoveFile = useCallback((type) => {
    if (type === "cin") {
      setCinFile(null);
      setCinPreview(null);
    } else {
      setContractFile(null);
      setContractPreview(null);
    }
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await httpPost(`client/partner-request`, form);
      const data = await res.json().catch(() => ({}));
      if (!res.ok && res.status !== 409) {
        throw new Error(
          data.message ||
            t(
              "Erreur lors de la creation",
              "Error while creating request",
              "حدث خطا اثناء انشاء الطلب",
            ),
        );
      }

      // 2 — Uploader documents (Cloudinary signed direct upload, then register)
      const uploadDoc = async (file, type) => {
        const asset = await signedUpload(file, "document");
        const docRes = await httpPost(`client/partner-request/documents`, {
          public_id: asset.public_id,
          type,
        });
        if (!docRes.ok) {
          const docData = await docRes.json().catch(() => ({}));
          throw new Error(
            docData.message ||
              t(
                "Erreur lors de l'enregistrement du document",
                "Error registering document",
                "خطأ في حفظ المستند",
              ),
          );
        }
      };

      if (cinFile) await uploadDoc(cinFile, "cin");
      if (contractFile) await uploadDoc(contractFile, "contract");

      setSubmitted(true);
      toast.success(
        t(
          "Demande envoyee avec succes !",
          "Request sent successfully!",
          "تم ارسال الطلب بنجاح!",
        ),
      );
    } catch (err) {
      toast.error(
        err.message ||
          t("Une erreur est survenue.", "An error occurred.", "حدث خطا."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        t(
          "Voulez-vous vraiment supprimer votre demande ?",
          "Do you really want to delete your request?",
          "هل تريد حقا حذف طلبك؟",
        ),
      )
    )
      return;
    try {
      await httpDelete(`client/partner-request`);
      setExistingRequest(null);
      toast.success(
        t("Demande supprimee.", "Request deleted.", "تم حذف الطلب."),
      );
    } catch {
      toast.error(
        t(
          "Impossible de supprimer la demande.",
          "Unable to delete the request.",
          "تعذر حذف الطلب.",
        ),
      );
    }
  };

  // ── Écran de succès ──
  if (submitted) {
    return (
      <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>
        <div className="tl-card">
          <div className="tl-partner-success">
            <span className="tl-partner-success__icon">🎉</span>
            <h2 className="tl-partner-success__title">
              {t("Demande envoyee !", "Request sent!", "تم ارسال الطلب!")}
            </h2>
            <p className="tl-partner-success__sub">
              {t(
                "Votre demande de partenariat a ete soumise avec succes. Notre equipe l'examinera sous 48h et vous contactera par e-mail pour vous informer de la decision.",
                "Your partnership request has been submitted successfully. Our team will review it within 48 hours and contact you by email with the decision.",
                "تم ارسال طلب الشراكة بنجاح. سيقوم فريقنا بمراجعته خلال 48 ساعة وسيتم التواصل معك عبر البريد الالكتروني.",
              )}
            </p>
            <span className="tl-partner-success__security">
              🔒{" "}
              {t(
                "Vos documents sont traites de maniere confidentielle.",
                "Your documents are handled confidentially.",
                "يتم التعامل مع مستنداتك بسرية.",
              )}
            </span>
            <button
              className="tl-btn tl-btn--primary tl-btn--lg"
              onClick={() => navigate("/client/clienthomepage")}
            >
              {t("Retour a l'accueil", "Back to home", "العودة الى الرئيسية")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Demande existante ──
  if (!loadingRequest && existingRequest) {
    const STATUS_MAP = {
      pending: {
        label: t("En attente", "Pending", "قيد الانتظار"),
        color: "#f59e0b",
        bg: "rgba(245,158,11,.1)",
        msg: "pending",
      },
      approved: {
        label: t("Approuvee", "Approved", "موافق عليها"),
        color: "#10b981",
        bg: "rgba(16,185,129,.1)",
        msg: "success",
      },
      rejected: {
        label: t("Rejetee", "Rejected", "مرفوضة"),
        color: "#ef4444",
        bg: "rgba(239,68,68,.1)",
        msg: "danger",
      },
    };
    const cfg = STATUS_MAP[existingRequest.status] || STATUS_MAP.pending;

    return (
      <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>
        <div className="tl-page-header">
          <div>
            <h1 className="tl-page-title">
              🤝{" "}
              {t(
                "Demande de Partenariat",
                "Partnership Request",
                "طلب الشراكة",
              )}
            </h1>
            <p className="tl-page-sub">
              {t(
                "Suivez l'etat de votre demande",
                "Track the status of your request",
                "تابع حالة طلبك",
              )}
            </p>
          </div>
        </div>
        <div className="tl-card">
          <div className="tl-partner-status__header">
            <h3 className="tl-partner-status__title">
              {t("Votre Demande", "Your Request", "طلبك")}
            </h3>
            <span
              className="tl-badge"
              style={{ background: cfg.bg, color: cfg.color }}
            >
              {cfg.label}
            </span>
          </div>

          {/* Message selon statut */}
          {existingRequest.status === "pending" && (
            <div className="tl-partner-status__msg tl-partner-status__msg--info">
              ⏳{" "}
              {t(
                "Votre demande est en cours d'examen. Nous reviendrons vers vous sous 48h ouvrables.",
                "Your request is under review. We will get back to you within 48 business hours.",
                "طلبك قيد المراجعة. سنعود اليك خلال 48 ساعة عمل.",
              )}
            </div>
          )}
          {existingRequest.status === "approved" && (
            <div className="tl-partner-status__msg tl-partner-status__msg--success">
              🎊{" "}
              {t(
                "Felicitations ! Votre demande a ete approuvee. Vous etes maintenant partenaire TuniLoc.",
                "Congratulations! Your request has been approved. You are now a TuniLoc partner.",
                "تهانينا! تمت الموافقة على طلبك. انت الان شريك TuniLoc.",
              )}
            </div>
          )}
          {existingRequest.status === "rejected" && (
            <div className="tl-partner-status__msg tl-partner-status__msg--danger">
              ❌{" "}
              {t(
                "Votre demande a ete refusee.",
                "Your request was rejected.",
                "تم رفض طلبك.",
              )}
              {existingRequest.admin_note &&
                ` ${t("Motif", "Reason", "السبب")} : ${existingRequest.admin_note}`}
            </div>
          )}

          {/* Détails */}
          {[
            [
              t("Nom complet", "Full name", "الاسم الكامل"),
              existingRequest.full_name,
            ],
            [
              t("Numero CIN", "CIN number", "رقم الهوية"),
              existingRequest.cin_number,
            ],
            [t("Telephone", "Phone", "الهاتف"), existingRequest.phone],
            [t("Adresse", "Address", "العنوان"), existingRequest.address],
          ].map(([label, value]) => (
            <div key={label} className="tl-partner-status__row">
              <span className="tl-partner-status__row-label">{label}</span>
              <span className="tl-partner-status__row-value">{value}</span>
            </div>
          ))}

          {/* Documents */}
          {existingRequest.documents?.length > 0 && (
            <>
              <p
                style={{
                  fontWeight: 800,
                  fontSize: ".875rem",
                  color: "var(--c-text)",
                  margin: "1rem 0 .625rem",
                }}
              >
                📎{" "}
                {t(
                  "Documents soumis",
                  "Submitted documents",
                  "المستندات المرسلة",
                )}
              </p>
              {existingRequest.documents.map((doc) => (
                <div key={doc.id} className="tl-partner-status__doc-item">
                  📄{" "}
                  {doc.type === "cin"
                    ? t("Photo CIN", "CIN photo", "صورة الهوية")
                    : t("Contrat", "Contract", "العقد")}{" "}
                  — {doc.file_name || t("Document", "Document", "مستند")}
                </div>
              ))}
            </>
          )}

          {/* Actions */}
          {existingRequest.status !== "approved" && (
            <div
              style={{ display: "flex", gap: ".875rem", marginTop: "1.5rem" }}
            >
              <button className="tl-btn tl-btn--danger" onClick={handleDelete}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  width="14"
                  height="14"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                </svg>
                {t("Supprimer la demande", "Delete request", "حذف الطلب")}
              </button>
              <button
                className="tl-btn tl-btn--ghost"
                onClick={() => navigate("/client/clienthomepage")}
              >
                {t("Retour a l'accueil", "Back to home", "العودة الى الرئيسية")}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>
      {/* En-tête */}
      <div className="tl-page-header">
        <div>
          <h1 className="tl-page-title">
            🤝 {t("Devenir Partenaire", "Become a Partner", "كن شريكا")}
          </h1>
          <p className="tl-page-sub">
            {t(
              "Soumettez votre demande en 3 etapes simples",
              "Submit your request in 3 simple steps",
              "ارسل طلبك في 3 خطوات بسيطة",
            )}
          </p>
        </div>
      </div>

      {/* ── Barre d'étapes ── */}
      <div className="tl-steps-bar">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.num}>
            <StepCircle s={s} step={step} />
            {i < STEPS.length - 1 && (
              <div
                className={`tl-step__line${step > s.num ? " tl-step__line--done" : ""}`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="tl-card">
        {/* ── Étape 1 — Informations ── */}
        {step === 1 && (
          <div className="tl-step-content">
            <h2 className="tl-step-content__title">
              {t(
                "Vos informations personnelles",
                "Your personal information",
                "معلوماتك الشخصية",
              )}
            </h2>
            <p className="tl-step-content__sub">
              {t(
                "Renseignez vos informations pour creer votre profil partenaire.",
                "Fill in your information to create your partner profile.",
                "املأ معلوماتك لإنشاء ملف الشريك.",
              )}
            </p>
            <div className="tl-partner-form-grid">
              {[
                {
                  key: "full_name",
                  label: t("Nom complet", "Full name", "الاسم الكامل"),
                  placeholder: "Mohamed Ben Ali",
                  type: "text",
                  full: false,
                },
                {
                  key: "cin_number",
                  label: t("Numero CIN", "CIN number", "رقم الهوية"),
                  placeholder: "12345678",
                  type: "text",
                  full: false,
                },
                {
                  key: "phone",
                  label: t("Telephone", "Phone", "الهاتف"),
                  placeholder: "+216 XX XXX XXX",
                  type: "tel",
                  full: false,
                },
              ].map((f) => (
                <div
                  key={f.key}
                  className={`tl-field${f.full ? " tl-field--full" : ""}`}
                >
                  <label className="tl-field__label">{f.label}</label>
                  <input
                    type={f.type}
                    className={`tl-input${errors[f.key] ? " tl-input--error" : ""}`}
                    placeholder={f.placeholder}
                    value={form[f.key]}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, [f.key]: e.target.value }))
                    }
                  />
                  {errors[f.key] && (
                    <span className="tl-field__error">{errors[f.key]}</span>
                  )}
                </div>
              ))}
              <div className="tl-field tl-field--full">
                <label className="tl-field__label">
                  {t("Adresse complete", "Full address", "العنوان الكامل")}
                </label>
                <textarea
                  className={`tl-input tl-input--textarea${errors.address ? " tl-input--error" : ""}`}
                  placeholder={t(
                    "Rue, Ville, Gouvernorat, Code postal",
                    "Street, City, Governorate, Postal code",
                    "الشارع، المدينة، الولاية، الرمز البريدي",
                  )}
                  value={form.address}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, address: e.target.value }))
                  }
                />
                {errors.address && (
                  <span className="tl-field__error">{errors.address}</span>
                )}
              </div>
            </div>
            <div className="tl-step-actions">
              <button
                className="tl-btn tl-btn--ghost"
                onClick={() => navigate(-1)}
              >
                {t("Annuler", "Cancel", "الغاء")}
              </button>
              <button
                className="tl-btn tl-btn--primary"
                onClick={() => {
                  if (validateStep1()) setStep(2);
                }}
              >
                {t("Suivant", "Next", "التالي")} →
              </button>
            </div>
          </div>
        )}

        {/* ── Étape 2 — Documents ── */}
        {step === 2 && (
          <div className="tl-step-content">
            <h2 className="tl-step-content__title">
              {t(
                "Vos documents justificatifs",
                "Your supporting documents",
                "مستنداتك الداعمة",
              )}
            </h2>
            <p className="tl-step-content__sub">
              {t(
                "Telechargez vos pieces justificatives pour valider votre identite.",
                "Upload supporting documents to verify your identity.",
                "حمّل المستندات الداعمة للتحقق من هويتك.",
              )}
            </p>
            <div className="tl-partner-form-grid">
              <div className="tl-field">
                <label className="tl-field__label">
                  📇 {t("Photo du CIN", "CIN photo", "صورة الهوية")}
                </label>
                <FileUpload
                  type="cin"
                  file={cinFile}
                  preview={cinPreview}
                  refEl={cinRef}
                  error={fileErrors.cin}
                  onFileChange={handleFileChange}
                  onRemove={handleRemoveFile}
                  t={t}
                />
              </div>
              <div className="tl-field">
                <label className="tl-field__label">
                  📄{" "}
                  {t(
                    "Contrat de propriete",
                    "Property contract",
                    "عقد الملكية",
                  )}
                </label>
                <FileUpload
                  type="contract"
                  file={contractFile}
                  preview={contractPreview}
                  refEl={contractRef}
                  error={fileErrors.contract}
                  onFileChange={handleFileChange}
                  onRemove={handleRemoveFile}
                  t={t}
                />
              </div>
            </div>
            <div className="tl-security-note">
              🔒{" "}
              {t(
                "Vos documents sont chiffres et traites de facon strictement confidentielle.",
                "Your documents are encrypted and handled strictly confidentially.",
                "مستنداتك مشفرة وتتم معالجتها بسرية تامة.",
              )}
            </div>
            <div className="tl-step-actions">
              <button
                className="tl-btn tl-btn--ghost"
                onClick={() => setStep(1)}
              >
                ← {t("Retour", "Back", "رجوع")}
              </button>
              <button
                className="tl-btn tl-btn--primary"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
              >
                {t("Verifier", "Review", "مراجعة")} →
              </button>
            </div>
          </div>
        )}

        {/* ── Étape 3 — Récapitulatif ── */}
        {step === 3 && (
          <div className="tl-step-content">
            <h2 className="tl-step-content__title">
              {t(
                "Recapitulatif de votre demande",
                "Summary of your request",
                "ملخص طلبك",
              )}
            </h2>
            <p className="tl-step-content__sub">
              {t(
                "Verifiez vos informations avant d'envoyer la demande.",
                "Check your information before sending the request.",
                "راجع معلوماتك قبل ارسال الطلب.",
              )}
            </p>

            <div className="tl-summary-block">
              <p className="tl-summary-block__title">
                👤{" "}
                {t(
                  "Informations personnelles",
                  "Personal information",
                  "المعلومات الشخصية",
                )}
              </p>
              {[
                [t("Nom complet", "Full name", "الاسم الكامل"), form.full_name],
                [t("Numero CIN", "CIN number", "رقم الهوية"), form.cin_number],
                [t("Telephone", "Phone", "الهاتف"), form.phone],
                [t("Adresse", "Address", "العنوان"), form.address],
              ].map(([label, value]) => (
                <div key={label} className="tl-summary-row">
                  <span className="tl-summary-row__label">{label}</span>
                  <span className="tl-summary-row__value">{value}</span>
                </div>
              ))}
            </div>

            <div className="tl-summary-block">
              <p className="tl-summary-block__title">
                📎{" "}
                {t(
                  "Documents soumis",
                  "Submitted documents",
                  "المستندات المرسلة",
                )}
              </p>
              <div className="tl-summary-row">
                <span className="tl-summary-row__label">
                  {t("Photo CIN", "CIN photo", "صورة الهوية")}
                </span>
                <span className="tl-summary-row__value">
                  {cinFile?.name || "—"}
                </span>
              </div>
              <div className="tl-summary-row">
                <span className="tl-summary-row__label">
                  {t("Contrat", "Contract", "العقد")}
                </span>
                <span className="tl-summary-row__value">
                  {contractFile?.name || "—"}
                </span>
              </div>
            </div>

            <div className="tl-security-note">
              🔒{" "}
              {t(
                "En soumettant, vous acceptez que vos donnees soient utilisees dans le cadre du partenariat TuniLoc.",
                "By submitting, you agree that your data will be used as part of the TuniLoc partnership process.",
                "بإرسال الطلب، فانك توافق على استخدام بياناتك ضمن إطار شراكة TuniLoc.",
              )}
            </div>

            <div className="tl-step-actions">
              <button
                className="tl-btn tl-btn--ghost"
                onClick={() => setStep(2)}
              >
                ← {t("Retour", "Back", "رجوع")}
              </button>
              <button
                className="tl-btn tl-btn--primary tl-btn--lg"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      width="16"
                      height="16"
                      style={{ animation: "tl-spin .8s linear infinite" }}
                    >
                      <line x1="12" y1="2" x2="12" y2="6" />
                      <line x1="12" y1="18" x2="12" y2="22" />
                    </svg>
                    {t("Envoi en cours...", "Sending...", "جار الارسال...")}
                  </>
                ) : (
                  `✅ ${t("Envoyer la demande", "Send request", "ارسال الطلب")}`
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PartnerRequestFlow;
