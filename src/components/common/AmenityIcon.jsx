import React from "react";

/**
 * AmenityIcon - Renders Bootstrap Icons dynamically
 * @param {string} iconName - Bootstrap icon class (e.g., "bi-wifi", "bi-car-front")
 * @param {boolean} isActive - Whether the amenity is active
 */
const AmenityIcon = ({ iconName, isActive = true }) => {
    return (
        <i
            className={`bi ${iconName}`}
            style={{
                fontSize: "20px",
                opacity: isActive ? 1 : 0.35,
                filter: isActive ? "none" : "grayscale(100%)",
                transition: "all 0.2s ease",
            }}
        />
    );
};

export default AmenityIcon;
