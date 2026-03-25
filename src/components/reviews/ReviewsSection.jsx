import React, { useContext } from "react";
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
  const { reviews, stats, loading, hasMore, loadMore, submitReview } =
    useReviews(serviceId);

  const isInitialLoading = loading && reviews.length === 0;

  const handleSubmitReview = async (reviewData) => {
    await submitReview(reviewData);
  };

  return (
    <div className="reviews-section">
      {/* Skeleton loading */}
      {isInitialLoading && (
        <div className="row g-4 mb-4">
          <div className="col-md-6">
            <SkeletonCard />
          </div>
          <div className="col-md-6">
            <SkeletonCard />
          </div>
        </div>
      )}

      {/* Header with stats */}
      {!isInitialLoading && stats && (
        <>
          <div className="d-flex align-items-center gap-2 mb-4">
            <span style={{ fontSize: 18 }}>★</span>
            <span className="fw-semibold" style={{ fontSize: 18 }}>
              {Number(stats.average || 0).toFixed(1)}
            </span>
            <span className="text-muted">·</span>
            <span className="text-muted">
              {stats.count || 0} avis
            </span>
          </div>

          <RatingOverview stats={stats} />
        </>
      )}

      {/* Review form for connected users with reservation */}
      {user && reservationId && (
        <ReviewForm
          serviceId={serviceId}
          reservationId={reservationId}
          onSubmit={handleSubmitReview}
        />
      )}

      {/* Reviews grid */}
      {!isInitialLoading && reviews.length > 0 && (
        <div className="row g-4 mb-4">
          {reviews.map((review) => (
            <div key={review.id} className="col-md-6">
              <ReviewCard review={review} />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && reviews.length === 0 && (
        <p className="text-muted">Aucun avis pour le moment.</p>
      )}

      {/* Load more button */}
      {hasMore && (
        <div className="text-center">
          <button
            className="btn btn-outline-dark"
            onClick={loadMore}
            disabled={loading}
          >
            {loading ? "Chargement..." : "Voir plus d'avis"}
          </button>
        </div>
      )}

      {/* Skeleton pulse animation */}
      <style>{`
        @keyframes skeleton-pulse {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 0.5; }
        }
        .skeleton-pulse {
          animation: skeleton-pulse 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default ReviewsSection;
