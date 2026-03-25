import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { 
  BOOKING_TYPE_LABELS, 
  formatDateDisplay, 
  formatPrice, 
  canCancel, 
  canReview 
} from '../../utils/reservationHelpers';
import { fileUrl } from '../common/http';

const ReservationCard = ({ reservation, onCancel, showClientInfo = false, actionButtons = null }) => {
  const thumbnail = reservation?.service?.images?.[0]?.name 
    ? `${fileUrl}uploads/services/small/${reservation.service.images[0].name}`
    : 'https://placehold.co/120x120/e2e8f0/94a3b8?text=Service';

  // [PAYMENT HOOK] — Espace réservé dans la card :
  // const isUnpaid = reservation?.payment_status === 'unpaid' && reservation?.status === 'confirmed';

  return (
    <div className="card shadow-sm mb-3 border-0">
      <div className="card-body d-flex flex-column flex-md-row gap-3">
        {/* Thumbnail & Status */}
        <div className="d-flex flex-column align-items-center align-items-md-start" style={{ minWidth: '150px' }}>
          <img 
            src={thumbnail} 
            alt={reservation?.service?.title || 'Miniature'} 
            className="rounded mb-2 object-fit-cover"
            style={{ width: '120px', height: '120px' }}
          />
          <StatusBadge status={reservation?.status} />
        </div>

        {/* Info */}
        <div className="flex-grow-1 d-flex flex-column">
          <Link to={`/service/${reservation?.service?.id}`} className="text-decoration-none text-dark">
            <h5 className="mb-1 text-truncate" style={{ maxWidth: '300px' }}>
              {reservation?.service?.title || 'Service inconnu'}
            </h5>
          </Link>
          
          <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
            <span className="badge bg-light text-dark border">
              {BOOKING_TYPE_LABELS[reservation?.booking_type] || BOOKING_TYPE_LABELS.monthly}
            </span>
            <span className="text-muted small">
              Durée: {reservation?.duration_label || `${reservation?.months || 1} mois`}
            </span>
          </div>
          
          <p className="mb-2 mb-md-3 text-muted">
            <i className="bi bi-calendar-range me-1"></i>
            Du {formatDateDisplay(reservation?.start_date)} au {formatDateDisplay(reservation?.end_date)}
          </p>

          {showClientInfo && reservation?.user && (
            <div className="p-2 bg-light rounded mb-2 text-sm">
              <div className="d-flex align-items-center mb-1">
                <i className="bi bi-person-circle me-2 text-secondary"></i>
                <strong>{reservation.user.name}</strong>
              </div>
              <div className="text-muted small ms-4">
                <i className="bi bi-envelope me-1"></i> {reservation.user.email}
                {reservation.user.phone && (
                  <><br/><i className="bi bi-telephone me-1"></i> {reservation.user.phone}</>
                )}
              </div>
            </div>
          )}
          
          <div className="d-flex justify-content-between align-items-center mt-auto flex-wrap gap-2">
            <span className="fw-bold fs-5 text-primary">
              {formatPrice(reservation?.total_price || reservation?.f_price || reservation?.price || 0)}
            </span>
            
            <div className="d-flex gap-2 align-items-center flex-wrap">
              {/* [PAYMENT HOOK]  */}
              {/* {isUnpaid && (
                <button className="btn btn-success btn-sm">
                  <i className="bi bi-credit-card me-1"></i> Payer maintenant
                </button>
              )} */}

              {canReview(reservation) && (
                <Link to={`/service/${reservation?.service?.id}#reviews`} className="btn btn-outline-primary btn-sm">
                  <i className="bi bi-star me-1"></i> Laisser un avis
                </Link>
              )}
              {reservation?.has_review && (
                <span className="text-success small fw-medium mt-1">
                  <i className="bi bi-check-circle me-1"></i> Avis soumis
                </span>
              )}

              {canCancel(reservation) && onCancel && (
                <button className="btn btn-outline-danger btn-sm" onClick={() => onCancel(reservation.id)}>
                  Annuler
                </button>
              )}

              {/* Actions Button for Partner (Accept/Refuse) */}
              {actionButtons}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservationCard;
