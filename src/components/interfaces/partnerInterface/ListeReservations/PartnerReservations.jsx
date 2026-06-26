import React, { useState, useEffect, useContext, useMemo } from "react";
import { toast } from "@toast";
import { apiUrl, fileUrl, token } from "../../../common/http";
import { Authcontext } from "../../../authentication/Auth";
import "./PartnerReservations.css";

// Traductions
const TYPE_LABELS = {
    apartment: "Appartement",
    house: "Maison",
    villa: "Villa",
    studio: "Studio"
};

const RENTAL_MODE_LABELS = {
    daily: "Par nuit",
    monthly: "Par mois"
};

const STATUS_LABELS = {
    pending: "En attente",
    confirmed: "Confirmée",
    completed: "Terminée",
    cancelled: "Annulée"
};

// Configuration des badges de statut
const STATUS_CONFIG = {
    pending: { icon: "⏳", label: "En attente", className: "pr-status--pending" },
    confirmed: { icon: "✓", label: "Confirmée", className: "pr-status--confirmed" },
    completed: { icon: "✔", label: "Terminée", className: "pr-status--completed" },
    cancelled: { icon: "✕", label: "Annulée", className: "pr-status--cancelled" }
};

const PartnerReservations = () => {
    const { user } = useContext(Authcontext);

    // States
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(null); // id en cours de traitement
    const [activeTab, setActiveTab] = useState("all");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [confirmModal, setConfirmModal] = useState(null); // { type: "accept"|"reject", reservation: {...} }

    // Tabs configuration
    const tabs = useMemo(() => [
        { id: "all", label: "Toutes" },
        { id: "pending", label: STATUS_LABELS.pending },
        { id: "confirmed", label: STATUS_LABELS.confirmed },
        { id: "completed", label: STATUS_LABELS.completed },
        { id: "cancelled", label: STATUS_LABELS.cancelled }
    ], []);

    // Fetch reservations
    const fetchReservations = async () => {
        setLoading(true);
        try {
            const statusParam = activeTab === "all" ? "" : `&status=${activeTab}`;
            const response = await fetch(
                `${apiUrl}partner/reservations?page=${page}${statusParam}`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token()}`,
                        "Accept": "application/json"
                    }
                }
            );

            const result = await response.json();

            if (response.ok) {
                setReservations(result.data || []);
                setPagination(result.meta || null);
            } else {
                toast.error(result.message || "Erreur lors du chargement des demandes");
            }
        } catch (error) {
            toast.error("Erreur de connexion au serveur");
            console.error("Fetch error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user?.id) {
            fetchReservations();
        }
    }, [user?.id, page, activeTab]); // eslint-disable-line react-hooks/exhaustive-deps -- fetchReservations depends on user/page/activeTab

    // Handlers
    const handleTabChange = (tabId) => {
        setActiveTab(tabId);
        setPage(1);
    };

    const handleAccept = (reservation) => {
        setConfirmModal({ type: "accept", reservation });
    };

    const handleReject = (reservation) => {
        setConfirmModal({ type: "reject", reservation });
    };

    const handleConfirmAction = async () => {
        if (!confirmModal) return;

        const { type, reservation } = confirmModal;
        const newStatus = type === "accept" ? "confirmed" : "cancelled";

        setActionLoading(reservation.id);

        try {
            const response = await fetch(
                `${apiUrl}partner/reservations/${reservation.id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${token()}`,
                        "Accept": "application/json",
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ status: newStatus })
                }
            );

            const result = await response.json();

            if (response.ok) {
                toast.success(
                    type === "accept"
                        ? "Demande acceptée avec succès"
                        : "Demande refusée"
                );
                setConfirmModal(null);
                fetchReservations();
            } else {
                toast.error(result.message || "Une erreur est survenue");
            }
        } catch (error) {
            toast.error("Erreur de connexion au serveur");
            console.error("Action error:", error);
        } finally {
            setActionLoading(null);
        }
    };

    const handleCloseModal = () => {
        if (!actionLoading) {
            setConfirmModal(null);
        }
    };

    // Helper functions
    const getImageUrl = (reservation) => {
        if (reservation.service?.images?.length > 0) {
            return `${fileUrl}uploads/services/large/${reservation.service.images[0].name}`;
        }
        return null;
    };

    const getInitial = (title) => {
        return title ? title.charAt(0).toUpperCase() : "?";
    };

    const getTenantName = (reservation) => {
        return reservation.user?.name || reservation.guest_name || "Locataire inconnu";
    };

    const getTenantEmail = (reservation) => {
        return reservation.user?.email || reservation.guest_email || "";
    };

    const getTenantInitial = (reservation) => {
        const name = getTenantName(reservation);
        return name.charAt(0).toUpperCase();
    };

    const isGuest = (reservation) => {
        return !reservation.user && (reservation.guest_name || reservation.guest_email);
    };

    const getDurationLabel = (rentalMode, duration) => {
        if (rentalMode === "daily") {
            return `${duration} nuit${duration > 1 ? "s" : ""}`;
        }
        return `${duration} mois`;
    };

    const calculateEndDate = (startDate, duration, rentalMode) => {
        if (!startDate || !duration) return null;
        const start = new Date(startDate);
        if (rentalMode === "daily") {
            start.setDate(start.getDate() + duration);
        } else {
            start.setMonth(start.getMonth() + duration);
        }
        return start.toISOString().split("T")[0];
    };

    const formatDateDisplay = (dateStr) => {
        if (!dateStr) return "";
        return new Date(dateStr).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    const formatDateRange = (reservation) => {
        const startDate = reservation.start_date;
        const endDate = reservation.end_date || calculateEndDate(
            reservation.start_date,
            reservation.duration,
            reservation.rental_mode
        );

        const startFormatted = formatDateDisplay(startDate);
        const endFormatted = formatDateDisplay(endDate);

        return `Du ${startFormatted} au ${endFormatted}`;
    };

    const formatPriceDisplay = (price) => {
        return Number(price).toLocaleString("fr-TN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + " TND";
    };

    // Pagination logic
    const getVisiblePages = () => {
        const totalPages = pagination?.last_page || 1;
        const currentPage = page;
        const maxVisible = 5;

        if (totalPages <= maxVisible) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        let start = Math.max(1, currentPage - 2);
        let end = Math.min(totalPages, start + maxVisible - 1);

        if (end - start < maxVisible - 1) {
            start = Math.max(1, end - maxVisible + 1);
        }

        const pages = [];
        for (let i = start; i <= end; i++) {
            pages.push(i);
        }

        if (start > 1) {
            pages.unshift("...");
            pages.unshift(1);
        }
        if (end < totalPages) {
            pages.push("...");
            pages.push(totalPages);
        }

        return pages;
    };

    return (
        <div className="pr-page">
            {/* Header */}
            <div className="pr-header">
                <div className="pr-header-left">
                    <h1 className="pr-title">Demandes de réservation</h1>
                    <p className="pr-subtitle">Gérez les demandes de location de vos biens</p>
                </div>
                <div className="pr-header-right">
                    <span className="pr-count-badge">
                        {pagination?.total || reservations.length} demande{(pagination?.total || reservations.length) !== 1 ? "s" : ""}
                    </span>
                </div>
            </div>

            {/* Tabs */}
            <div className="pr-tabs-bar">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        className={`pr-tab-pill ${activeTab === tab.id ? "pr-tab-pill--active" : ""}`}
                        onClick={() => handleTabChange(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            {loading ? (
                // Loading skeleton - grille 2 colonnes
                <div className="pr-grid">
                    {[1, 2, 3, 4].map((i) => (
                        <div className="pr-skeleton-card" key={i}>
                            <div className="pr-skeleton-img pr-shimmer"></div>
                            <div className="pr-skeleton-body">
                                <div className="pr-skeleton-line pr-skeleton-line--title pr-shimmer"></div>
                                <div className="pr-skeleton-line pr-skeleton-line--meta pr-shimmer"></div>
                                <div className="pr-skeleton-tenant pr-shimmer"></div>
                                <div className="pr-skeleton-line pr-skeleton-line--short pr-shimmer"></div>
                                <div className="pr-skeleton-actions">
                                    <div className="pr-skeleton-btn pr-shimmer"></div>
                                    <div className="pr-skeleton-btn pr-shimmer"></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : reservations.length === 0 ? (
                // Empty state
                <div className="pr-empty">
                    <div className="pr-empty-icon">
                        <i className="bi bi-inbox"></i>
                    </div>
                    <h3 className="pr-empty-title">Aucune demande trouvée</h3>
                    <p className="pr-empty-text">Vous n'avez pas de demandes dans cette catégorie.</p>
                </div>
            ) : (
                <>
                    {/* Reservation cards - Grille 2 colonnes */}
                    <div className="pr-grid">
                        {reservations.map((reservation, index) => {
                            const imageUrl = getImageUrl(reservation);
                            const statusConf = STATUS_CONFIG[reservation.status] || STATUS_CONFIG.pending;
                            const showActions = reservation.status === "pending";
                            const isProcessing = actionLoading === reservation.id;
                            const isDisabled = actionLoading !== null && actionLoading !== reservation.id;

                            return (
                                <div
                                    className="pr-card"
                                    key={reservation.id}
                                    style={{ animationDelay: `${index * 0.05}s` }}
                                >
                                    {/* Image Section */}
                                    <div className="pr-card-image-wrap">
                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={reservation.service?.title || "Logement"}
                                                className="pr-card-image"
                                                onError={(e) => {
                                                    e.target.style.display = "none";
                                                    e.target.nextSibling.style.display = "flex";
                                                }}
                                            />
                                        ) : null}
                                        <div
                                            className="pr-card-img-placeholder"
                                            style={{ display: imageUrl ? "none" : "flex" }}
                                        >
                                            {getInitial(reservation.service?.title)}
                                        </div>

                                        {/* Status Badge Overlay */}
                                        <span className={`pr-card-status-badge ${statusConf.className}`}>
                                            {statusConf.icon} {statusConf.label}
                                        </span>
                                    </div>

                                    {/* Card Body */}
                                    <div className="pr-card-body">
                                        {/* Title & Location */}
                                        <h3 className="pr-card-title">
                                            {reservation.service?.title || "Logement"}
                                        </h3>

                                        <div className="pr-card-location">
                                            <span className="pr-card-icon">📍</span>
                                            <span>{reservation.service?.localisation || "Localisation non spécifiée"}</span>
                                            <span className="pr-location-separator">•</span>
                                            <span className="pr-card-icon">🏠</span>
                                            <span>{TYPE_LABELS[reservation.service?.type] || reservation.service?.type}</span>
                                        </div>

                                        {/* Tenant Block */}
                                        <div className="pr-tenant-block">
                                            <div className="pr-tenant-avatar">
                                                {getTenantInitial(reservation)}
                                            </div>
                                            <div className="pr-tenant-info">
                                                <div className="pr-tenant-name-row">
                                                    <span className="pr-tenant-name">{getTenantName(reservation)}</span>
                                                    {isGuest(reservation) && (
                                                        <span className="pr-guest-badge">👤 Visiteur</span>
                                                    )}
                                                </div>
                                                {getTenantEmail(reservation) && (
                                                    <span className="pr-tenant-email">
                                                        ✉ {getTenantEmail(reservation)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Dates */}
                                        <div className="pr-card-dates">
                                            <span className="pr-card-icon">📅</span>
                                            {formatDateRange(reservation)}
                                        </div>

                                        {/* Meta */}
                                        <div className="pr-card-meta">
                                            <span className="pr-card-icon">⏱</span>
                                            <span>{RENTAL_MODE_LABELS[reservation.rental_mode]}</span>
                                            <span className="pr-meta-separator">•</span>
                                            <span>Durée: {getDurationLabel(reservation.rental_mode, reservation.duration)}</span>
                                        </div>

                                        {/* Price */}
                                        <div className="pr-card-price">
                                            <span className="pr-card-icon">💰</span>
                                            {formatPriceDisplay(reservation.total_price)}
                                        </div>

                                        {/* Actions - Only for pending */}
                                        {showActions && (
                                            <div className="pr-card-actions">
                                                <button
                                                    className={`pr-btn-accept ${isProcessing ? "pr-btn--loading" : ""}`}
                                                    onClick={() => handleAccept(reservation)}
                                                    disabled={isProcessing || isDisabled}
                                                >
                                                    {isProcessing && confirmModal?.type === "accept" ? (
                                                        <>
                                                            <span className="pr-spinner"></span>
                                                            Traitement...
                                                        </>
                                                    ) : (
                                                        <>✓ Accepter</>
                                                    )}
                                                </button>
                                                <button
                                                    className={`pr-btn-reject ${isProcessing ? "pr-btn--loading" : ""}`}
                                                    onClick={() => handleReject(reservation)}
                                                    disabled={isProcessing || isDisabled}
                                                >
                                                    {isProcessing && confirmModal?.type === "reject" ? (
                                                        <>
                                                            <span className="pr-spinner pr-spinner--danger"></span>
                                                            Traitement...
                                                        </>
                                                    ) : (
                                                        <>✕ Refuser</>
                                                    )}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Pagination */}
                    {pagination && pagination.last_page > 1 && (
                        <nav className="pr-pagination">
                            <button
                                className="pr-page-btn pr-page-btn--nav"
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                aria-label="Page précédente"
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="15 18 9 12 15 6" />
                                </svg>
                            </button>

                            {getVisiblePages().map((pageNum, idx) => (
                                pageNum === "..." ? (
                                    <span key={`ellipsis-${idx}`} className="pr-page-ellipsis">...</span>
                                ) : (
                                    <button
                                        key={pageNum}
                                        className={`pr-page-btn ${page === pageNum ? "pr-page-btn--active" : ""}`}
                                        onClick={() => setPage(pageNum)}
                                    >
                                        {pageNum}
                                    </button>
                                )
                            ))}

                            <button
                                className="pr-page-btn pr-page-btn--nav"
                                onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
                                disabled={page === pagination.last_page}
                                aria-label="Page suivante"
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="9 18 15 12 9 6" />
                                </svg>
                            </button>
                        </nav>
                    )}
                </>
            )}

            {/* Confirmation Modal - Accept */}
            {confirmModal && confirmModal.type === "accept" && (
                <div className="pr-modal-overlay" onClick={handleCloseModal}>
                    <div className="pr-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="pr-modal-icon pr-modal-icon--success">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        </div>

                        <h2 className="pr-modal-title">Accepter cette demande ?</h2>

                        <div className="pr-modal-info-box">
                            <div className="pr-modal-info-row">
                                <span className="pr-card-icon">🏠</span>
                                <span>{confirmModal.reservation.service?.title || "Logement"}</span>
                            </div>
                            <div className="pr-modal-info-row">
                                <span className="pr-card-icon">👤</span>
                                <span>{getTenantName(confirmModal.reservation)}</span>
                            </div>
                            <div className="pr-modal-info-row">
                                <span className="pr-card-icon">📅</span>
                                <span>{formatDateRange(confirmModal.reservation)}</span>
                            </div>
                            <div className="pr-modal-info-row">
                                <span className="pr-card-icon">💰</span>
                                <span>{formatPriceDisplay(confirmModal.reservation.total_price)}</span>
                            </div>
                        </div>

                        <p className="pr-modal-notice pr-modal-notice--success">
                            ✓ Le locataire sera notifié par email
                        </p>

                        <div className="pr-modal-footer">
                            <button
                                className="pr-modal-btn pr-modal-btn--secondary"
                                onClick={handleCloseModal}
                                disabled={actionLoading !== null}
                            >
                                Annuler
                            </button>
                            <button
                                className="pr-modal-btn pr-modal-btn--success"
                                onClick={handleConfirmAction}
                                disabled={actionLoading !== null}
                            >
                                {actionLoading !== null ? (
                                    <>
                                        <span className="pr-spinner"></span>
                                        Traitement...
                                    </>
                                ) : (
                                    <>✓ Accepter</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal - Reject */}
            {confirmModal && confirmModal.type === "reject" && (
                <div className="pr-modal-overlay" onClick={handleCloseModal}>
                    <div className="pr-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="pr-modal-icon pr-modal-icon--danger">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </div>

                        <h2 className="pr-modal-title">Refuser cette demande ?</h2>

                        <div className="pr-modal-info-box">
                            <div className="pr-modal-info-row">
                                <span className="pr-card-icon">🏠</span>
                                <span>{confirmModal.reservation.service?.title || "Logement"}</span>
                            </div>
                            <div className="pr-modal-info-row">
                                <span className="pr-card-icon">👤</span>
                                <span>{getTenantName(confirmModal.reservation)}</span>
                            </div>
                            <div className="pr-modal-info-row">
                                <span className="pr-card-icon">📅</span>
                                <span>{formatDateRange(confirmModal.reservation)}</span>
                            </div>
                            <div className="pr-modal-info-row">
                                <span className="pr-card-icon">💰</span>
                                <span>{formatPriceDisplay(confirmModal.reservation.total_price)}</span>
                            </div>
                        </div>

                        <p className="pr-modal-notice pr-modal-notice--danger">
                            ✕ Le locataire sera notifié du refus
                        </p>

                        <div className="pr-modal-footer">
                            <button
                                className="pr-modal-btn pr-modal-btn--secondary"
                                onClick={handleCloseModal}
                                disabled={actionLoading !== null}
                            >
                                Annuler
                            </button>
                            <button
                                className="pr-modal-btn pr-modal-btn--danger"
                                onClick={handleConfirmAction}
                                disabled={actionLoading !== null}
                            >
                                {actionLoading !== null ? (
                                    <>
                                        <span className="pr-spinner pr-spinner--white"></span>
                                        Traitement...
                                    </>
                                ) : (
                                    <>✕ Refuser</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PartnerReservations;
