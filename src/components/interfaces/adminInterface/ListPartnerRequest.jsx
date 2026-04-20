import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { BarChart3, Clock, CheckCircle, XCircle, Trash2, RotateCcw, AlertTriangle } from 'lucide-react';
import '../../../css/adminInetrface/ListePartnerRequest.scss';
import { apiUrl, token } from '../../common/http';
import { toast } from '@toast';
import { useLanguage } from '../../common/LanguageContext';
import { resolveAvatarUrl } from '../../common/profileUtils';

const UserAvatar = ({ user, fallbackText }) => {
  const [imageError, setImageError] = useState(false);

  const profileImage = user?.profileImageUrl || user?.profile_image_url || '';
  const avatarUrl = !imageError
    ? (profileImage || resolveAvatarUrl(user || {}))
    : '';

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
  const searchQuery = context?.searchQuery || '';
  
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [revokeReason, setRevokeReason] = useState('');

  // Récupérer les statistiques
  const fetchStats = async () => {
    try {
      const res = await fetch(apiUrl + "admin/partner-requests-statistics", {
        method: "GET",
        headers: {
          "content-type": "application/json",
          "accept": "application/json",
          "Authorization": "Bearer " + token(),
        }
      });

      const result = await res.json();
      console.log('Statistiques reçues:', result);
      
      if (result.success && result.data) {
        setStats(result.data);
      } else {
        console.error('Format de statistiques incorrect:', result);
      }
    } catch (error) {
      console.error("Erreur lors du fetch des statistiques:", error);
    }
  };

  // Récupérer toutes les demandes
  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      let url = apiUrl + "admin/partner-requests?per_page=100";
      
      if (selectedStatus !== 'all') {
        url += `&status=${selectedStatus}`;
      }

      const res = await fetch(url, {
        method: "GET",
        headers: {
          "content-type": "application/json",
          "accept": "application/json",
          "Authorization": "Bearer " + token(),
        }
      });

      const result = await res.json();
      console.log('Partner requests fetched:', result);

      if (result?.success && result?.data) {
        setRequests(result.data);
        setFilteredRequests(result.data);
      } else {
        console.error('Format de réponse incorrect:', result);
        toast.error(t('Format de donnees incorrect', 'Invalid data format', 'تنسيق البيانات غير صحيح'));
      }
    } catch (error) {
      console.error("Erreur lors du fetch des demandes:", error);
      toast.error(t('Erreur lors du chargement des demandes', 'Error while loading requests', 'حدث خطا اثناء تحميل الطلبات'));
    } finally {
      setIsLoading(false);
    }
  };

  // Approuver une demande
  const approveRequest = async (id) => {
    if (window.confirm(t('Etes-vous sur de vouloir approuver cette demande de partenariat ?', 'Are you sure you want to approve this partnership request?', 'هل انت متاكد من الموافقة على طلب الشراكة هذا؟'))) {
      try {
        const res = await fetch(apiUrl + `admin/partner-requests/${id}/approve`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "accept": "application/json",
            "Authorization": "Bearer " + token(),
          }
        });

        const result = await res.json();

        if (result.success) {
          toast.success(t('Demande approuvee avec succes !', 'Request approved successfully!', 'تمت الموافقة على الطلب بنجاح!'));
          fetchRequests();
          fetchStats();
        } else {
          toast.error(result.message || t("Erreur lors de l'approbation", 'Error while approving', 'حدث خطا اثناء الموافقة'));
        }
      } catch (error) {
        console.error("Erreur lors de l'approbation:", error);
        toast.error(t("Erreur lors de l'approbation de la demande", 'Error while approving request', 'حدث خطا اثناء الموافقة على الطلب'));
      }
    }
  };

  // Ouvrir le modal de refus
  const openRejectModal = (request) => {
    setSelectedRequest(request);
    setRejectionReason('');
    setShowRejectModal(true);
  };

  // Refuser une demande
  const rejectRequest = async () => {
    if (!rejectionReason.trim() || rejectionReason.trim().length < 10) {
      toast.error(t('Le motif de refus doit contenir au moins 10 caracteres', 'Rejection reason must be at least 10 characters', 'يجب ان يكون سبب الرفض 10 احرف على الاقل'));
      return;
    }

    try {
      const res = await fetch(apiUrl + `admin/partner-requests/${selectedRequest.id}/reject`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "accept": "application/json",
          "Authorization": "Bearer " + token(),
        },
        body: JSON.stringify({
          rejection_reason: rejectionReason
        })
      });

      const result = await res.json();

      if (result.success) {
        toast.success(t('Demande refusee avec succes', 'Request rejected successfully', 'تم رفض الطلب بنجاح'));
        setShowRejectModal(false);
        setSelectedRequest(null);
        setRejectionReason('');
        fetchRequests();
        fetchStats();
      } else {
        toast.error(result.message || t('Erreur lors du refus', 'Error while rejecting', 'حدث خطا اثناء الرفض'));
      }
    } catch (error) {
      console.error("Erreur lors du refus:", error);
      toast.error(t('Erreur lors du refus de la demande', 'Error while rejecting request', 'حدث خطا اثناء رفض الطلب'));
    }
  };

  // Ouvrir le modal de revocation
  const openRevokeModal = (request) => {
    setSelectedRequest(request);
    setRevokeReason('');
    setShowRevokeModal(true);
  };

  // Révoquer un partenariat
  const revokePartnership = async () => {
    try {
      const res = await fetch(apiUrl + `admin/partner-requests/${selectedRequest.id}/revoke`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "accept": "application/json",
          "Authorization": "Bearer " + token(),
        },
        body: JSON.stringify({
          reason: revokeReason || null
        })
      });

      const result = await res.json();

      if (result.success) {
        toast.success(t('Partenariat revoque avec succes !', 'Partnership revoked successfully!', 'تم الغاء الشراكة بنجاح!'));
        setShowRevokeModal(false);
        setSelectedRequest(null);
        setRevokeReason('');
        fetchRequests();
        fetchStats();
      } else {
        toast.error(result.message || t('Erreur lors de la revocation', 'Error while revoking', 'حدث خطا اثناء الالغاء'));
      }
    } catch (error) {
      console.error("Erreur lors de la revocation:", error);
      toast.error(t('Erreur lors de la revocation du partenariat', 'Error while revoking partnership', 'حدث خطا اثناء الغاء الشراكة'));
    }
  };

  // Supprimer un partenaire
  const destroyPartner = async (id) => {
    if (window.confirm(t(
      'Etes-vous sur de vouloir supprimer ce partenaire ? Son role sera remis a client.',
      'Are you sure you want to remove this partner? Their role will be reset to client.',
      'هل انت متاكد من حذف هذا الشريك؟ سيتم اعادة دوره الى عميل.'
    ))) {
      try {
        const res = await fetch(apiUrl + `admin/partner-requests/${id}/partner`, {
          method: "DELETE",
          headers: {
            "content-type": "application/json",
            "accept": "application/json",
            "Authorization": "Bearer " + token(),
          }
        });

        const result = await res.json();

        if (result.success) {
          toast.success(t('Partenaire supprime avec succes !', 'Partner removed successfully!', 'تم حذف الشريك بنجاح!'));
          fetchRequests();
          fetchStats();
        } else {
          toast.error(result.message || t('Erreur lors de la suppression', 'Error while deleting', 'حدث خطا اثناء الحذف'));
        }
      } catch (error) {
        console.error("Erreur lors de la suppression:", error);
        toast.error(t('Erreur lors de la suppression du partenaire', 'Error while deleting partner', 'حدث خطا اثناء حذف الشريك'));
      }
    }
  };

  // Télécharger un document via l'API
  const downloadDocument = async (requestId, documentId, fileName) => {
    try {
      const url = `${apiUrl}admin/partner-requests/${requestId}/documents/${documentId}/download`;
      
      console.log('Téléchargement du document:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer ' + token(),
        },
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error(error.message || t('Erreur lors du telechargement', 'Error while downloading', 'حدث خطا اثناء التنزيل'));
        return;
      }

      // Créer un blob à partir de la réponse
      const blob = await response.blob();
      
      // Créer un lien de téléchargement
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Nettoyer l'URL créée
      window.URL.revokeObjectURL(downloadUrl);
      
      toast.success(t('Telechargement reussi !', 'Download successful!', 'تم التنزيل بنجاح!'));
      
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      toast.error(t('Erreur lors du telechargement du document', 'Error while downloading document', 'حدث خطا اثناء تنزيل المستند'));
    }
  };

  // Fonction de filtrage
  const filterRequests = (query) => {
    if (!query || query.trim() === '') {
      setFilteredRequests(requests);
      return;
    }

    const searchTerm = query.toLowerCase().trim();
    
    const filtered = requests.filter(request => {
      const nameMatch = request.user?.name?.toLowerCase().includes(searchTerm);
      const emailMatch = request.user?.email?.toLowerCase().includes(searchTerm);
      const companyMatch = request.company_name?.toLowerCase().includes(searchTerm);
      const statusMatch = request.status?.toLowerCase().includes(searchTerm);
      
      return nameMatch || emailMatch || companyMatch || statusMatch;
    });

    setFilteredRequests(filtered);
  };

  // Charger les données au montage
  useEffect(() => {
    fetchRequests();
    fetchStats();
  }, [selectedStatus]);

  // Appliquer le filtre quand searchQuery change
  useEffect(() => {
    if (requests.length > 0) {
      filterRequests(searchQuery);
    }
  }, [searchQuery, requests]);

  // Formater la date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'ar' ? 'ar-TN' : language === 'en' ? 'en-US' : 'fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="partner-requests-container">
      {/* Statistiques */}
      <div className="stats-cards">
        <div className="stat-card total">
          <div className="stat-icon" style={{ background: '#dbeafe', color: '#1e40af', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '12px' }}>
            <BarChart3 size={22} />
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>{t('Total Demandes', 'Total Requests', 'اجمالي الطلبات')}</p>
          </div>
        </div>
        <div className="stat-card pending">
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '12px' }}>
            <Clock size={22} />
          </div>
          <div className="stat-info">
            <h3>{stats.pending}</h3>
            <p>{t('En Attente', 'Pending', 'قيد الانتظار')}</p>
          </div>
        </div>
        <div className="stat-card approved">
          <div className="stat-icon" style={{ background: '#d1fae5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '12px' }}>
            <CheckCircle size={22} />
          </div>
          <div className="stat-info">
            <h3>{stats.approved}</h3>
            <p>{t('Approuvees', 'Approved', 'موافق عليها')}</p>
          </div>
        </div>
        <div className="stat-card rejected">
          <div className="stat-icon" style={{ background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '12px' }}>
            <XCircle size={22} />
          </div>
          <div className="stat-info">
            <h3>{stats.rejected}</h3>
            <p>{t('Refusees', 'Rejected', 'مرفوضة')}</p>
          </div>
        </div>
      </div>

      {/* Header avec filtres */}
      <div className="requests-header">
        <div className="header-left">
          <h2>{t('Demandes de Partenariat', 'Partnership Requests', 'طلبات الشراكة')}</h2>
          <span className="requests-count">
            {isLoading ? (
              t('Chargement...', 'Loading...', 'جار التحميل...')
            ) : (
              <>
                {filteredRequests.length} {t('demande', 'request', 'طلب')}{filteredRequests.length !== 1 ? 's' : ''}
                {searchQuery && ` (${requests.length} ${t('au total', 'total', 'بالاجمالي')})`}
              </>
            )}
          </span>
        </div>

        <div className="filter-buttons">
          <button 
            className={`filter-btn ${selectedStatus === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedStatus('all')}
          >
            {t('Toutes', 'All', 'الكل')}
          </button>
          <button 
            className={`filter-btn ${selectedStatus === 'pending' ? 'active' : ''}`}
            onClick={() => setSelectedStatus('pending')}
          >
            {t('En attente', 'Pending', 'قيد الانتظار')}
          </button>
          <button 
            className={`filter-btn ${selectedStatus === 'approved' ? 'active' : ''}`}
            onClick={() => setSelectedStatus('approved')}
          >
            {t('Approuvees', 'Approved', 'موافق عليها')}
          </button>
          <button 
            className={`filter-btn ${selectedStatus === 'rejected' ? 'active' : ''}`}
            onClick={() => setSelectedStatus('rejected')}
          >
            {t('Refusees', 'Rejected', 'مرفوضة')}
          </button>
        </div>
      </div>

      {/* Message de recherche active */}
      {searchQuery && !isLoading && (
        <div className="search-indicator">
          <span className="search-text">
            🔍 {t('Recherche active', 'Active search', 'بحث نشط')} : "{searchQuery}"
          </span>
          <span className="search-count">
            {filteredRequests.length} {t('resultat', 'result', 'نتيجة')}{filteredRequests.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <span>{t('Chargement des demandes...', 'Loading requests...', 'جار تحميل الطلبات...')}</span>
        </div>
      )}

      {/* Tableau */}
      {!isLoading && filteredRequests.length > 0 && (
        <div className="table-wrapper">
          <table className="requests-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>{t('Utilisateur', 'User', 'المستخدم')}</th>
                <th>{t('Documents', 'Documents', 'المستندات')}</th>
                <th>{t('Date', 'Date', 'التاريخ')}</th>
                <th>{t('Statut', 'Status', 'الحالة')}</th>
                <th>{t('Actions', 'Actions', 'الاجراءات')}</th>
              </tr>
            </thead>

            <tbody>
              {filteredRequests.map(request => (
                <tr key={request.id}>
                  <td className="td-id">{request.id}</td>
                  
                  <td className="td-user">
                    <div className="user-info">
                      <div className="user-avatar">
                        <UserAvatar
                          user={request.user}
                          fallbackText={request.user?.name?.charAt(0).toUpperCase() || 'U'}
                        />
                      </div>
                      <div className="user-details">
                        <strong>{request.user?.name}</strong>
                        <span className="user-email">{request.user?.email}</span>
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
                            onClick={() => downloadDocument(request.id, doc.id, doc.file_name)}
                            title={`${t('Telecharger', 'Download', 'تنزيل')}: ${doc.file_name}`}
                          >{t('Telecharger', 'Download', 'تنزيل')}
                            📄 {doc.file_name?.substring(0, 15)}
                            {doc.file_name?.length > 15 ? '...' : ''}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="no-documents">{t('Aucun document', 'No document', 'لا يوجد مستند')}</span>
                    )}
                  </td>

                  <td className="td-date">
                    {formatDate(request.created_at)}
                  </td>

                  <td className="td-status">
                    <span className={`badge-status ${request.status}`}>
                      {request.status === 'pending' && <>
                        <Clock size={16} style={{ display: 'inline', marginRight: '4px' }} />
                        {t('En attente', 'Pending', 'قيد الانتظار')}
                      </>}
                      {request.status === 'approved' && <>
                        <CheckCircle size={16} style={{ display: 'inline', marginRight: '4px' }} />
                        {t('Approuvee', 'Approved', 'موافق عليها')}
                      </>}
                      {request.status === 'rejected' && <>
                        <XCircle size={16} style={{ display: 'inline', marginRight: '4px' }} />
                        {t('Refusee', 'Rejected', 'مرفوضة')}
                      </>}
                    </span>
                    {request.rejection_reason && (
                      <div className="rejection-reason" title={request.rejection_reason}>
                        {t('Motif', 'Reason', 'السبب')}: {request.rejection_reason.substring(0, 30)}...
                      </div>
                    )}
                  </td>

                  <td className="td-actions">
                    <div className="action-buttons">
                      {request.status === 'pending' && (
                        <>
                          <button
                            className="btn-action btn-approve"
                            onClick={() => approveRequest(request.id)}
                            title={t('Approuver', 'Approve', 'موافقة')}
                          >
                            ✓ {t('APPROUVER', 'APPROVE', 'موافقة')}
                          </button>
                          <button
                            className="btn-action btn-reject"
                            onClick={() => openRejectModal(request)}
                            title={t('Refuser', 'Reject', 'رفض')}
                          >
                            ✕ {t('REFUSER', 'REJECT', 'رفض')}
                          </button>
                        </>
                      )}
                      {request.status === 'approved' && (
                        <>
                          {request.cancellation_requested && (
                            <span className="badge-cancellation" style={{
                              display: 'inline-flex', alignItems: 'center', gap: '4px',
                              background: '#fff7ed', color: '#ea580c', padding: '4px 10px',
                              borderRadius: '8px', fontSize: '11px', fontWeight: 700,
                              border: '1px solid #fed7aa', marginBottom: '6px', width: '100%'
                            }}>
                              <AlertTriangle size={13} /> {t('Annulation demandee', 'Cancellation requested', 'طلب إلغاء')}
                            </span>
                          )}
                          <button
                            className="btn-action btn-revoke"
                            onClick={() => openRevokeModal(request)}
                            title={t('Annuler le partenariat', 'Revoke partnership', 'الغاء الشراكة')}
                            style={{
                              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                              color: '#fff', border: 'none', padding: '6px 14px',
                              borderRadius: '8px', fontSize: '11px', fontWeight: 700,
                              cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px',
                              transition: 'all 0.2s', marginBottom: '4px'
                            }}
                          >
                            <RotateCcw size={13} /> {t('ANNULER', 'REVOKE', 'الغاء')}
                          </button>
                          <button
                            className="btn-action btn-delete-partner"
                            onClick={() => destroyPartner(request.id)}
                            title={t('Supprimer le partenaire', 'Delete partner', 'حذف الشريك')}
                            style={{
                              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                              color: '#fff', border: 'none', padding: '6px 14px',
                              borderRadius: '8px', fontSize: '11px', fontWeight: 700,
                              cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px',
                              transition: 'all 0.2s'
                            }}
                          >
                            <Trash2 size={13} /> {t('SUPPRIMER', 'DELETE', 'حذف')}
                          </button>
                        </>
                      )}
                      {request.status === 'rejected' && (
                        <span className="status-final">
                          {t('Deja refusee', 'Already rejected', 'تم الرفض مسبقا')}
                        </span>
                      )}
                      {request.status === 'revoked' && (
                        <span className="status-final" style={{ color: '#d97706' }}>
                          {t('Partenariat revoque', 'Partnership revoked', 'تم الغاء الشراكة')}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* États vides */}
      {!isLoading && requests.length === 0 && !searchQuery && (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p className="empty-title">{t('Aucune demande de partenariat', 'No partnership request', 'لا يوجد طلب شراكة')}</p>
          <p className="empty-description">
            {t('Les demandes de partenariat apparaitront ici', 'Partnership requests will appear here', 'ستظهر طلبات الشراكة هنا')}
          </p>
        </div>
      )}

      {!isLoading && filteredRequests.length === 0 && searchQuery && requests.length > 0 && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <p className="empty-title">{t('Aucun resultat trouve pour', 'No result found for', 'لا نتيجة لـ')} "{searchQuery}"</p>
          <p className="empty-description">
            {t('Essayez avec d\'autres mots-cles', 'Try different keywords', 'جرب كلمات مفتاحية اخرى')}
          </p>
        </div>
      )}

      {/* Modal de refus */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t('Refuser la demande', 'Reject request', 'رفض الطلب')}</h3>
              <button 
                className="modal-close"
                onClick={() => setShowRejectModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <p className="modal-info">
                {t('Vous etes sur le point de refuser la demande de', 'You are about to reject the request of', 'انت على وشك رفض طلب')} <strong>{selectedRequest?.user?.name}</strong>
              </p>
              
              <label htmlFor="rejection-reason">
                {t('Motif de refus (minimum 10 caracteres) *', 'Rejection reason (minimum 10 characters) *', 'سبب الرفض (10 احرف على الاقل) *')}
              </label>
              <textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder={t('Expliquez pourquoi cette demande est refusee...', 'Explain why this request is rejected...', 'اشرح سبب رفض هذا الطلب...')}
                rows="5"
              />
              <span className="char-count">
                {rejectionReason.length} / 1000 {t('caracteres', 'characters', 'حرف')}
              </span>
            </div>

            <div className="modal-footer">
              <button 
                className="btn-cancel"
                onClick={() => setShowRejectModal(false)}
              >
                {t('Annuler', 'Cancel', 'الغاء')}
              </button>
              <button 
                className="btn-confirm-reject"
                onClick={rejectRequest}
                disabled={rejectionReason.trim().length < 10}
              >
                {t('Confirmer le refus', 'Confirm rejection', 'تاكيد الرفض')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de revocation */}
      {showRevokeModal && (
        <div className="modal-overlay" onClick={() => setShowRevokeModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t('Annuler le partenariat', 'Revoke partnership', 'الغاء الشراكة')}</h3>
              <button 
                className="modal-close"
                onClick={() => setShowRevokeModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <p className="modal-info">
                {t('Vous etes sur le point de revoquer le partenariat de', 'You are about to revoke the partnership of', 'انت على وشك الغاء شراكة')} <strong>{selectedRequest?.user?.name}</strong>
              </p>
              <p className="modal-info" style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                {t('Le role de l\'utilisateur sera remis a "client".', 'The user role will be reset to "client".', 'سيتم اعادة دور المستخدم الى "عميل".')}
              </p>
              
              <label htmlFor="revoke-reason">
                {t('Motif de revocation (optionnel)', 'Revocation reason (optional)', 'سبب الالغاء (اختياري)')}
              </label>
              <textarea
                id="revoke-reason"
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                placeholder={t('Expliquez pourquoi ce partenariat est revoque...', 'Explain why this partnership is revoked...', 'اشرح سبب الغاء هذه الشراكة...')}
                rows="4"
              />
            </div>

            <div className="modal-footer">
              <button 
                className="btn-cancel"
                onClick={() => setShowRevokeModal(false)}
              >
                {t('Annuler', 'Cancel', 'الغاء')}
              </button>
              <button 
                className="btn-confirm-reject"
                onClick={revokePartnership}
                style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
              >
                {t('Confirmer la revocation', 'Confirm revocation', 'تاكيد الالغاء')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListePartnerRequest;