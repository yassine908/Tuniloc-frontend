import React, { useState, useEffect, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Star,
  Check,
  X,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Search,
  Inbox,
} from "lucide-react";
import "./ReviewsManagement.scss";
import { httpGet, httpPatch } from "../../../common/http";
import { useLanguage } from "../../../common/Language/LanguageContext";

const ReviewsManagement = () => {
  const { t } = useLanguage();
  const { searchQuery } = useOutletContext?.() || {};

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [pendingCount, setPendingCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [actionLoading, setActionLoading] = useState(null);

  /* ── Filtre dérivé via useMemo ── */
  const filteredReviews = useMemo(() => {
    if (!searchQuery) return reviews;
    const term = searchQuery.toLowerCase();
    return reviews.filter(
      (review) =>
        (review.user?.name || "").toLowerCase().includes(term) ||
        (review.service?.title || "").toLowerCase().includes(term) ||
        (review.service?.owner?.name || "").toLowerCase().includes(term) ||
        (review.comment || "").toLowerCase().includes(term),
    );
  }, [searchQuery, reviews]);

  /* ── Chargement initial inline dans useEffect ── */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const statusParam = activeTab !== "all" ? `&status=${activeTab}` : "";
        const response = await httpGet(
          `admin/reviews?page=${currentPage}${statusParam}`,
        );
        if (!response.ok) throw new Error("Failed to fetch reviews");
        const data = await response.json();
        if (!cancelled) {
          setReviews(data.data || []);
          setCurrentPage(data.meta?.current_page || 1);
          setLastPage(data.meta?.last_page || 1);
          if (data.pending_count !== undefined)
            setPendingCount(data.pending_count);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Error fetching reviews:", err);
          setReviews([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab, currentPage]);

  const handleStatusChange = async (reviewId, newStatus) => {
    setActionLoading(reviewId);
    try {
      const response = await httpPatch(`admin/reviews/${reviewId}/status`, {
        status: newStatus,
      });
      if (!response.ok) throw new Error("Failed to update status");
      setReviews((prev) =>
        prev.map((review) =>
          review.id === reviewId ? { ...review, status: newStatus } : review,
        ),
      );
      if (newStatus === "approved" || newStatus === "rejected") {
        setPendingCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("Error updating review status:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };
  const handlePageChange = (page) => {
    if (page >= 1 && page <= lastPage) setCurrentPage(page);
  };

  const truncateText = (text, maxLength = 80) => {
    if (!text) return "";
    return text.length > maxLength ? text.substring(0, maxLength) + "…" : text;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const renderStars = (rating) => (
    <div className="rating-stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={14}
          fill={star <= rating ? "#f59e0b" : "none"}
          color={star <= rating ? "#f59e0b" : "#d1d5db"}
        />
      ))}
    </div>
  );

  const statusConfig = {
    pending: {
      icon: Clock,
      label: t("En attente", "Pending", "قيد الانتظار"),
      cls: "pending",
    },
    approved: {
      icon: CheckCircle,
      label: t("Approuvé", "Approved", "موافق"),
      cls: "approved",
    },
    rejected: {
      icon: XCircle,
      label: t("Rejeté", "Rejected", "مرفوض"),
      cls: "rejected",
    },
  };

  const renderStatusBadge = (status) => {
    const cfg = statusConfig[status] || statusConfig.pending;
    const StatusIcon = cfg.icon;
    return (
      <span className={`badge-status ${cfg.cls}`}>
        <StatusIcon size={13} />
        {cfg.label}
      </span>
    );
  };

  const tabs = [
    { key: "all", label: t("Tous", "All", "الكل") },
    { key: "pending", label: t("En attente", "Pending", "قيد الانتظار") },
    { key: "approved", label: t("Approuvés", "Approved", "موافق عليها") },
    { key: "rejected", label: t("Rejetés", "Rejected", "مرفوضة") },
  ];

  return (
    <div className="reviews-management-container">
      <div className="reviews-header">
        <div className="header-left">
          <h2>
            {t("Gestion des avis", "Reviews Management", "إدارة المراجعات")}
          </h2>
          <span className="reviews-count">
            {loading ? (
              t("Chargement...", "Loading...", "جار التحميل...")
            ) : (
              <>
                {filteredReviews.length} {t("avis", "review", "مراجعة")}
                {searchQuery &&
                  ` (${reviews.length} ${t("au total", "total", "بالاجمالي")})`}
              </>
            )}
          </span>
        </div>
        <div className="filter-buttons">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={`filter-btn ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => handleTabChange(tab.key)}
            >
              {tab.label}
              {tab.key === "pending" && pendingCount > 0 && (
                <span className="filter-count">{pendingCount}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {searchQuery && !loading && (
        <div className="search-indicator">
          <span className="search-text">
            <Search size={14} />
            {t("Recherche active", "Active search", "بحث نشط")} : "{searchQuery}
            "
          </span>
          <span className="search-count">
            {filteredReviews.length} {t("resultat", "result", "نتيجة")}
            {filteredReviews.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {loading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <span>
            {t(
              "Chargement des avis...",
              "Loading reviews...",
              "جار تحميل المراجعات...",
            )}
          </span>
        </div>
      )}

      {!loading && filteredReviews.length === 0 && (
        <div className="empty-state">
          {searchQuery ? (
            <Search size={40} className="empty-icon" />
          ) : (
            <Inbox size={40} className="empty-icon" />
          )}
          <p className="empty-title">
            {searchQuery
              ? `${t("Aucun resultat trouve pour", "No result found for", "لا نتيجة لـ")} "${searchQuery}"`
              : t("Aucun avis trouve", "No reviews found", "لا توجد مراجعات")}
          </p>
          <p className="empty-description">
            {searchQuery
              ? t(
                  "Essayez avec d'autres mots-cles",
                  "Try different keywords",
                  "جرب كلمات مفتاحية اخرى",
                )
              : t(
                  "Les avis clients apparaitront ici",
                  "Customer reviews will appear here",
                  "ستظهر مراجعات العملاء هنا",
                )}
          </p>
        </div>
      )}

      {!loading && filteredReviews.length > 0 && (
        <>
          <div className="table-wrapper">
            <table className="reviews-table">
              <thead>
                <tr>
                  <th>{t("Client", "Client", "العميل")}</th>
                  <th>{t("Service", "Service", "الخدمة")}</th>
                  <th>{t("Proprietaire", "Owner", "المالك")}</th>
                  <th>{t("Note", "Rating", "التقييم")}</th>
                  <th>{t("Commentaire", "Comment", "التعليق")}</th>
                  <th>{t("Date", "Date", "التاريخ")}</th>
                  <th>{t("Statut", "Status", "الحالة")}</th>
                  <th className="th-actions">
                    {t("Actions", "Actions", "الاجراءات")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredReviews.map((review) => (
                  <tr key={review.id}>
                    <td className="td-user">
                      <div className="user-info">
                        <div className="user-avatar">
                          {(review.user?.name || "?")[0].toUpperCase()}
                        </div>
                        <span className="user-name">
                          {review.user?.name ||
                            t("Utilisateur", "User", "مستخدم")}
                        </span>
                      </div>
                    </td>
                    <td className="td-service">
                      <span className="cell-truncate">
                        {review.service?.title || "-"}
                      </span>
                    </td>
                    <td className="td-owner">
                      <span className="cell-truncate">
                        {review.service?.owner?.name || "-"}
                      </span>
                    </td>
                    <td className="td-rating">{renderStars(review.rating)}</td>
                    <td className="td-comment">
                      <span title={review.comment}>
                        {truncateText(review.comment)}
                      </span>
                    </td>
                    <td className="td-date">{formatDate(review.created_at)}</td>
                    <td className="td-status">
                      {renderStatusBadge(review.status)}
                    </td>
                    <td className="td-actions">
                      <div className="action-buttons">
                        {review.status !== "approved" && (
                          <button
                            className="btn-action btn-approve"
                            onClick={() =>
                              handleStatusChange(review.id, "approved")
                            }
                            disabled={actionLoading === review.id}
                            title={t("Approuver", "Approve", "موافقة")}
                          >
                            {actionLoading === review.id ? (
                              <span className="btn-spinner"></span>
                            ) : (
                              <Check size={15} />
                            )}
                          </button>
                        )}
                        {review.status !== "rejected" && (
                          <button
                            className="btn-action btn-reject"
                            onClick={() =>
                              handleStatusChange(review.id, "rejected")
                            }
                            disabled={actionLoading === review.id}
                            title={t("Rejeter", "Reject", "رفض")}
                          >
                            {actionLoading === review.id ? (
                              <span className="btn-spinner"></span>
                            ) : (
                              <X size={15} />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {lastPage > 1 && (
            <div className="pagination-wrapper">
              <button
                className="page-btn"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                <ChevronLeft size={16} />
                {t("Precedent", "Previous", "السابق")}
              </button>
              <span className="page-info">
                {t("Page", "Page", "صفحة")} {currentPage} {t("sur", "of", "من")}{" "}
                {lastPage}
              </span>
              <button
                className="page-btn"
                disabled={currentPage === lastPage}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                {t("Suivant", "Next", "التالي")}
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ReviewsManagement;
