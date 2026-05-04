import React, { useState, useEffect, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import { Table, Badge, Button, Spinner, Nav, Pagination } from "react-bootstrap";
import { Star, Check, X, MessageSquare } from "lucide-react";
import { apiUrl, token } from "../../../common/http";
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

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const statusParam = activeTab !== "all" ? `&status=${activeTab}` : "";
      const response = await fetch(
        `${apiUrl}admin/reviews?page=${currentPage}${statusParam}`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token()}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch reviews");
      }

      const data = await response.json();
      setReviews(data.data || []);
      setCurrentPage(data.meta?.current_page || 1);
      setLastPage(data.meta?.last_page || 1);

      // Count pending reviews
      if (data.pending_count !== undefined) {
        setPendingCount(data.pending_count);
      }
    } catch (err) {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, currentPage]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleStatusChange = async (reviewId, newStatus) => {
    setActionLoading(reviewId);
    try {
      const response = await fetch(`${apiUrl}admin/reviews/${reviewId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Failed to update status");
      }

      // Update locally
      setReviews((prev) =>
        prev.map((review) =>
          review.id === reviewId ? { ...review, status: newStatus } : review
        )
      );

      // Update pending count
      if (newStatus === "approved" || newStatus === "rejected") {
        setPendingCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      // Error silently handled
    } finally {
      setActionLoading(null);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= lastPage) {
      setCurrentPage(page);
    }
  };

  const truncateText = (text, maxLength = 80) => {
    if (!text) return "";
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const renderStars = (rating) => {
    return (
      <div className="d-flex align-items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={14}
            fill={star <= rating ? "#f59e0b" : "none"}
            color={star <= rating ? "#f59e0b" : "#dee2e6"}
          />
        ))}
      </div>
    );
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: "warning",
      approved: "success",
      rejected: "danger",
    };
    const labels = {
      pending: t("En attente", "Pending", "قيد الانتظار"),
      approved: t("Approuvé", "Approved", "موافق"),
      rejected: t("Rejeté", "Rejected", "مرفوض"),
    };
    return <Badge bg={variants[status] || "secondary"}>{labels[status] || status}</Badge>;
  };

  // Filter reviews based on search query
  const filteredReviews = searchQuery
    ? reviews.filter(
        (review) =>
          (review.user?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
          (review.service?.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
          (review.service?.owner?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
          (review.comment || "").toLowerCase().includes(searchQuery.toLowerCase())
      )
    : reviews;

  return (
    <div className="p-4">
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex align-items-center gap-3">
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MessageSquare size={24} color="white" />
          </div>
          <div>
            <h1 className="h4 mb-0 fw-bold">
              {t("Gestion des avis", "Reviews Management", "إدارة المراجعات")}
              {pendingCount > 0 && (
                <Badge bg="danger" className="ms-2" pill>
                  {pendingCount}
                </Badge>
              )}
            </h1>
            <p className="text-muted mb-0 small">
              {t(
                "Modérer et gérer les avis clients",
                "Moderate and manage customer reviews",
                "إدارة مراجعات العملاء"
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Nav variant="tabs" className="mb-4">
        <Nav.Item>
          <Nav.Link active={activeTab === "all"} onClick={() => handleTabChange("all")}>
            {t("Tous", "All", "الكل")}
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link active={activeTab === "pending"} onClick={() => handleTabChange("pending")}>
            {t("En attente", "Pending", "قيد الانتظار")}
            {pendingCount > 0 && (
              <Badge bg="warning" className="ms-2" pill>
                {pendingCount}
              </Badge>
            )}
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link active={activeTab === "approved"} onClick={() => handleTabChange("approved")}>
            {t("Approuvés", "Approved", "موافق عليها")}
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link active={activeTab === "rejected"} onClick={() => handleTabChange("rejected")}>
            {t("Rejetés", "Rejected", "مرفوضة")}
          </Nav.Link>
        </Nav.Item>
      </Nav>

      {/* Table */}
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <MessageSquare size={48} className="mb-3 opacity-50" />
          <p>{t("Aucun avis trouvé", "No reviews found", "لا توجد مراجعات")}</p>
        </div>
      ) : (
        <>
          <Table striped hover responsive>
            <thead>
              <tr>
                <th>{t("Client", "Client", "العميل")}</th>
                <th>{t("Service", "Service", "الخدمة")}</th>
                <th>{t("Propriétaire", "Owner", "المالك")}</th>
                <th>{t("Note", "Rating", "التقييم")}</th>
                <th>{t("Commentaire", "Comment", "التعليق")}</th>
                <th>{t("Date", "Date", "التاريخ")}</th>
                <th>{t("Statut", "Status", "الحالة")}</th>
                <th>{t("Actions", "Actions", "الإجراءات")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredReviews.map((review) => (
                <tr key={review.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          backgroundColor: "#1e293b",
                          color: "#fff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {(review.user?.name || "?")[0].toUpperCase()}
                      </div>
                      <span>{review.user?.name || "Utilisateur"}</span>
                    </div>
                  </td>
                  <td>
                    <span className="text-truncate" style={{ maxWidth: 150, display: "inline-block" }}>
                      {review.service?.title || "-"}
                    </span>
                  </td>
                  <td>
                    <span className="text-truncate" style={{ maxWidth: 120, display: "inline-block" }}>
                      {review.service?.owner?.name || "-"}
                    </span>
                  </td>
                  <td>{renderStars(review.rating)}</td>
                  <td>
                    <span title={review.comment}>{truncateText(review.comment)}</span>
                  </td>
                  <td>{formatDate(review.created_at)}</td>
                  <td>{getStatusBadge(review.status)}</td>
                  <td>
                    <div className="d-flex gap-2">
                      {review.status !== "approved" && (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleStatusChange(review.id, "approved")}
                          disabled={actionLoading === review.id}
                        >
                          {actionLoading === review.id ? (
                            <Spinner size="sm" />
                          ) : (
                            <Check size={16} />
                          )}
                        </Button>
                      )}
                      {review.status !== "rejected" && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleStatusChange(review.id, "rejected")}
                          disabled={actionLoading === review.id}
                        >
                          {actionLoading === review.id ? (
                            <Spinner size="sm" />
                          ) : (
                            <X size={16} />
                          )}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          {/* Pagination */}
          {lastPage > 1 && (
            <div className="d-flex justify-content-center">
              <Pagination>
                <Pagination.Prev
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  {t("Précédent", "Previous", "السابق")}
                </Pagination.Prev>
                <Pagination.Item active>{currentPage}</Pagination.Item>
                <Pagination.Next
                  disabled={currentPage === lastPage}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  {t("Suivant", "Next", "التالي")}
                </Pagination.Next>
              </Pagination>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ReviewsManagement;
