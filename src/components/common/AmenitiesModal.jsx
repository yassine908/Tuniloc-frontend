import React, { useMemo } from "react";
import { Modal } from "react-bootstrap";
import AmenityIcon from "./AmenityIcon";
import "../../css/AmenitiesSection.css";

/**
 * AmenitiesModal - Modal showing all amenities grouped by category
 *
 * @param {boolean} show - Whether modal is visible
 * @param {function} onHide - Callback to close modal
 * @param {Array} amenities - Array of amenity objects {id, name, icon, category, is_active}
 */
const AmenitiesModal = ({ show, onHide, amenities = [] }) => {
    // Group amenities by category, with active first in each group
    const groupedAmenities = useMemo(() => {
        if (!amenities || amenities.length === 0) return {};

        const groups = {};

        amenities.forEach((amenity) => {
            const category = amenity.category || "Autres";
            if (!groups[category]) {
                groups[category] = [];
            }
            groups[category].push(amenity);
        });

        // Sort each category: active first, inactive last
        Object.keys(groups).forEach((category) => {
            groups[category].sort((a, b) => b.is_active - a.is_active);
        });

        return groups;
    }, [amenities]);

    const categories = Object.keys(groupedAmenities);

    return (
        <Modal
            show={show}
            onHide={onHide}
            centered
            size="lg"
            className="amenities-modal"
            scrollable
        >
            <Modal.Header closeButton className="amenities-modal__header">
                <Modal.Title className="amenities-modal__title">
                    <i className="bi bi-check2-square"></i>
                    Tous les équipements
                </Modal.Title>
            </Modal.Header>

            <Modal.Body className="amenities-modal__body">
                {categories.length === 0 ? (
                    <div className="amenities-modal__empty">
                        <i className="bi bi-inbox"></i>
                        <p>Aucun équipement disponible</p>
                    </div>
                ) : (
                    <div className="amenities-modal__categories">
                        {categories.map((category) => (
                            <div key={category} className="amenities-modal__category">
                                <h4 className="amenities-modal__category-title">
                                    {category}
                                </h4>
                                <div className="amenities-modal__grid">
                                    {groupedAmenities[category].map((amenity) => (
                                        <div
                                            key={amenity.id}
                                            className={`amenities-modal__item ${
                                                !amenity.is_active
                                                    ? "amenities-modal__item--inactive"
                                                    : ""
                                            }`}
                                        >
                                            <AmenityIcon
                                                iconName={amenity.icon || "bi-check-circle"}
                                                isActive={amenity.is_active}
                                            />
                                            <span className="amenities-modal__name">
                                                {amenity.name}
                                            </span>
                                            {!amenity.is_active && (
                                                <span className="amenities-modal__unavailable-badge">
                                                    Non disponible
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Modal.Body>

            <Modal.Footer className="amenities-modal__footer">
                <button className="amenities-modal__close-btn" onClick={onHide}>
                    Fermer
                </button>
            </Modal.Footer>
        </Modal>
    );
};

export default AmenitiesModal;
