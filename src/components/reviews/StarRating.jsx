import React, { useState } from "react";

const StarRating = ({
  value = 0,
  onChange = null,
  readOnly = false,
  size = 20,
}) => {
  const [hoverValue, setHoverValue] = useState(0);

  const handleClick = (star) => {
    if (!readOnly && onChange) {
      onChange(star);
    }
  };

  const handleMouseEnter = (star) => {
    if (!readOnly) {
      setHoverValue(star);
    }
  };

  const handleMouseLeave = () => {
    if (!readOnly) {
      setHoverValue(0);
    }
  };

  const displayValue = hoverValue || value;

  return (
    <div
      className="d-inline-flex align-items-center gap-1"
      style={{ lineHeight: 1 }}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          onClick={() => handleClick(star)}
          onMouseEnter={() => handleMouseEnter(star)}
          onMouseLeave={handleMouseLeave}
          style={{
            fontSize: size,
            color: star <= displayValue ? "#3b82f6" : "#dee2e6",
            cursor: readOnly ? "default" : "pointer",
            transition: "color 0.15s ease",
            userSelect: "none",
          }}
          role={readOnly ? "presentation" : "button"}
          aria-label={readOnly ? undefined : `Rate ${star} stars`}
        >
          ★
        </span>
      ))}
    </div>
  );
};

export default StarRating;
