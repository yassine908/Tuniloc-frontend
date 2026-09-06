import React, { useState, useEffect, useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import { toast } from "@toast";
import { useReservations } from "../../../reservations/useReservations";
import { STATUS_LABELS, formatDateDisplay } from "../../../reservations/reservationHelpers";
import { Authcontext } from "../../../authentication/Auth";
import { serviceImageUrl } from "../../../common/cloudinaryUrl";
import "./ClientReservations.css";

// Traductions
const TYPE_LABELS = {
    apartment: "Appartement",
    house: "Maison",
    villa: "Villa"
};

const RENTAL_MODE_LABELS = {
    daily: "Par nuit",
    monthly: "Par mois"
};

// Configuration des badges de statut
const STATUS_CONFIG = {
    pending: { icon: "⏳", label: "En attente", className: "cr-status--pending" },
    confirmed: { icon: "✓", label: "Confirmée", className: "cr-status--confirmed" },
    completed: { icon: "✔", label: "Terminée", className: "cr-status--completed" },
    cancelled: { icon: "✕", label: "Annulée", className: "cr-status--cancelled" }
};

const ClientReservations = () => {
    const { user } = useContext(Authcontext);
    const {
        loading,
        pagination,
        fetchMyReservations,
        cancelReservation
    } = useReservations();

    const [activeTab, setActiveTab] = useState("all");
    const [page, setPage] = useState(1);
    const [cancelModalOpen, setCancelModalOpen] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState(null);
    const [myReservations, setMyReservations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Tabs configuration
    const tabs = useMemo(() => [
        { id: "all", label: "Toutes" },
        { id: "pending", label: STATUS_LABELS.pending },
        { id: "confirmed", label: STATUS_LABELS.confirmed },
        { id: "completed", label: STATUS_LABELS.completed },
        { id: "cancelled", label: STATUS_LABELS.cancelled }
    ], []);

    // Fetch reservations
    useEffect(() => {
        const loadReservations = async () => {
            if (user?.id) {
                setIsLoading(true);
                const filters = {
                    page,
                    status: activeTab === "all" ? undefined : activeTab
                };
                const { data, error } = await fetchMyReservations(filters);
                if (data) {
                    setMyReservations(Array.isArray(data) ? data : (data.data ?? []));
                } else if (error) {
                    toast.error(error);
                }
                setIsLoading(false);
            }
        };
        loadReservations();
    }, [user?.id, page, activeTab, fetchMyReservations]);

    // Handlers
    const handleTabChange = (tabId) => {
        setActiveTab(tabId);
        setPage(1);
    };

    const handleCancelClick = (reservation) => {
        setSelectedReservation(reservation);
        setCancelModalOpen(true);
    };

    const handleConfirmCancel = async () => {
        if (!selectedReservation) return;
        const { data, error } = await cancelReservation(selectedReservation.id);
        if (data) {
            toast.success("Réservation annulée avec succès");
            setCancelModalOpen(false);
            setSelectedReservation(null);
            // Reload reservations
            const filters = {
                page,
                status: activeTab === "all" ? undefined : activeTab
            };
            const result = await fetchMyReservations(filters);
            if (result.data) {
                setMyReservations(Array.isArray(result.data) ? result.data : (result.data.data ?? []));
            }
        } else if (error) {
            toast.error(error);
        }
    };

    const handleCloseModal = () => {
        if (!loading.cancel) {
            setCancelModalOpen(false);
            setSelectedReservation(null);
        }
    };

    // Helper functions
    const getImageUrl = (reservation) => {
        if (reservation.service?.images?.length > 0) {
            return serviceImageUrl(reservation.service.images[0], "large");
        }
        return serviceImageUrl(reservation.service?.image, "large");
    };

    const getInitial = (title) => {
        return title ? title.charAt(0).toUpperCase() : "?";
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

        // Add ellipsis indicators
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

    const isCancelling = loading.cancel;

    return (
        <div className="cr-page">
            {/* Header */}
            <div className="cr-header">
                <div className="cr-header-left">
                    <h1 className="cr-title">Mes Réservations</h1>
                    <p className="cr-subtitle">Gérez et suivez toutes vos réservations</p>
                </div>
                <div className="cr-header-right">
                    <span className="cr-count-badge">
                        {pagination?.total || myReservations.length} réservation{(pagination?.total || myReservations.length) !== 1 ? "s" : ""}
                    </span>
                </div>
            </div>

            {/* Tabs */}
            <div className="cr-tabs-bar">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        className={`cr-tab-pill ${activeTab === tab.id ? "cr-tab-pill--active" : ""}`}
                        onClick={() => handleTabChange(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            {isLoading ? (
                // Loading skeleton
                <div className="cr-list">
                    {[1, 2, 3].map((i) => (
                        <div className="cr-skeleton-card" key={i}>
                            <div className="cr-skeleton-img cr-shimmer"></div>
                            <div className="cr-skeleton-body">
                                <div className="cr-skeleton-line cr-skeleton-line--title cr-shimmer"></div>
                                <div className="cr-skeleton-line cr-skeleton-line--meta cr-shimmer"></div>
                                <div className="cr-skeleton-line cr-skeleton-line--short cr-shimmer"></div>
                                <div className="cr-skeleton-badge cr-shimmer"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : myReservations.length === 0 ? (
                // Empty state
                <div className="cr-empty">
                    <div className="cr-empty-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                            <line x1="9" y1="16" x2="15" y2="16" />
                        </svg>
                    </div>
                    <h3 className="cr-empty-title">Aucune réservation trouvée</h3>
                    <p className="cr-empty-text">Vous n'avez pas de réservations dans cette catégorie.</p>
                    <Link to="/homes" className="cr-empty-btn">
                        Explorer les hébergements
                    </Link>
                </div>
            ) : (
                <>
                    {/* Reservation cards */}
                    <div className="cr-list">
                        {myReservations.map((reservation, index) => {
                            const imageUrl = getImageUrl(reservation);
                            const statusConf = STATUS_CONFIG[reservation.status] || STATUS_CONFIG.pending;

                            return (
                                <div
                                    className="cr-card"
                                    key={reservation.id}
                                    style={{ animationDelay: `${index * 0.05}s` }}
                                >
                                    <div className="cr-card-img-wrap">
                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={reservation.service?.title || "Logement"}
                                                className="cr-card-img"
                                                onError={(e) => {
                                                    e.target.style.display = "none";
                                                    e.target.nextSibling.style.display = "flex";
                                                }}
                                            />
                                        ) : null}
                                        <div
                                            className="cr-card-img-placeholder"
                                            style={{ display: imageUrl ? "none" : "flex" }}
                                        >
                                            {getInitial(reservation.service?.title)}
                                        </div>
                                    </div>

                                    <div className="cr-card-body">
                                        <div className="cr-card-top">
                                            <h3 className="cr-card-title">
                                                {reservation.service?.title || "Logement"}
                                            </h3>
                                            <span className={`cr-status-badge ${statusConf.className}`}>
                                                {statusConf.icon} {statusConf.label}
                                            </span>
                                        </div>

                                        <div className="cr-card-location">
                                            <span className="cr-card-icon">📍</span>
                                            {reservation.service?.localisation || "Localisation non spécifiée"}
                                        </div>

                                        <div className="cr-card-meta">
                                            <span>
                                                <span className="cr-card-icon">🏠</span>
                                                {TYPE_LABELS[reservation.service?.type] || reservation.service?.type}
                                            </span>
                                            <span className="cr-meta-separator">•</span>
                                            <span>{RENTAL_MODE_LABELS[reservation.rental_mode]}</span>
                                            <span className="cr-meta-separator">•</span>
                                            <span>Durée: {getDurationLabel(reservation.rental_mode, reservation.duration)}</span>
                                        </div>

                                        <div className="cr-card-dates">
                                            <span className="cr-card-icon">📅</span>
                                            {formatDateRange(reservation)}
                                        </div>

                                        <div className="cr-card-divider"></div>

                                        <div className="cr-card-footer">
                                            <div className="cr-price">
                                                Total : {formatPriceDisplay(reservation.total_price)}
                                            </div>
                                            {reservation.status === "pending" && (
                                                <button
                                                    className="cr-cancel-btn"
                                                    onClick={() => handleCancelClick(reservation)}
                                                >
                                                    Annuler
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Pagination */}
                    {pagination && pagination.last_page > 1 && (
                        <nav className="cr-pagination">
                            <button
                                className="cr-page-btn cr-page-btn--nav"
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
                                    <span key={`ellipsis-${idx}`} className="cr-page-ellipsis">...</span>
                                ) : (
                                    <button
                                        key={pageNum}
                                        className={`cr-page-btn ${page === pageNum ? "cr-page-btn--active" : ""}`}
                                        onClick={() => setPage(pageNum)}
                                    >
                                        {pageNum}
                                    </button>
                                )
                            ))}

                            <button
                                className="cr-page-btn cr-page-btn--nav"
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

            {/* Cancel Modal */}
            {cancelModalOpen && selectedReservation && (
                <div className="cr-modal-overlay" onClick={handleCloseModal}>
                    <div className="cr-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="cr-modal-warning-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                                <line x1="12" y1="9" x2="12" y2="13" />
                                <line x1="12" y1="17" x2="12.01" y2="17" />
                            </svg>
                        </div>

                        <h2 className="cr-modal-title">Annuler la réservation ?</h2>

                        <div className="cr-modal-info-box">
                            <div className="cr-modal-info-row">
                                <span className="cr-card-icon">🏠</span>
                                {selectedReservation.service?.title || "Logement"}
                            </div>
                            <div className="cr-modal-info-row">
                                <span className="cr-card-icon">📅</span>
                                {formatDateRange(selectedReservation)}
                            </div>
                            <div className="cr-modal-info-row">
                                <span className="cr-card-icon">💰</span>
                                {formatPriceDisplay(selectedReservation.total_price)}
                            </div>
                        </div>

                        <p className="cr-modal-warning-text">
                            ⚠ Cette action est définitive
                        </p>

                        <div className="cr-modal-footer">
                            <button
                                className="cr-modal-btn cr-modal-btn--secondary"
                                onClick={handleCloseModal}
                                disabled={isCancelling}
                            >
                                Retour
                            </button>
                            <button
                                className="cr-modal-btn cr-modal-btn--danger"
                                onClick={handleConfirmCancel}
                                disabled={isCancelling}
                            >
                                {isCancelling ? (
                                    <>
                                        <span className="cr-spinner"></span>
                                        Annulation...
                                    </>
                                ) : (
                                    "Confirmer l'annulation"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientReservations;
