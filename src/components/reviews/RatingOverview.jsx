import React from "react";
import {
  Star,
  CheckCircle,
  Key,
  MessageCircle,
  MapPin,
  Tag,
} from "lucide-react";

const CRITERIA = [
  { key: "cleanliness", label: "Propreté", icon: Star },
  { key: "accuracy", label: "Précision", icon: CheckCircle },
  { key: "checkin", label: "Arrivée", icon: Key },
  { key: "communication", label: "Communication", icon: MessageCircle },
  { key: "location", label: "Emplacement", icon: MapPin },
  { key: "value", label: "Qualité-prix", icon: Tag },
];

const RatingOverview = ({ stats }) => {
  if (!stats) return null;

  const distribution = stats.distribution || {};
  const maxDistribution = Math.max(...Object.values(distribution), 1);

  return (
    <div className="rating-overview-container">
      <div className="row g-4 mb-4">
        {/* Left zone - Distribution */}
        <div className="col-md-4 col-lg-3">
          <p className="rating-overview-title">Évaluation globale</p>
          <div className="rating-distribution">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = distribution[star] || 0;
              const percentage = (count / maxDistribution) * 100;

              return (
                <div key={star} className="rating-bar-row">
                  <span className="rating-star-label">{star}</span>
                  <div className="rating-bar-track">
                    <div
                      className="rating-bar-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="rating-count-label">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right zone - Criteria */}
        <div className="col-md-8 col-lg-9">
          <p className="rating-overview-title">Détails par catégorie</p>
          <div className="rating-criteria-grid">
            {CRITERIA.map(({ key, label, icon: Icon }) => {
              const value = stats[key];
              if (value === null || value === undefined) return null;

              return (
                <div key={key} className="rating-criterion-item">
                  <div className="rating-criterion-label">
                    <Icon size={16} className="rating-criterion-icon" />
                    <span>{label}</span>
                  </div>
                  <span className="rating-criterion-value">
                    {Number(value).toFixed(1)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        .rating-overview-container {
          padding: 1.5rem 0;
          border-bottom: 1px solid #e2e8f0;
          margin-bottom: 2rem;
        }

        .rating-overview-title {
          font-weight: 600;
          font-size: 15px;
          color: #1e293b;
          margin-bottom: 1rem;
        }

        .rating-distribution {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .rating-bar-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .rating-star-label {
          width: 20px;
          font-size: 14px;
          font-weight: 500;
          color: #475569;
          text-align: center;
        }

        .rating-bar-track {
          flex: 1;
          height: 6px;
          background-color: #e2e8f0;
          border-radius: 3px;
          overflow: hidden;
        }

        .rating-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #3b82f6 0%, #1e40af 100%);
          border-radius: 3px;
          transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .rating-count-label {
          width: 24px;
          font-size: 13px;
          color: #64748b;
          text-align: right;
        }

        .rating-criteria-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 1rem;
        }

        .rating-criterion-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem;
          background: #f8fafc;
          border-radius: 8px;
          transition: all 0.2s ease;
        }

        .rating-criterion-item:hover {
          background: #f1f5f9;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }

        .rating-criterion-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 14px;
          color: #475569;
        }

        .rating-criterion-icon {
          color: #64748b;
          flex-shrink: 0;
        }

        .rating-criterion-value {
          font-weight: 600;
          font-size: 16px;
          color: #1e293b;
        }

        @media (max-width: 768px) {
          .rating-overview-container {
            padding: 1rem 0;
          }

          .rating-criteria-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 0.75rem;
          }

          .rating-criterion-item {
            padding: 0.625rem;
          }

          .rating-criterion-label {
            font-size: 13px;
          }

          .rating-criterion-value {
            font-size: 15px;
          }

          .rating-bar-row {
            gap: 0.5rem;
          }
        }

        @media (max-width: 576px) {
          .rating-criteria-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default RatingOverview;
