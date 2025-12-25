import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import '../../css/adminInetrface/ListePartnerRequest.scss';
import { apiUrl, token } from '../common/http';
import { toast } from 'react-toastify';

const ListePartnerRequest = () => {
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
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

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
        toast.error("Format de données incorrect");
      }
    } catch (error) {
      console.error("Erreur lors du fetch des demandes:", error);
      toast.error("Erreur lors du chargement des demandes");
    } finally {
      setIsLoading(false);
    }
  };

  // Approuver une demande
  const approveRequest = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir approuver cette demande de partenariat ?")) {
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
          toast.success("Demande approuvée avec succès !");
          fetchRequests();
          fetchStats();
        } else {
          toast.error(result.message || "Erreur lors de l'approbation");
        }
      } catch (error) {
        console.error("Erreur lors de l'approbation:", error);
        toast.error("Erreur lors de l'approbation de la demande");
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
      toast.error("Le motif de refus doit contenir au moins 10 caractères");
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
        toast.success("Demande refusée avec succès");
        setShowRejectModal(false);
        setSelectedRequest(null);
        setRejectionReason('');
        fetchRequests();
        fetchStats();
      } else {
        toast.error(result.message || "Erreur lors du refus");
      }
    } catch (error) {
      console.error("Erreur lors du refus:", error);
      toast.error("Erreur lors du refus de la demande");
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
        toast.error(error.message || "Erreur lors du téléchargement");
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
      
      toast.success("Téléchargement réussi !");
      
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      toast.error("Erreur lors du téléchargement du document");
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
    return date.toLocaleDateString('fr-FR', {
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
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Demandes</p>
          </div>
        </div>
        <div className="stat-card pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>{stats.pending}</h3>
            <p>En Attente</p>
          </div>
        </div>
        <div className="stat-card approved">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{stats.approved}</h3>
            <p>Approuvées</p>
          </div>
        </div>
        <div className="stat-card rejected">
          <div className="stat-icon">❌</div>
          <div className="stat-info">
            <h3>{stats.rejected}</h3>
            <p>Refusées</p>
          </div>
        </div>
      </div>

      {/* Header avec filtres */}
      <div className="requests-header">
        <div className="header-left">
          <h2>Demandes de Partenariat</h2>
          <span className="requests-count">
            {isLoading ? (
              "Chargement..."
            ) : (
              <>
                {filteredRequests.length} demande{filteredRequests.length !== 1 ? 's' : ''}
                {searchQuery && ` (${requests.length} au total)`}
              </>
            )}
          </span>
        </div>

        <div className="filter-buttons">
          <button 
            className={`filter-btn ${selectedStatus === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedStatus('all')}
          >
            Toutes
          </button>
          <button 
            className={`filter-btn ${selectedStatus === 'pending' ? 'active' : ''}`}
            onClick={() => setSelectedStatus('pending')}
          >
            En attente
          </button>
          <button 
            className={`filter-btn ${selectedStatus === 'approved' ? 'active' : ''}`}
            onClick={() => setSelectedStatus('approved')}
          >
            Approuvées
          </button>
          <button 
            className={`filter-btn ${selectedStatus === 'rejected' ? 'active' : ''}`}
            onClick={() => setSelectedStatus('rejected')}
          >
            Refusées
          </button>
        </div>
      </div>

      {/* Message de recherche active */}
      {searchQuery && !isLoading && (
        <div className="search-indicator">
          <span className="search-text">
            🔍 Recherche active : "{searchQuery}"
          </span>
          <span className="search-count">
            {filteredRequests.length} résultat{filteredRequests.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <span>Chargement des demandes...</span>
        </div>
      )}

      {/* Tableau */}
      {!isLoading && filteredRequests.length > 0 && (
        <div className="table-wrapper">
          <table className="requests-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Utilisateur</th>
                <th>Documents</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredRequests.map(request => (
                <tr key={request.id}>
                  <td className="td-id">{request.id}</td>
                  
                  <td className="td-user">
                    <div className="user-info">
                      <div className="user-avatar">
                        {request.user?.name?.charAt(0).toUpperCase()}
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
                            title={`Télécharger: ${doc.file_name}`}
                          >Donwload
                            📄 {doc.file_name?.substring(0, 15)}
                            {doc.file_name?.length > 15 ? '...' : ''}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="no-documents">Aucun document</span>
                    )}
                  </td>

                  <td className="td-date">
                    {formatDate(request.created_at)}
                  </td>

                  <td className="td-status">
                    <span className={`badge-status ${request.status}`}>
                      {request.status === 'pending' && '⏳ En attente'}
                      {request.status === 'approved' && '✅ Approuvée'}
                      {request.status === 'rejected' && '❌ Refusée'}
                    </span>
                    {request.rejection_reason && (
                      <div className="rejection-reason" title={request.rejection_reason}>
                        Motif: {request.rejection_reason.substring(0, 30)}...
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
                            title="Approuver"
                          >
                            ✓ APPROUVER
                          </button>
                          <button
                            className="btn-action btn-reject"
                            onClick={() => openRejectModal(request)}
                            title="Refuser"
                          >
                            ✕ REFUSER
                          </button>
                        </>
                      )}
                      {request.status !== 'pending' && (
                        <span className="status-final">
                          {request.status === 'approved' ? 'Déjà approuvée' : 'Déjà refusée'}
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
          <p className="empty-title">Aucune demande de partenariat</p>
          <p className="empty-description">
            Les demandes de partenariat apparaîtront ici
          </p>
        </div>
      )}

      {!isLoading && filteredRequests.length === 0 && searchQuery && requests.length > 0 && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <p className="empty-title">Aucun résultat trouvé pour "{searchQuery}"</p>
          <p className="empty-description">
            Essayez avec d'autres mots-clés
          </p>
        </div>
      )}

      {/* Modal de refus */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Refuser la demande</h3>
              <button 
                className="modal-close"
                onClick={() => setShowRejectModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <p className="modal-info">
                Vous êtes sur le point de refuser la demande de <strong>{selectedRequest?.user?.name}</strong>
              </p>
              
              <label htmlFor="rejection-reason">
                Motif de refus (minimum 10 caractères) *
              </label>
              <textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Expliquez pourquoi cette demande est refusée..."
                rows="5"
              />
              <span className="char-count">
                {rejectionReason.length} / 1000 caractères
              </span>
            </div>

            <div className="modal-footer">
              <button 
                className="btn-cancel"
                onClick={() => setShowRejectModal(false)}
              >
                Annuler
              </button>
              <button 
                className="btn-confirm-reject"
                onClick={rejectRequest}
                disabled={rejectionReason.trim().length < 10}
              >
                Confirmer le refus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListePartnerRequest;