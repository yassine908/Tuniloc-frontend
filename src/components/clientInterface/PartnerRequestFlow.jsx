import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import { apiUrl, token } from "../common/http";
import "../../css/ClientInterface/PartnerRequestFlow.css";

const STEPS = [
  { num: 1, label: "Informations" },
  { num: 2, label: "Documents" },
  { num: 3, label: "Récapitulatif" },
];

const initForm = { full_name: "", cin_number: "", phone: "", address: "" };
const initErrors = {};

const PartnerRequestFlow = () => {
  const navigate = useNavigate();
  const { darkMode } = useOutletContext?.() || {};

  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [existingRequest, setExistingRequest] = useState(null);
  const [loadingRequest, setLoadingRequest] = useState(true);

  const [form, setForm] = useState(initForm);
  const [errors, setErrors] = useState(initErrors);

  const [cinFile, setCinFile]       = useState(null);
  const [cinPreview, setCinPreview] = useState(null);
  const [contractFile, setContractFile]       = useState(null);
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
        const res = await fetch(`${apiUrl}client/partner-request`, {
          headers: { Accept: "application/json", Authorization: "Bearer " + token() },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.data) setExistingRequest(data.data);
        }
      } catch {}
      setLoadingRequest(false);
    };
    check();
  }, []);

  // Validation étape 1
  const validateStep1 = () => {
    const e = {};
    if (!form.full_name.trim()) e.full_name = "Le nom complet est requis.";
    if (!form.cin_number.trim()) e.cin_number = "Le numéro CIN est requis.";
    else if (!/^\d{8}$/.test(form.cin_number)) e.cin_number = "Le CIN doit contenir exactement 8 chiffres.";
    if (!form.phone.trim()) e.phone = "Le numéro de téléphone est requis.";
    else if (!/^(\+216)?[0-9]{8}$/.test(form.phone.replace(/\s/g, "")))
      e.phone = "Numéro de téléphone tunisien invalide.";
    if (!form.address.trim()) e.address = "L'adresse est requise.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Validation étape 2
  const validateStep2 = () => {
    const e = {};
    if (!cinFile)      e.cin = "La photo du CIN est requise.";
    if (!contractFile) e.contract = "Le contrat est requis.";
    setFileErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowed.includes(file.type)) {
      toast.error("Format non supporté. Utilisez JPG, PNG ou PDF.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Fichier trop volumineux (max 5 Mo).");
      return;
    }
    const preview = file.type.startsWith("image/") ? URL.createObjectURL(file) : null;
    if (type === "cin") { setCinFile(file); setCinPreview(preview); setFileErrors((p) => ({ ...p, cin: undefined })); }
    else               { setContractFile(file); setContractPreview(preview); setFileErrors((p) => ({ ...p, contract: undefined })); }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      // 1 — Créer la demande
      const body = JSON.stringify(form);
      const res = await fetch(`${apiUrl}client/partner-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: "Bearer " + token() },
        body,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Erreur lors de la création");

      // 2 — Uploader documents
      const uploadDoc = async (file, type) => {
        const fd = new FormData();
        fd.append("document", file);
        fd.append("type", type);
        await fetch(`${apiUrl}client/partner-request/documents`, {
          method: "POST",
          headers: { Authorization: "Bearer " + token() },
          body: fd,
        });
      };

      if (cinFile)      await uploadDoc(cinFile, "cin");
      if (contractFile) await uploadDoc(contractFile, "contract");

      setSubmitted(true);
      toast.success("Demande envoyée avec succès !");
    } catch (err) {
      toast.error(err.message || "Une erreur est survenue.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Voulez-vous vraiment supprimer votre demande ?")) return;
    try {
      await fetch(`${apiUrl}client/partner-request`, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token() },
      });
      setExistingRequest(null);
      toast.success("Demande supprimée.");
    } catch {
      toast.error("Impossible de supprimer la demande.");
    }
  };

  const StepCircle = ({ s }) => {
    const done = step > s.num;
    const active = step === s.num;
    return (
      <div className={`tl-step${active ? " tl-step--active" : ""}${done ? " tl-step--done" : ""}`}>
        <div className="tl-step__circle">
          {done ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" width="16" height="16">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : s.num}
        </div>
        <span className="tl-step__label">{s.label}</span>
      </div>
    );
  };

  const FileUpload = ({ type, file, preview, refEl, error }) => (
    <div>
      {!file ? (
        <label className={`tl-upload${error ? " tl-upload--error" : ""}`}
          onClick={() => refEl.current?.click()}>
          <input
            ref={refEl} type="file" accept=".jpg,.jpeg,.png,.pdf" hidden
            onChange={(e) => handleFileChange(e, type)}
          />
          <div className="tl-upload__content">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="32" height="32"
              style={{ color: "var(--c-muted)" }}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span className="tl-upload__text">
              {type === "cin" ? "Photo du CIN (recto/verso)" : "Contrat de propriété"}
            </span>
            <span className="tl-upload__hint">JPG, PNG ou PDF — max 5 Mo</span>
          </div>
        </label>
      ) : (
        <div className="tl-file-preview">
          {preview ? (
            <img className="tl-file-preview__img" src={preview} alt="Aperçu" />
          ) : (
            <div className="tl-file-preview__pdf">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"
                style={{ color: "var(--c-red)" }}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              {file.name}
            </div>
          )}
          <button className="tl-file-preview__remove"
            onClick={() => {
              if (type === "cin") { setCinFile(null); setCinPreview(null); }
              else { setContractFile(null); setContractPreview(null); }
            }}>×</button>
        </div>
      )}
      {error && <span className="tl-field__error">⚠ {error}</span>}
    </div>
  );

  // ── Écran de succès ──
  if (submitted) {
    return (
      <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>
        <div className="tl-card">
          <div className="tl-partner-success">
            <span className="tl-partner-success__icon">🎉</span>
            <h2 className="tl-partner-success__title">Demande envoyée !</h2>
            <p className="tl-partner-success__sub">
              Votre demande de partenariat a été soumise avec succès. Notre équipe l'examinera sous
              48h et vous contactera par e-mail pour vous informer de la décision.
            </p>
            <span className="tl-partner-success__security">
              🔒 Vos documents sont traités de manière confidentielle.
            </span>
            <button className="tl-btn tl-btn--primary tl-btn--lg" onClick={() => navigate("/client/clienthomepage")}>
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Demande existante ──
  if (!loadingRequest && existingRequest) {
    const STATUS_MAP = {
      pending:  { label: "En attente",  color: "#f59e0b", bg: "rgba(245,158,11,.1)", msg: "pending" },
      approved: { label: "Approuvée",   color: "#10b981", bg: "rgba(16,185,129,.1)", msg: "success" },
      rejected: { label: "Rejetée",     color: "#ef4444", bg: "rgba(239,68,68,.1)",  msg: "danger"  },
    };
    const cfg = STATUS_MAP[existingRequest.status] || STATUS_MAP.pending;

    return (
      <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>
        <div className="tl-page-header">
          <div>
            <h1 className="tl-page-title">🤝 Demande de Partenariat</h1>
            <p className="tl-page-sub">Suivez l'état de votre demande</p>
          </div>
        </div>
        <div className="tl-card">
          <div className="tl-partner-status__header">
            <h3 className="tl-partner-status__title">Votre Demande</h3>
            <span className="tl-badge" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
          </div>

          {/* Message selon statut */}
          {existingRequest.status === "pending" && (
            <div className="tl-partner-status__msg tl-partner-status__msg--info">
              ⏳ Votre demande est en cours d'examen. Nous reviendrons vers vous sous 48h ouvrables.
            </div>
          )}
          {existingRequest.status === "approved" && (
            <div className="tl-partner-status__msg tl-partner-status__msg--success">
              🎊 Félicitations ! Votre demande a été approuvée. Vous êtes maintenant partenaire TuniLoc.
            </div>
          )}
          {existingRequest.status === "rejected" && (
            <div className="tl-partner-status__msg tl-partner-status__msg--danger">
              ❌ Votre demande a été refusée.
              {existingRequest.admin_note && ` Motif : ${existingRequest.admin_note}`}
            </div>
          )}

          {/* Détails */}
          {[
            ["Nom complet", existingRequest.full_name],
            ["Numéro CIN",  existingRequest.cin_number],
            ["Téléphone",   existingRequest.phone],
            ["Adresse",     existingRequest.address],
          ].map(([label, value]) => (
            <div key={label} className="tl-partner-status__row">
              <span className="tl-partner-status__row-label">{label}</span>
              <span className="tl-partner-status__row-value">{value}</span>
            </div>
          ))}

          {/* Documents */}
          {existingRequest.documents?.length > 0 && (
            <>
              <p style={{ fontWeight: 800, fontSize: ".875rem", color: "var(--c-text)", margin: "1rem 0 .625rem" }}>
                📎 Documents soumis
              </p>
              {existingRequest.documents.map((doc) => (
                <div key={doc.id} className="tl-partner-status__doc-item">
                  📄 {doc.type === "cin" ? "Photo CIN" : "Contrat"} — {doc.file_name || "Document"}
                </div>
              ))}
            </>
          )}

          {/* Actions */}
          {existingRequest.status !== "approved" && (
            <div style={{ display: "flex", gap: ".875rem", marginTop: "1.5rem" }}>
              <button className="tl-btn tl-btn--danger" onClick={handleDelete}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                </svg>
                Supprimer la demande
              </button>
              <button className="tl-btn tl-btn--ghost" onClick={() => navigate("/client/clienthomepage")}>
                Retour à l'accueil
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
          <h1 className="tl-page-title">🤝 Devenir Partenaire</h1>
          <p className="tl-page-sub">Soumettez votre demande en 3 étapes simples</p>
        </div>
      </div>

      {/* ── Barre d'étapes ── */}
      <div className="tl-steps-bar">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.num}>
            <StepCircle s={s} />
            {i < STEPS.length - 1 && (
              <div className={`tl-step__line${step > s.num ? " tl-step__line--done" : ""}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="tl-card">
        {/* ── Étape 1 — Informations ── */}
        {step === 1 && (
          <div className="tl-step-content">
            <h2 className="tl-step-content__title">Vos informations personnelles</h2>
            <p className="tl-step-content__sub">Renseignez vos informations pour créer votre profil partenaire.</p>
            <div className="tl-partner-form-grid">
              {[
                { key: "full_name",   label: "Nom complet",       placeholder: "Mohamed Ben Ali",     type: "text", full: false },
                { key: "cin_number",  label: "Numéro CIN",        placeholder: "12345678",             type: "text", full: false },
                { key: "phone",       label: "Téléphone",          placeholder: "+216 XX XXX XXX",      type: "tel",  full: false },
              ].map((f) => (
                <div key={f.key} className={`tl-field${f.full ? " tl-field--full" : ""}`}>
                  <label className="tl-field__label">{f.label}</label>
                  <input
                    type={f.type}
                    className={`tl-input${errors[f.key] ? " tl-input--error" : ""}`}
                    placeholder={f.placeholder}
                    value={form[f.key]}
                    onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                  />
                  {errors[f.key] && <span className="tl-field__error">{errors[f.key]}</span>}
                </div>
              ))}
              <div className="tl-field tl-field--full">
                <label className="tl-field__label">Adresse complète</label>
                <textarea
                  className={`tl-input tl-input--textarea${errors.address ? " tl-input--error" : ""}`}
                  placeholder="Rue, Ville, Gouvernorat, Code postal"
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                />
                {errors.address && <span className="tl-field__error">{errors.address}</span>}
              </div>
            </div>
            <div className="tl-step-actions">
              <button className="tl-btn tl-btn--ghost" onClick={() => navigate(-1)}>Annuler</button>
              <button className="tl-btn tl-btn--primary" onClick={() => { if (validateStep1()) setStep(2); }}>
                Suivant →
              </button>
            </div>
          </div>
        )}

        {/* ── Étape 2 — Documents ── */}
        {step === 2 && (
          <div className="tl-step-content">
            <h2 className="tl-step-content__title">Vos documents justificatifs</h2>
            <p className="tl-step-content__sub">Téléchargez vos pièces justificatives pour valider votre identité.</p>
            <div className="tl-partner-form-grid">
              <div className="tl-field">
                <label className="tl-field__label">📇 Photo du CIN</label>
                <FileUpload type="cin" file={cinFile} preview={cinPreview} refEl={cinRef} error={fileErrors.cin} />
              </div>
              <div className="tl-field">
                <label className="tl-field__label">📄 Contrat de propriété</label>
                <FileUpload type="contract" file={contractFile} preview={contractPreview} refEl={contractRef} error={fileErrors.contract} />
              </div>
            </div>
            <div className="tl-security-note">
              🔒 Vos documents sont chiffrés et traités de façon strictement confidentielle.
            </div>
            <div className="tl-step-actions">
              <button className="tl-btn tl-btn--ghost" onClick={() => setStep(1)}>← Retour</button>
              <button className="tl-btn tl-btn--primary" onClick={() => { if (validateStep2()) setStep(3); }}>
                Vérifier →
              </button>
            </div>
          </div>
        )}

        {/* ── Étape 3 — Récapitulatif ── */}
        {step === 3 && (
          <div className="tl-step-content">
            <h2 className="tl-step-content__title">Récapitulatif de votre demande</h2>
            <p className="tl-step-content__sub">Vérifiez vos informations avant d'envoyer la demande.</p>

            <div className="tl-summary-block">
              <p className="tl-summary-block__title">👤 Informations personnelles</p>
              {[
                ["Nom complet",  form.full_name],
                ["Numéro CIN",   form.cin_number],
                ["Téléphone",    form.phone],
                ["Adresse",      form.address],
              ].map(([label, value]) => (
                <div key={label} className="tl-summary-row">
                  <span className="tl-summary-row__label">{label}</span>
                  <span className="tl-summary-row__value">{value}</span>
                </div>
              ))}
            </div>

            <div className="tl-summary-block">
              <p className="tl-summary-block__title">📎 Documents soumis</p>
              <div className="tl-summary-row">
                <span className="tl-summary-row__label">Photo CIN</span>
                <span className="tl-summary-row__value">{cinFile?.name || "—"}</span>
              </div>
              <div className="tl-summary-row">
                <span className="tl-summary-row__label">Contrat</span>
                <span className="tl-summary-row__value">{contractFile?.name || "—"}</span>
              </div>
            </div>

            <div className="tl-security-note">
              🔒 En soumettant, vous acceptez que vos données soient utilisées dans le cadre du partenariat TuniLoc.
            </div>

            <div className="tl-step-actions">
              <button className="tl-btn tl-btn--ghost" onClick={() => setStep(2)}>← Retour</button>
              <button className="tl-btn tl-btn--primary tl-btn--lg" onClick={handleSubmit} disabled={submitting}>
                {submitting ? (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"
                      style={{ animation: "tl-spin .8s linear infinite" }}>
                      <line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" />
                    </svg>
                    Envoi en cours...
                  </>
                ) : "✅ Envoyer la demande"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PartnerRequestFlow;