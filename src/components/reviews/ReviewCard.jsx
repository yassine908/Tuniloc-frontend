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
    <div className="review-card-inner">
      <div className="d-flex gap-3">
        {/* Avatar */}
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={user.name || "User"}
            className="review-avatar"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentElement.innerHTML = `<div class="review-avatar-placeholder">${initial}</div>`;
            }}
          />
        ) : (
          <div className="review-avatar-placeholder">
            {initial}
          </div>
        )}

        {/* Content */}
        <div className="flex-grow-1 review-content">
          {/* User info */}
          <div className="review-header mb-2">
            <span className="review-user-name">{user.name || "Utilisateur"}</span>
            {memberYear && (
              <span className="review-member-since">
                Membre depuis {memberYear}
              </span>
            )}
          </div>

          {/* Rating and date */}
          <div className="d-flex align-items-center gap-2 mb-2 review-meta">
            <StarRating value={review.rating || 0} readOnly size={16} />
            <span className="review-time-ago">
              {getTimeAgo(review.created_at)}
            </span>
          </div>

          {/* Comment */}
          {review.comment && (
            <p className="review-comment mb-0">
              {review.comment}
            </p>
          )}
        </div>
      </div>

      <style>{`
        .review-card-inner {
          width: 100%;
        }

        .review-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          object-fit: cover;
          flex-shrink: 0;
          border: 2px solid #e2e8f0;
        }

        .review-avatar-placeholder {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 18px;
          flex-shrink: 0;
          border: 2px solid #e2e8f0;
        }

        .review-content {
          min-width: 0;
        }

        .review-header {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .review-user-name {
          font-weight: 600;
          font-size: 16px;
          color: #1e293b;
        }

        .review-member-since {
          font-size: 13px;
          color: #64748b;
        }

        .review-meta {
          flex-wrap: wrap;
        }

        .review-time-ago {
          font-size: 13px;
          color: #94a3b8;
        }

        .review-comment {
          font-size: 15px;
          line-height: 1.6;
          color: #475569;
          word-wrap: break-word;
        }

        @media (max-width: 768px) {
          .review-avatar,
          .review-avatar-placeholder {
            width: 40px;
            height: 40px;
            font-size: 16px;
          }

          .review-user-name {
            font-size: 15px;
          }

          .review-member-since {
            font-size: 12px;
          }

          .review-comment {
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  );
};

export default ReviewCard;
