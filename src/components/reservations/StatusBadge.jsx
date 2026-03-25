import React from 'react';
import { STATUS_LABELS, STATUS_BADGES } from '../../utils/reservationHelpers';

const StatusBadge = ({ status }) => {
  const normStatus = status?.toLowerCase() || 'pending';
  const label = STATUS_LABELS[normStatus] || STATUS_LABELS['pending'];
  const badgeClass = STATUS_BADGES[normStatus] || STATUS_BADGES['pending'];

  return (
    <span className={`badge bg-${badgeClass}`}>
      {label}
    </span>
  );
};

export default StatusBadge;
