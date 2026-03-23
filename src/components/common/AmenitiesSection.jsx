import React, { useState } from "react";
import AmenityIcon from "./AmenityIcon";
import AmenitiesModal from "./AmenitiesModal";
import "../../css/AmenitiesSection.css";

/**
 * AmenitiesSection - Displays property amenities in a grid
 * Shows first 9 amenities, with "Show all" button for modal
 *
 * @param {Array} amenities - Array of amenity objects {id, name, icon, category, is_active}
 */
const AmenitiesSection = ({ amenities = [] }) => {
    const [showModal, setShowModal] = useState(false);

    if (!amenities || amenities.length === 0) {
        return null;
    }

    // Sort: active first, inactive last
    const sorted = [...amenities].sort((a, b) => b.is_active - a.is_active);

    // Display first 9 amenities
    const displayedAmenities = sorted.slice(0, 9);
    const hasMore = amenities.length > 9;

    return (
        <div className="amenities-section">
            <h3 className="amenities-section__title">
                <span className="amenities-section__icon">
                    <i className="bi bi-check2-square"></i>
                </span>
                Ce que propose ce logement
            </h3>

            <div className="amenities-section__grid">
                {displayedAmenities.map((amenity) => (
                    <div
                        key={amenity.id}
                        className={`amenities-section__item ${!amenity.is_active ? "amenities-section__item--inactive" : ""}`}
                    >
                        <AmenityIcon
                            iconName={amenity.icon || "bi-check-circle"}
                            isActive={amenity.is_active}
                        />
                        <span className="amenities-section__name">
                            {amenity.name}
                        </span>
                    </div>
                ))}
            </div>

            {hasMore && (
                <button
                    className="amenities-section__show-all"
                    onClick={() => setShowModal(true)}
                >
                    <i className="bi bi-grid-3x3-gap"></i>
                    Afficher les {amenities.length} équipements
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
