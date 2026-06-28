import React, { useEffect, useState, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import {
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  Trash2,
  RotateCcw,
  AlertTriangle,
  FileText,
  Search,
  Inbox,
  X,
} from "lucide-react";
import "./ListePartnerRequest.scss";
import { httpGet, httpPost, httpDelete } from "../../../common/http";
import { toast } from "@toast";
import { useLanguage } from "../../../common/Language/LanguageContext";
import { resolveAvatarUrl } from "../../../common/Avatar/profileUtils";

const UserAvatar = ({ user, fallbackText }) => {
  const [imageError, setImageError] = useState(false);
  const profileImage = user?.profileImageUrl || user?.profile_image_url || "";
  const avatarUrl = !imageError
    ? profileImage || resolveAvatarUrl(user || {})
    : "";
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={user?.name || fallbackText}
        className="user-avatar-image"
        onError={() => setImageError(true)}
      />
    );
  }
  return <span>{fallbackText}</span>;
};

const ListePartnerRequest = () => {
  const { language, t } = useLanguage();
  const context = useOutletContext();
  const searchQuery = context?.searchQuery || "";

  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [revokeReason, setRevokeReason] = useState("");

  /* ── Filtre dérivé via useMemo ── */
  const filteredRequests = useMemo(() => {
    if (!searchQuery || searchQuery.trim() === "") return requests;
    const term = searchQuery.toLowerCase().trim();
    return requests.filter((request) => {
      const nameMatch = request.user?.name?.toLowerCase().includes(term);
      const emailMatch = request.user?.email?.toLowerCase().includes(term);
      const companyMatch = request.company_name?.toLowerCase().includes(term);
      const statusMatch = request.status?.toLowerCase().includes(term);
      return nameMatch || emailMatch || companyMatch || statusMatch;
    });
  }, [searchQuery, requests]);

  const fetchStats = async () => {
    try {
      const res = await httpGet("admin/partner-requests-statistics");
      const result = await res.json();
      if (result.success && result.data) setStats(result.data);
    } catch (error) {
      console.error("Error fetching statistics:", error);
    }
  };

  /* ── Refresh manuel / après mutation ── */
  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      let path = "admin/partner-requests?per_page=100";
      if (selectedStatus !== "all") path += `&status=${selectedStatus}`;
      const res = await httpGet(path);
      const result = await res.json();
      if (result?.success && result?.data) {
        setRequests(result.data);
      } else {
        toast.error(
          t(
            "Format de donnees incorrect",
            "Invalid data format",
            "تنسيق البيانات غير صحيح",
          ),
        );
      }
    } catch (error) {
      console.error("Error fetching requests:", error);
      toast.error(
        t(
          "Erreur lors du chargement des demandes",
          "Error while loading requests",
          "حدث خطأ أثناء تحميل الطلبات",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* ── Chargement initial (IIFE async dans useEffect) ── */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        let path = "admin/partner-requests?per_page=100";
        if (selectedStatus !== "all") path += `&status=${selectedStatus}`;
        const res = await httpGet(path);
        const result = await res.json();
        if (!cancelled && result?.success && result?.data) {
          setRequests(result.data);
        } else if (!cancelled) {
          toast.error(
            t(
              "Format de donnees incorrect",
              "Invalid data format",
              "تنسيق البيانات غير صحيح",
            ),
          );
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Error fetching requests:", error);
          toast.error(
            t(
              "Erreur lors du chargement des demandes",
              "Error while loading requests",
              "حدث خطأ أثناء تحميل الطلبات",
            ),
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    // fetchStats n'a pas de setState synchrone problématique (juste setStats après await)
    fetchStats();
    return () => {
      cancelled = true;
    };
  }, [selectedStatus, t]);

  const approveRequest = async (id) => {
    if (
      window.confirm(
        t(
          "Etes-vous sur de vouloir approuver cette demande de partenariat ?",
          "Are you sure you want to approve this partnership request?",
          "هل انت متأكد من الموافقة على طلب الشراكة هذا؟",
        ),
      )
    ) {
      try {
        const res = await httpPost(`admin/partner-requests/${id}/approve`);
        const result = await res.json();
        if (result.success) {
          toast.success(
            t(
              "Demande approuvee avec succes !",
              "Request approved successfully!",
              "تمت الموافقة على الطلب بنجاح!",
            ),
          );
          fetchRequests();
          fetchStats();
        } else {
          toast.error(
            result.message ||
              t(
                "Erreur lors de l'approbation",
                "Error while approving",
                "حدث خطأ أثناء الموافقة",
              ),
          );
        }
      } catch (error) {
        console.error("Error approving:", error);
        toast.error(
          t(
            "Erreur lors de l'approbation de la demande",
            "Error while approving request",
            "حدث خطأ أثناء الموافقة على الطلب",
          ),
        );
      }
    }
  };

  const openRejectModal = (request) => {
    setSelectedRequest(request);
    setRejectionReason("");
    setShowRejectModal(true);
  };

  const rejectRequest = async () => {
    if (!rejectionReason.trim() || rejectionReason.trim().length < 10) {
      toast.error(
        t(
          "Le motif de refus doit contenir au moins 10 caracteres",
          "Rejection reason must be at least 10 characters",
          "يجب ان يكون سبب الرفض 10 احرف على الاقل",
        ),
      );
      return;
    }
    try {
      const res = await httpPost(
        `admin/partner-requests/${selectedRequest.id}/reject`,
        { rejection_reason: rejectionReason },
      );
      const result = await res.json();
      if (result.success) {
        toast.success(
          t(
            "Demande refusee avec succes",
            "Request rejected successfully",
            "تم رفض الطلب بنجاح",
          ),
        );
        setShowRejectModal(false);
        setSelectedRequest(null);
        setRejectionReason("");
        fetchRequests();
        fetchStats();
      } else {
        toast.error(
          result.message ||
            t(
              "Erreur lors du refus",
              "Error while rejecting",
              "حدث خطأ أثناء الرفض",
            ),
        );
      }
    } catch (error) {
      console.error("Error rejecting:", error);
      toast.error(
        t(
          "Erreur lors du refus de la demande",
          "Error while rejecting request",
          "حدث خطأ أثناء رفض الطلب",
        ),
      );
    }
  };

  const openRevokeModal = (request) => {
    setSelectedRequest(request);
    setRevokeReason("");
    setShowRevokeModal(true);
  };

  const revokePartnership = async () => {
    try {
      const res = await httpPost(
        `admin/partner-requests/${selectedRequest.id}/revoke`,
        { reason: revokeReason || null },
      );
      const result = await res.json();
      if (result.success) {
        toast.success(
          t(
            "Partenariat revoque avec succes !",
            "Partnership revoked successfully!",
            "تم إلغاء الشراكة بنجاح!",
          ),
        );
        setShowRevokeModal(false);
        setSelectedRequest(null);
        setRevokeReason("");
        fetchRequests();
        fetchStats();
      } else {
        toast.error(
          result.message ||
            t(
              "Erreur lors de la revocation",
              "Error while revoking",
              "حدث خطأ أثناء الإلغاء",
            ),
        );
      }
    } catch (error) {
      console.error("Error revoking:", error);
      toast.error(
        t(
          "Erreur lors de la revocation du partenariat",
          "Error while revoking partnership",
          "حدث خطأ أثناء إلغاء الشراكة",
        ),
      );
    }
  };

  const destroyPartner = async (id) => {
    if (
      window.confirm(
        t(
          "Etes-vous sur de vouloir supprimer ce partenaire ? Son role sera remis a client.",
          "Are you sure you want to remove this partner? Their role will be reset to client.",
          "هل انت متأكد من حذف هذا الشريك؟ سيتم اعادة دوره الى عميل.",
        ),
      )
    ) {
      try {
        const res = await httpDelete(`admin/partner-requests/${id}/partner`);
        const result = await res.json();
        if (result.success) {
          toast.success(
            t(
              "Partenaire supprime avec succes !",
              "Partner removed successfully!",
              "تم حذف الشريك بنجاح!",
            ),
          );
          fetchRequests();
          fetchStats();
        } else {
          toast.error(
            result.message ||
              t(
                "Erreur lors de la suppression",
                "Error while deleting",
                "حدث خطأ أثناء الحذف",
              ),
          );
        }
      } catch (error) {
        console.error("Error deleting:", error);
        toast.error(
          t(
            "Erreur lors de la suppression du partenaire",
            "Error while deleting partner",
            "حدث خطأ أثناء حذف الشريك",
          ),
        );
      }
    }
  };

  const downloadDocument = async (requestId, documentId, fileName) => {
    try {
      const path = `admin/partner-requests/${requestId}/documents/${documentId}/download`;
      const response = await httpGet(path);
      if (!response.ok) {
        const error = await response.json();
        toast.error(
          error.message ||
            t(
              "Erreur lors du telechargement",
              "Error while downloading",
              "حدث خطأ أثناء التنزيل",
            ),
        );
        return;
      }
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      toast.success(
        t(
          "Telechargement reussi !",
          "Download successful!",
          "تم التنزيل بنجاح!",
        ),
      );
    } catch (error) {
      console.error("Error downloading:", error);
      toast.error(
        t(
          "Erreur lors du telechargement du document",
          "Error while downloading document",
          "حدث خطأ أثناء تنزيل المستند",
        ),
      );
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(
      language === "ar" ? "ar-TN" : language === "en" ? "en-US" : "fr-FR",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      },
    );
  };

  const statusConfig = {
    pending: {
      icon: Clock,
      label: t("En attente", "Pending", "قيد الانتظار"),
      cls: "pending",
    },
    approved: {
      icon: CheckCircle,
      label: t("Approuvee", "Approved", "موافق عليها"),
      cls: "approved",
    },
    rejected: {
      icon: XCircle,
      label: t("Refusee", "Rejected", "مرفوضة"),
      cls: "rejected",
    },
    revoked: {
      icon: XCircle,
      label: t("Revoquee", "Revoked", "ملغاة"),
      cls: "revoked",
    },
  };

  return (
    <div className="partner-requests-container">
      <div className="stats-cards">
        <div className="stat-card stat-total">
          <div className="stat-icon">
            <BarChart3 size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">
              {t("Total Demandes", "Total Requests", "اجمالي الطلبات")}
            </span>
          </div>
        </div>
        <div className="stat-card stat-pending">
          <div className="stat-icon">
            <Clock size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">
              {t("En Attente", "Pending", "قيد الانتظار")}
            </span>
          </div>
        </div>
        <div className="stat-card stat-approved">
          <div className="stat-icon">
            <CheckCircle size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.approved}</span>
            <span className="stat-label">
              {t("Approuvees", "Approved", "موافق عليها")}
            </span>
          </div>
        </div>
        <div className="stat-card stat-rejected">
          <div className="stat-icon">
            <XCircle size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.rejected}</span>
            <span className="stat-label">
              {t("Refusees", "Rejected", "مرفوضة")}
            </span>
          </div>
        </div>
      </div>

      <div className="requests-header">
        <div className="header-left">
          <h2>
            {t(
              "Demandes de Partenariat",
              "Partnership Requests",
              "طلبات الشراكة",
            )}
          </h2>
          <span className="requests-count">
            {isLoading ? (
              t("Chargement...", "Loading...", "جار التحميل...")
            ) : (
              <>
                {filteredRequests.length} {t("demande", "request", "طلب")}
                {filteredRequests.length !== 1 ? "s" : ""}
                {searchQuery &&
                  ` (${requests.length} ${t("au total", "total", "بالاجمالي")})`}
              </>
            )}
          </span>
        </div>
        <div className="filter-buttons">
          {["all", "pending", "approved", "rejected"].map((key) => (
            <button
              key={key}
              className={`filter-btn ${selectedStatus === key ? "active" : ""}`}
              onClick={() => setSelectedStatus(key)}
            >
              {key === "all"
                ? t("Toutes", "All", "الكل")
                : key === "pending"
                  ? t("En attente", "Pending", "قيد الانتظار")
                  : key === "approved"
                    ? t("Approuvees", "Approved", "موافق عليها")
                    : t("Refusees", "Rejected", "مرفوضة")}
            </button>
          ))}
        </div>
      </div>

      {searchQuery && !isLoading && (
        <div className="search-indicator">
          <span className="search-text">
            <Search size={14} />
            {t("Recherche active", "Active search", "بحث نشط")} : "{searchQuery}
            "
          </span>
          <span className="search-count">
            {filteredRequests.length} {t("resultat", "result", "نتيجة")}
            {filteredRequests.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {isLoading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <span>
            {t(
              "Chargement des demandes...",
              "Loading requests...",
              "جار تحميل الطلبات...",
            )}
          </span>
        </div>
      )}

      {!isLoading && filteredRequests.length > 0 && (
        <div className="table-wrapper">
          <table className="requests-table">
            <thead>
              <tr>
                <th className="th-id">ID</th>
                <th>{t("Utilisateur", "User", "المستخدم")}</th>
                <th>{t("Documents", "Documents", "المستندات")}</th>
                <th>{t("Date", "Date", "التاريخ")}</th>
                <th>{t("Statut", "Status", "الحالة")}</th>
                <th className="th-actions">
                  {t("Actions", "Actions", "الاجراءات")}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((request) => {
                const status =
                  statusConfig[request.status] || statusConfig.pending;
                const StatusIcon = status.icon;
                return (
                  <tr key={request.id}>
                    <td className="td-id">#{request.id}</td>
                    <td className="td-user">
                      <div className="user-info">
                        <div className="user-avatar">
                          <UserAvatar
                            user={request.user}
                            fallbackText={
                              request.user?.name?.charAt(0).toUpperCase() || "U"
                            }
                          />
                        </div>
                        <div className="user-details">
                          <strong>{request.user?.name}</strong>
                          <span className="user-email">
                            {request.user?.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="td-documents">
                      {request.documents && request.documents.length > 0 ? (
                        <div className="documents-list">
                          {request.documents.map((doc) => (
                            <button
                              key={doc.id}
                              className="btn-download"
                              onClick={() =>
                                downloadDocument(
                                  request.id,
                                  doc.id,
                                  doc.file_name,
                                )
                              }
                              title={`${t("Telecharger", "Download", "تنزيل")}: ${doc.file_name}`}
                            >
                              <FileText size={13} />
                              <span className="doc-name">
                                {doc.file_name?.substring(0, 18)}
                                {doc.file_name?.length > 18 ? "…" : ""}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="no-documents">
                          {t("Aucun document", "No document", "لا يوجد مستند")}
                        </span>
                      )}
                    </td>
                    <td className="td-date">
                      {formatDate(request.created_at)}
                    </td>
                    <td className="td-status">
                      <span className={`badge-status ${status.cls}`}>
                        <StatusIcon size={13} />
                        {status.label}
                      </span>
                      {request.rejection_reason && (
                        <div
                          className="rejection-reason"
                          title={request.rejection_reason}
                        >
                          {t("Motif", "Reason", "السبب")}:{" "}
                          {request.rejection_reason.substring(0, 30)}…
                        </div>
                      )}
                    </td>
                    <td className="td-actions">
                      <div className="action-buttons">
                        {request.status === "pending" && (
                          <>
                            <button
                              className="btn-action btn-approve"
                              onClick={() => approveRequest(request.id)}
                              title={t("Approuver", "Approve", "موافقة")}
                            >
                              <CheckCircle size={14} />
                              {t("Approuver", "Approve", "موافقة")}
                            </button>
                            <button
                              className="btn-action btn-reject"
                              onClick={() => openRejectModal(request)}
                              title={t("Refuser", "Reject", "رفض")}
                            >
                              <XCircle size={14} />
                              {t("Refuser", "Reject", "رفض")}
                            </button>
                          </>
                        )}
                        {request.status === "approved" && (
                          <>
                            {request.cancellation_requested && (
                              <span className="badge-cancellation">
                                <AlertTriangle size={12} />
                                {t(
                                  "Annulation demandee",
                                  "Cancellation requested",
                                  "طلب إلغاء",
                                )}
                              </span>
                            )}
                            <button
                              className="btn-action btn-revoke"
                              onClick={() => openRevokeModal(request)}
                              title={t(
                                "Annuler le partenariat",
                                "Revoke partnership",
                                "إلغاء الشراكة",
                              )}
                            >
                              <RotateCcw size={14} />
                              {t("Revoquer", "Revoke", "إلغاء")}
                            </button>
                            <button
                              className="btn-action btn-delete"
                              onClick={() => destroyPartner(request.id)}
                              title={t(
                                "Supprimer le partenaire",
                                "Delete partner",
                                "حذف الشريك",
                              )}
                            >
                              <Trash2 size={14} />
                              {t("Supprimer", "Delete", "حذف")}
                            </button>
                          </>
                        )}
                        {request.status === "rejected" && (
                          <span className="status-final">
                            {t(
                              "Deja refusee",
                              "Already rejected",
                              "تم الرفض مسبقا",
                            )}
                          </span>
                        )}
                        {request.status === "revoked" && (
                          <span className="status-final status-revoked">
                            {t(
                              "Partenariat revoque",
                              "Partnership revoked",
                              "تم إلغاء الشراكة",
                            )}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!isLoading && requests.length === 0 && !searchQuery && (
        <div className="empty-state">
          <Inbox size={40} className="empty-icon" />
          <p className="empty-title">
            {t(
              "Aucune demande de partenariat",
              "No partnership request",
              "لا يوجد طلب شراكة",
            )}
          </p>
          <p className="empty-description">
            {t(
              "Les demandes de partenariat apparaitront ici",
              "Partnership requests will appear here",
              "ستظهر طلبات الشراكة هنا",
            )}
          </p>
        </div>
      )}

      {!isLoading &&
        filteredRequests.length === 0 &&
        searchQuery &&
        requests.length > 0 && (
          <div className="empty-state">
            <Search size={40} className="empty-icon" />
            <p className="empty-title">
              {t(
                "Aucun resultat trouve pour",
                "No result found for",
                "لا نتيجة لـ",
              )}{" "}
              "{searchQuery}"
            </p>
            <p className="empty-description">
              {t(
                "Essayez avec d'autres mots-cles",
                "Try different keywords",
                "جرب كلمات مفتاحية اخرى",
              )}
            </p>
          </div>
        )}

      {showRejectModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowRejectModal(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t("Refuser la demande", "Reject request", "رفض الطلب")}</h3>
              <button
                className="modal-close"
                onClick={() => setShowRejectModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p className="modal-info modal-info--warning">
                {t(
                  "Vous etes sur le point de refuser la demande de",
                  "You are about to reject the request of",
                  "انت على وشك رفض طلب",
                )}{" "}
                <strong>{selectedRequest?.user?.name}</strong>
              </p>
              <label htmlFor="rejection-reason">
                {t(
                  "Motif de refus (minimum 10 caracteres) *",
                  "Rejection reason (minimum 10 characters) *",
                  "سبب الرفض (10 احرف على الاقل) *",
                )}
              </label>
              <textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder={t(
                  "Expliquez pourquoi cette demande est refusee...",
                  "Explain why this request is rejected...",
                  "اشرح سبب رفض هذا الطلب...",
                )}
                rows="5"
              />
              <span className="char-count">
                {rejectionReason.length} / 1000{" "}
                {t("caracteres", "characters", "حرف")}
              </span>
            </div>
            <div className="modal-footer">
              <button
                className="btn-cancel"
                onClick={() => setShowRejectModal(false)}
              >
                {t("Annuler", "Cancel", "الغاء")}
              </button>
              <button
                className="btn-confirm btn-confirm--reject"
                onClick={rejectRequest}
                disabled={rejectionReason.trim().length < 10}
              >
                {t("Confirmer le refus", "Confirm rejection", "تاكيد الرفض")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showRevokeModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowRevokeModal(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {t(
                  "Annuler le partenariat",
                  "Revoke partnership",
                  "إلغاء الشراكة",
                )}
              </h3>
              <button
                className="modal-close"
                onClick={() => setShowRevokeModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p className="modal-info modal-info--warning">
                {t(
                  "Vous etes sur le point de revoquer le partenariat de",
                  "You are about to revoke the partnership of",
                  "انت على وشك إلغاء شراكة",
                )}{" "}
                <strong>{selectedRequest?.user?.name}</strong>
              </p>
              <p className="modal-info-sub">
                {t(
                  'Le role de l\'utilisateur sera remis a "client".',
                  'The user role will be reset to "client".',
                  'سيتم اعادة دور المستخدم الى "عميل".',
                )}
              </p>
              <label htmlFor="revoke-reason">
                {t(
                  "Motif de revocation (optionnel)",
                  "Revocation reason (optional)",
                  "سبب الإلغاء (اختياري)",
                )}
              </label>
              <textarea
                id="revoke-reason"
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                placeholder={t(
                  "Expliquez pourquoi ce partenariat est revoque...",
                  "Explain why this partnership is revoked...",
                  "اشرح سبب إلغاء هذه الشراكة...",
                )}
                rows="4"
              />
            </div>
            <div className="modal-footer">
              <button
                className="btn-cancel"
                onClick={() => setShowRevokeModal(false)}
              >
                {t("Annuler", "Cancel", "الغاء")}
              </button>
              <button
                className="btn-confirm btn-confirm--revoke"
                onClick={revokePartnership}
              >
                {t(
                  "Confirmer la revocation",
                  "Confirm revocation",
                  "تاكيد الإلغاء",
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListePartnerRequest;
