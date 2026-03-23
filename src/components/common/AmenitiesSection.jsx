import React, { useState } from "react";
import AmenityIcon from "./AmenityIcon";
import AmenitiesModal from "./AmenitiesModal";
import "../../css/AmenitiesSection.css";

const AmenitiesSection = ({ amenities = [] }) => {
    const [showModal, setShowModal] = useState(false);

    if (!amenities || amenities.length === 0) return null;

    // Actifs d'abord, inactifs à la fin
    const sorted = [...amenities].sort((a, b) => b.is_active - a.is_active);
    const displayed = sorted.slice(0, 9);
    const hasMore = amenities.length > 9;
  
    

    

    return (
        <div className="ams-section">
            <h3 className="ams-title">Ce que propose ce logement</h3>

            <div className="ams-grid">
                {displayed.map((amenity) => (
                    <div
                        key={amenity.id}
                        className={`ams-item${!Number(amenity.is_active) ? " ams-item--inactive" : ""}`}
                    >
                        <div className="ams-item__icon-wrap">
                            <i
                                className={`bi ${amenity.icon || "bi-check-circle"}`}
                                style={{
                                    fontSize: "22px",
                                    opacity: amenity.is_active ? 1 : 0.3,
                                    filter: amenity.is_active ? "none" : "grayscale(100%)",
                                }}
                            />
                        </div>
                        <span className="ams-item__name">{amenity.name}</span>
                        {!amenity.is_active && (
                            <span className="ams-item__strike-line" aria-hidden="true" />
                        )}
                    </div>
                ))}
            </div>

            {hasMore && (
                <button
                    className="ams-show-all"
                    onClick={() => setShowModal(true)}
                >
                    <span>Afficher les {amenities.length} équipements</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M5 12h14M12 5l7 7-7 7"
                            stroke="currentColor" strokeWidth="2"
                            strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </button>
            )}

            <AmenitiesModal
                show={showModal}
                onHide={() => setShowModal(false)}
                amenities={amenities}
            />
            
        </div>
    );
};

export default AmenitiesSection;