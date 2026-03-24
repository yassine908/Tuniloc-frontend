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
    <div className="row g-4 mb-4">
      {/* Left zone - Distribution */}
      <div className="col-md-3">
        <p className="fw-semibold mb-3">Évaluation globale</p>
        <div className="d-flex flex-column gap-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = distribution[star] || 0;
            const percentage = (count / maxDistribution) * 100;

            return (
              <div key={star} className="d-flex align-items-center gap-2">
                <span style={{ width: 16, fontSize: 14 }}>{star}</span>
                <div
                  style={{
                    flex: 1,
                    height: 4,
                    backgroundColor: "#dee2e6",
                    borderRadius: 2,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${percentage}%`,
                      height: "100%",
                      backgroundColor: "#1e293b",
                      borderRadius: 2,
                      transition: "width 0.6s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right zone - Criteria */}
      <div className="col-md-9">
        <div className="row g-3">
          {CRITERIA.map(({ key, label, icon: Icon }) => {
            const value = stats[key];
            if (value === null || value === undefined) return null;

            return (
              <div key={key} className="col-6 col-md-4">
                <div className="d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-2">
                    <Icon size={16} className="text-muted" />
                    <span style={{ fontSize: 14 }}>{label}</span>
                  </div>
                  <span className="fw-semibold">{Number(value).toFixed(1)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RatingOverview;
