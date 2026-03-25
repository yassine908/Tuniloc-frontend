import React from "react";
import StarRating from "./StarRating";
import { fileUrl } from "../common/http";

const ReviewCard = ({ review }) => {
  const user = review.user || {};
  const avatarUrl = user.avatar ? `${fileUrl}${user.avatar}` : null;
  const initial = user.name ? user.name.charAt(0).toUpperCase() : "?";

  // Calculate "X days ago" from created_at
  const getTimeAgo = (dateString) => {
    if (!dateString) return "";
    const createdDate = new Date(dateString);
    const now = new Date();
    const diffMs = now - createdDate;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return "Il y a 1 jour";
    return `Il y a ${diffDays} jours`;
  };

  // Extract year from member_since or created_at
  const getMemberYear = () => {
    const dateStr = user.member_since || user.created_at;
    if (!dateStr) return null;
    return new Date(dateStr).getFullYear();
  };

  const memberYear = getMemberYear();

  return (
    <div className="d-flex gap-3">
      {/* Avatar */}
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={user.name || "User"}
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            objectFit: "cover",
            flexShrink: 0,
          }}
        />
      ) : (
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            backgroundColor: "#1e293b",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 600,
            fontSize: 18,
            flexShrink: 0,
          }}
        >
          {initial}
        </div>
      )}

      {/* Content */}
      <div className="flex-grow-1">
        {/* User info */}
        <div className="mb-1">
          <span className="fw-semibold">{user.name || "Utilisateur"}</span>
          {memberYear && (
            <span className="text-muted ms-2" style={{ fontSize: 14 }}>
              Membre depuis {memberYear}
            </span>
          )}
        </div>

        {/* Rating and date */}
        <div className="d-flex align-items-center gap-2 mb-2">
          <StarRating value={review.rating || 0} readOnly size={16} />
          <span className="text-muted" style={{ fontSize: 14 }}>
            {getTimeAgo(review.created_at)}
          </span>
        </div>

        {/* Comment */}
        {review.comment && (
          <p className="mb-0" style={{ lineHeight: 1.6 }}>
            {review.comment}
          </p>
        )}
      </div>
    </div>
  );
};

export default ReviewCard;
