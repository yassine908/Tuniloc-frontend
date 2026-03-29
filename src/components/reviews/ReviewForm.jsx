import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Spinner } from "react-bootstrap";
import StarRating from "./StarRating";

// Les 5 critères obligatoires - la note globale sera calculée automatiquement par le backend
const CRITERIA = [
  { key: "cleanliness", label: "Propreté", required: true },
  { key: "accuracy", label: "Précision", required: true },
  { key: "checkin", label: "Arrivée", required: true },
  { key: "communication", label: "Communication", required: true },
  { key: "location", label: "Emplacement", required: true },
  { key: "value", label: "Qualité-prix", required: false },
];

const ReviewForm = ({
  serviceId,
  reservationId,
  onSubmit,
  canReview = false,
  alreadyReviewed = false,
  eligibilityLoading = false,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const [criteria, setCriteria] = useState({
    cleanliness: 0,
    accuracy: 0,
    checkin: 0,
    communication: 0,
    location: 0,
    value: 0,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  // If no reservationId, don't render the form
  if (!reservationId) {
    return null;
  }

  // Show loading state while checking eligibility
  if (eligibilityLoading) {
    return (
      <div className="review-form-card">
        <div className="d-flex align-items-center justify-content-center py-4">
          <div className="spinner-border text-primary me-3" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
          <span className="text-muted">Vérification de l'éligibilité...</span>
        </div>
      </div>
    );
  }

  // Show already reviewed state
  if (alreadyReviewed) {
    return (
      <div className="review-form-card review-form-already">
        <div className="d-flex align-items-center gap-3">
          <i className="bi bi-check-circle-fill" style={{ fontSize: 32, color: '#10b981' }}></i>
          <div>
            <p className="mb-0 fw-semibold" style={{ color: '#1e293b' }}>Avis déjà soumis</p>
            <p className="mb-0 text-muted" style={{ fontSize: 14 }}>Vous avez déjà laissé un avis pour cette réservation</p>
          </div>
        </div>
      </div>
    );
  }

  // Show message if user can't review (reservation not completed)
  if (!canReview && !success) {
    return (
      <div className="review-form-card review-form-not-eligible">
        <div className="d-flex align-items-center gap-3">
          <i className="bi bi-info-circle-fill" style={{ fontSize: 32, color: '#3b82f6' }}></i>
          <div>
            <p className="mb-0 fw-semibold" style={{ color: '#1e293b' }}>Avis non disponible</p>
            <p className="mb-0 text-muted" style={{ fontSize: 14 }}>Vous pourrez laisser un avis une fois votre séjour terminé</p>
          </div>
        </div>
      </div>
    );
  }

  const handleCriteriaChange = (key, value) => {
    setCriteria((prev) => ({ ...prev, [key]: value }));
  };

  // Vérifie que tous les critères obligatoires ont été notés
  const allRequiredCriteriaFilled = () => {
    return CRITERIA.filter(c => c.required).every(c => criteria[c.key] > 0);
  };

  // Calcule la note moyenne pour l'affichage
  const calculateAverageRating = () => {
    const requiredScores = CRITERIA.filter(c => c.required).map(c => criteria[c.key]).filter(v => v > 0);
    if (requiredScores.length === 0) return 0;
    return Math.round(requiredScores.reduce((a, b) => a + b, 0) / requiredScores.length);
  };

  const handleFormSubmit = async (formData) => {
    // Vérifier que tous les critères obligatoires sont remplis
    if (!allRequiredCriteriaFilled()) {
      setError("Veuillez noter tous les critères obligatoires (marqués d'une étoile)");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const reviewData = {
        service_id: serviceId,
        reservation_id: reservationId,
        comment: formData.comment,
        ...criteria,
      };

      if (onSubmit) {
        await onSubmit(reviewData);
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message || "Une erreur est survenue");
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = calculateAverageRating();

  if (success) {
    return (
      <div className="review-form-card review-form-success">
        <div className="text-center py-3">
          <i className="bi bi-check-circle-fill" style={{ fontSize: 48, color: '#10b981' }}></i>
          <h5 className="mt-3 mb-2 fw-semibold" style={{ color: '#1e293b' }}>Merci pour votre avis !</h5>
          <p className="mb-0 text-muted">Votre avis a été publié avec succès.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="review-form-card">
      <div className="review-form-header">
        <i className="bi bi-star-fill me-2"></i>
        <h5 className="mb-0">Laisser un avis</h5>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)}>
        {/* Note moyenne calculée (affichage uniquement) */}
        {averageRating > 0 && (
          <div className="review-form-section">
            <label className="review-form-label">
              Note globale calculée
            </label>
            <div className="review-rating-input">
              <StarRating value={averageRating} onChange={() => {}} size={32} readOnly />
              <span className="review-rating-text">
                {averageRating === 5 ? 'Excellent' : averageRating === 4 ? 'Très bien' : averageRating === 3 ? 'Bien' : averageRating === 2 ? 'Moyen' : 'Insuffisant'}
              </span>
            </div>
            <p className="text-muted mt-1" style={{ fontSize: 12 }}>
              Cette note est calculée automatiquement selon vos évaluations ci-dessous
            </p>
          </div>
        )}

        {/* Sub-criteria - Les 5 critères obligatoires */}
        <div className="review-form-section">
          <label className="review-form-label mb-3">
            Évaluez votre séjour <span className="text-danger">*</span>
          </label>
          <div className="review-criteria-grid">
            {CRITERIA.map(({ key, label, required }) => (
              <div key={key} className={`review-criterion-input ${required && criteria[key] === 0 ? 'review-criterion-required' : ''}`}>
                <label className="review-criterion-label">
                  {label} {required && <span className="text-danger">*</span>}
                </label>
                <StarRating
                  value={criteria[key]}
                  onChange={(v) => handleCriteriaChange(key, v)}
                  size={20}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Comment */}
        <div className="review-form-section">
          <label className="review-form-label">
            Commentaire <span className="text-danger">*</span>
          </label>
          <textarea
            className={`form-control review-form-textarea ${errors.comment ? "is-invalid" : ""}`}
            rows={5}
            placeholder="Partagez votre expérience avec ce logement..."
            {...register("comment", {
              required: "Le commentaire est obligatoire",
              minLength: {
                value: 10,
                message: "Le commentaire doit contenir au moins 10 caractères",
              },
              maxLength: {
                value: 1000,
                message: "Le commentaire ne doit pas dépasser 1000 caractères",
              },
            })}
          />
          {errors.comment && (
            <div className="invalid-feedback">{errors.comment.message}</div>
          )}
        </div>

        {/* Submit button */}
        <button
          type="submit"
          className="btn review-form-submit"
          disabled={!allRequiredCriteriaFilled() || submitting}
        >
          {submitting ? (
            <>
              <Spinner size="sm" className="me-2" />
              Envoi en cours...
            </>
          ) : (
            <>
              <i className="bi bi-send-fill me-2"></i>
              Publier mon avis
            </>
          )}
        </button>
      </form>

      <style>{`
        .review-form-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 2rem;
          margin-bottom: 2rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }

        .review-form-already,
        .review-form-success {
          padding: 1.5rem;
        }

        .review-form-header {
          display: flex;
          align-items: center;
          font-size: 20px;
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #e2e8f0;
        }

        .review-form-section {
          margin-bottom: 1.5rem;
        }

        .review-form-label {
          display: block;
          font-weight: 600;
          font-size: 15px;
          color: #1e293b;
          margin-bottom: 0.75rem;
        }

        .review-rating-input {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .review-rating-text {
          font-size: 16px;
          font-weight: 500;
          color: #3b82f6;
        }

        .review-criteria-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
          gap: 1rem;
        }

        .review-criterion-input {
          padding: 0.75rem;
          background: #f8fafc;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          transition: all 0.2s ease;
        }

        .review-criterion-input:hover {
          background: #f1f5f9;
          border-color: #cbd5e1;
        }

        .review-criterion-required {
          border-color: #fca5a5;
          background: #fef2f2;
        }

        .review-criterion-label {
          display: block;
          font-size: 13px;
          color: #64748b;
          margin-bottom: 0.5rem;
          font-weight: 500;
        }

        .review-form-textarea {
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          padding: 0.875rem;
          font-size: 15px;
          transition: all 0.2s ease;
          resize: vertical;
        }

        .review-form-textarea:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .review-form-submit {
          width: 100%;
          padding: 0.875rem 1.5rem;
          font-size: 16px;
          font-weight: 600;
          background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
          color: white;
          border: none;
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .review-form-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(59, 130, 246, 0.3);
        }

        .review-form-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .review-form-card {
            padding: 1.5rem;
          }

          .review-criteria-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 0.75rem;
          }

          .review-form-header {
            font-size: 18px;
          }
        }

        @media (max-width: 576px) {
          .review-criteria-grid {
            grid-template-columns: 1fr;
          }

          .review-rating-input {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
};

export default ReviewForm;
