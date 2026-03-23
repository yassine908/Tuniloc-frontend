import React, { useMemo } from "react";
import "../../css/AmenitiesSection.css";

const AmenitiesModal = ({ show, onHide, amenities = [] }) => {
    const grouped = useMemo(() => {
        if (!amenities?.length) return {};
        const groups = {};
        amenities.forEach((a) => {
            const cat = a.category || "Autres";
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(a);
        });
        // actifs d'abord dans chaque groupe
        Object.keys(groups).forEach((cat) => {
            groups[cat].sort((a, b) => b.is_active - a.is_active);
        });
        return groups;
    }, [amenities]);

    const categories = Object.keys(grouped);

    if (!show) return null;

    return (
        <div className="ams-modal-backdrop" onClick={onHide}>
            <div
                className="ams-modal"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label="Tous les équipements"
            >
                {/* Header */}
                <div className="ams-modal__header">
                    <h2 className="ams-modal__title">
                        Ce que propose ce logement
                    </h2>
                    <button className="ams-modal__close" onClick={onHide} aria-label="Fermer">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                            <path d="M18 6L6 18M6 6l12 12"
                                stroke="currentColor" strokeWidth="2"
                                strokeLinecap="round"/>
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <div className="ams-modal__body">
                    {categories.length === 0 ? (
                        <p className="ams-modal__empty">Aucun équipement disponible.</p>
                    ) : (
                        categories.map((cat, ci) => (
                            <div key={cat} className="ams-modal__cat">
                                {/* Séparateur sauf premier */}
                                {ci > 0 && <div className="ams-modal__sep" />}
                                <h4 className="ams-modal__cat-title">{cat}</h4>
                                <div className="ams-modal__grid">
                                    {grouped[cat].map((amenity) => (
                                        <div
                                            key={amenity.id}
                                            className={`ams-modal__item${!amenity.is_active ? " ams-modal__item--inactive" : ""}`}
                                        >
                                            <i
                                                className={`bi ${amenity.icon || "bi-check-circle"}`}
                                                style={{
                                                    fontSize: "24px",
                                                    opacity: amenity.is_active ? 1 : 0.3,
                                                    filter: amenity.is_active ? "none" : "grayscale(100%)",
                                                    flexShrink: 0,
                                                }}
                                            />
                                            <span className="ams-modal__name">
                                                {amenity.name}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="ams-modal__footer">
                    <button className="ams-modal__close-btn" onClick={onHide}>
                        Fermer
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AmenitiesModal;