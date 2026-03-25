import React, { useContext, useEffect } from "react";
import { Authcontext } from "../authentication/Auth";
import useReviews from "../../hooks/useReviews";
import StarRating from "./StarRating";
import RatingOverview from "./RatingOverview";
import ReviewCard from "./ReviewCard";
import ReviewForm from "./ReviewForm";

const SkeletonCard = () => (
  <div className="d-flex gap-3">
    <div
      className="skeleton-pulse"
      style={{
        width: 48,
        height: 48,
        borderRadius: "50%",
        backgroundColor: "#e2e8f0",
      }}
    />
    <div className="flex-grow-1">
      <div
        className="skeleton-pulse mb-2"
        style={{
          width: "40%",
          height: 16,
          borderRadius: 4,
          backgroundColor: "#e2e8f0",
        }}
      />
      <div
        className="skeleton-pulse mb-2"
        style={{
          width: "30%",
          height: 14,
          borderRadius: 4,
          backgroundColor: "#e2e8f0",
        }}
      />
      <div
        className="skeleton-pulse"
        style={{
          width: "100%",
          height: 48,
          borderRadius: 4,
          backgroundColor: "#e2e8f0",
        }}
      />
    </div>
  </div>
);

const ReviewsSection = ({ serviceId, reservationId = null }) => {
  const { user } = useContext(Authcontext);
  const {
    reviews,
    stats,
    loading,
    hasMore,
    loadMore,
    submitReview,
    // Review eligibility
    canReview,
    alreadyReviewed,
    eligibilityLoading,
    checkCanReview,
  } = useReviews(serviceId);

  // Check review eligibility when reservationId changes
  useEffect(() => {
    if (user && reservationId) {
      checkCanReview(reservationId);
    }
  }, [user, reservationId, checkCanReview]);

  const isInitialLoading = loading && reviews.length === 0;

  const handleSubmitReview = async (reviewData) => {
    await submitReview(reviewData);
  };

  return (
    <div className="reviews-section">
      {/* Skeleton loading */}
      {isInitialLoading && (
        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6">
            <div className="review-skeleton-card">
              <SkeletonCard />
            </div>
          </div>
          <div className="col-12 col-md-6">
            <div className="review-skeleton-card">
              <SkeletonCard />
            </div>
          </div>
        </div>
      )}

      {/* Header with stats */}
      {!isInitialLoading && stats && (
        <>
          <div className="reviews-stats-header mb-4">
            <div className="d-flex align-items-center gap-2">
              <span className="review-star-icon">★</span>
              <span className="review-rating-number">
                {Number(stats.average || 0).toFixed(1)}
              </span>
              <span className="review-separator">·</span>
              <span className="review-count-text">
                {stats.count || 0} avis
              </span>
            </div>
          </div>

          <RatingOverview stats={stats} />
        </>
      )}

      {/* Review form for connected users with reservation */}
      {user && reservationId && (
        <div className="review-form-wrapper">
          <ReviewForm
            serviceId={serviceId}
            reservationId={reservationId}
            onSubmit={handleSubmitReview}
            canReview={canReview}
            alreadyReviewed={alreadyReviewed}
            eligibilityLoading={eligibilityLoading}
          />
        </div>
      )}

      {/* Reviews grid */}
      {!isInitialLoading && reviews.length > 0 && (
        <div className="reviews-grid">
          <div className="row g-3">
            {reviews.map((review) => (
              <div key={review.id} className="col-12 col-md-6">
                <div className="review-card-wrapper">
                  <ReviewCard review={review} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && reviews.length === 0 && !user && (
        <div className="review-empty-state">
          <div className="text-center py-4">
            <i className="bi bi-chat-left-text" style={{ fontSize: 48, color: '#94a3b8' }}></i>
            <p className="text-muted mt-3 mb-0">Aucun avis pour le moment.</p>
            <p className="text-muted mt-1" style={{ fontSize: 14 }}>
              Soyez le premier à partager votre expérience !
            </p>
          </div>
        </div>
      )}

      {!loading && reviews.length === 0 && user && !reservationId && (
        <div className="review-empty-state">
          <div className="text-center py-4">
            <i className="bi bi-chat-left-text" style={{ fontSize: 48, color: '#94a3b8' }}></i>
            <p className="text-muted mt-3 mb-0">Aucun avis pour le moment.</p>
          </div>
        </div>
      )}

      {/* Load more button */}
      {hasMore && (
        <div className="review-load-more text-center mt-4">
          <button
            className="btn btn-outline-dark px-4"
            onClick={loadMore}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Chargement...
              </>
            ) : (
              <>
                <i className="bi bi-arrow-down-circle me-2"></i>
                Voir plus d'avis
              </>
            )}
          </button>
        </div>
      )}

      {/* Inline styles */}
      <style>{`
        @keyframes skeleton-pulse {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 0.5; }
        }
        .skeleton-pulse {
          animation: skeleton-pulse 1.5s ease-in-out infinite;
        }

        .reviews-section {
          width: 100%;
        }

        .reviews-stats-header {
          padding: 1rem 0;
          border-bottom: 1px solid #e2e8f0;
        }

        .review-star-icon {
          font-size: 24px;
          color: #fbbf24;
        }

        .review-rating-number {
          font-size: 24px;
          font-weight: 600;
          color: #1e293b;
        }

        .review-separator {
          color: #cbd5e1;
          font-size: 18px;
        }

        .review-count-text {
          font-size: 16px;
          color: #64748b;
        }

        .review-form-wrapper {
          margin: 2rem 0;
        }

        .reviews-grid {
          margin: 2rem 0;
        }

        .review-card-wrapper {
          padding: 1.5rem;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          height: 100%;
          transition: all 0.2s ease;
        }

        .review-card-wrapper:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          border-color: #cbd5e1;
        }

        .review-skeleton-card {
          padding: 1.5rem;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }

        .review-empty-state {
          padding: 3rem 1rem;
          background: #f8fafc;
          border-radius: 12px;
          margin: 2rem 0;
        }

        .review-load-more {
          padding: 1rem 0;
        }

        .review-load-more .btn {
          border-radius: 24px;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .review-load-more .btn:hover {
          background-color: #1e293b;
          color: white;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        @media (max-width: 768px) {
          .review-star-icon {
            font-size: 20px;
          }

          .review-rating-number {
            font-size: 20px;
          }

          .review-card-wrapper {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default ReviewsSection;
