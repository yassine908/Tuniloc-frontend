import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Spinner } from "react-bootstrap";
import StarRating from "./StarRating";
import { apiUrl, token } from "../common/http";

const CRITERIA = [
  { key: "cleanliness", label: "Propreté" },
  { key: "accuracy", label: "Précision" },
  { key: "checkin", label: "Arrivée" },
  { key: "communication", label: "Communication" },
  { key: "location", label: "Emplacement" },
  { key: "value", label: "Qualité-prix" },
];

const ReviewForm = ({ serviceId, reservationId, onSubmit }) => {
  const [canReview, setCanReview] = useState(null);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [checkLoading, setCheckLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const [rating, setRating] = useState(0);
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

  useEffect(() => {
    const checkCanReview = async () => {
      if (!reservationId) {
        setCanReview(false);
        setCheckLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${apiUrl}reservations/${reservationId}/can-review`,
          {
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: `Bearer ${token()}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to check review eligibility");
        }

        const data = await response.json();
        setCanReview(data.can_review);
        setAlreadyReviewed(data.already_reviewed || false);
      } catch (err) {
        setCanReview(false);
      } finally {
        setCheckLoading(false);
      }
    };

    checkCanReview();
  }, [reservationId]);

  const handleCriteriaChange = (key, value) => {
    setCriteria((prev) => ({ ...prev, [key]: value }));
  };

  const handleFormSubmit = async (formData) => {
    if (rating === 0) return;

    setSubmitting(true);
    setError(null);

    try {
      const reviewData = {
        service_id: serviceId,
        reservation_id: reservationId,
        rating,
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

  if (checkLoading) {
    return null;
  }

  if (alreadyReviewed) {
    return (
      <div className="card border-0 shadow-sm p-4 mb-4">
        <p className="text-muted mb-0">Vous avez déjà laissé un avis</p>
      </div>
    );
  }

  if (!canReview) {
    return null;
  }

  if (success) {
    return (
      <div className="card border-0 shadow-sm p-4 mb-4">
        <div className="text-center text-success">
          <p className="mb-0 fw-semibold">Merci pour votre avis !</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm p-4 mb-4">
      <h5 className="fw-semibold mb-4">Laisser un avis</h5>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)}>
        {/* Global rating */}
        <div className="mb-4">
          <label className="form-label fw-semibold">Note globale *</label>
          <div>
            <StarRating value={rating} onChange={setRating} size={28} />
          </div>
        </div>

        {/* Sub-criteria */}
        <div className="row g-3 mb-4">
          {CRITERIA.map(({ key, label }) => (
            <div key={key} className="col-6 col-md-4">
              <label className="form-label" style={{ fontSize: 14 }}>
                {label}
              </label>
              <div>
                <StarRating
                  value={criteria[key]}
                  onChange={(v) => handleCriteriaChange(key, v)}
                  size={18}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Comment */}
        <div className="mb-4">
          <label className="form-label fw-semibold">Commentaire *</label>
          <textarea
            className={`form-control ${errors.comment ? "is-invalid" : ""}`}
            rows={4}
            placeholder="Partagez votre expérience..."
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
          className="btn btn-primary"
          disabled={rating === 0 || submitting}
        >
          {submitting ? (
            <>
              <Spinner size="sm" className="me-2" />
              Envoi en cours...
            </>
          ) : (
            "Envoyer mon avis"
          )}
        </button>
      </form>
    </div>
  );
};

export default ReviewForm;
