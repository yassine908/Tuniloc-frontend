import React, { useEffect, useState } from 'react';
import '../../css/adminInetrface/Clientlist.css';
import { apiUrl, token } from '../common/http';
import { toast } from 'react-toastify';

const PartnerList = () => {
  const [Partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPartners = async () => {
    try {
      setLoading(true);
      const res = await fetch(apiUrl + "getPartners", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": "Bearer " + token(),
        }
      });

      const result = await res.json();

      if (result.status === true && result.data) {
        setPartners(result.data);
      } else {
        toast.error("Erreur lors de la récupération des Partenaires");
      }
    } catch (error) {
      console.error("Erreur lors du fetch des Partners:", error);
      toast.error("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const deletePartner = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce Partenaire ?")) {
      try {
        const res = await fetch(apiUrl + "users/" + id, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": "Bearer " + token(),
          }
        });

        const result = await res.json();

        if (result.status === true) {
          const updatedPartners = Partners.filter(Partner => Partner.id !== id);
          setPartners(updatedPartners);
          toast.success("Partenaire supprimé avec succès !");
        } else {
          toast.error(result.message || "Erreur lors de la suppression");
        }
      } catch (error) {
        console.error("Erreur:", error);
        toast.error("Erreur lors de la suppression du Partenaire");
      }
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const filteredPartners = Partners.filter(Partner =>
    Partner.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    Partner.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement des Partners...</p>
      </div>
    );
  }
  return (
      <div className="client-list-container">
        {/* Header */}
        <div className="client-header">
          <div className="header-left">
            <h2>
              <i className="bi bi-people"></i>
              Liste des Partenaires
            </h2>
            <span className="client-count">
              {filteredPartners.length} {filteredPartners.length > 1 ? 'filteredPartners' : 'partner'}
            </span>
          </div>
  
          <div className="header-right">
            <div className="search-box">
              <i className="bi bi-search"></i>
              <input
                type="text"
                placeholder="Rechercher par nom ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
  
        {/* Stats Cards */}
        <div className="stats-cards">
          <div className="stat-card">
            
            <div className="stat-content">
              <h3>{filteredPartners.length}</h3>
              <p>Total Partners</p>
            </div>
          </div>
  
          <div className="stat-card">
           
            <div className="stat-content">
              <h3>{filteredPartners.length}</h3>
              <p> Partners Actifs</p>
            </div>
          </div>
  
          <div className="stat-card">
           
            <div className="stat-content">
              <h3>
                {filteredPartners.filter(c => {
                  const createdDate = new Date(c.created_at);
                  const now = new Date();
                  const diffTime = Math.abs(now - createdDate);
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                  return diffDays <= 7;
                }).length}
              </h3>
              <p>Nouveaux (7 jours)</p>
            </div>
          </div>
        </div>
  
        {/* Tableau */}
        {filteredPartners.length > 0 ? (
          <div className="table-wrapper">
            <table className="client-table">
              <thead>
                <tr>
                  <th>
                    <i className="bi bi-hash"></i>
                    ID
                  </th>
                  <th>
                    <i className="bi bi-person"></i>
                    Nom
                  </th>
                  <th>
                    <i className="bi bi-envelope"></i>
                    Email
                  </th>
                  <th>
                    <i className="bi bi-calendar"></i>
                    Date d'inscription
                  </th>
                  <th>
                    <i className="bi bi-gear"></i>
                    Actions
                  </th>
                </tr>
              </thead>
  
              <tbody>
                {filteredPartners.map((partner, index) => (
                  <tr key={partner.id} style={{ animationDelay: `${index * 0.05}s` }}>
                    <td>
                      <span className="client-id">#{partner.id}</span>
                    </td>
                    <td>
                      <div className="client-info">
                        <div className="client-avatar">
                          {partner.name ? partner.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <span className="client-name">{partner.name || 'Non défini'}</span>
                      </div>
                    </td>
                    <td>
                      <a href={`mailto:${partner.email}`} className="client-email">
                        {partner.email}
                      </a>
                    </td>
                    <td>
                      <span className="client-date">
                        {partner.created_at 
                          ? new Date(partner.created_at).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })
                          : 'N/A'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-action btn-view"
                          title="Voir les détails"
                          onClick={() => toast.info(`Voir les détails de ${partner.name}`)}
                        >
                          <i className="bi bi-eye"></i>
                          Voir
                        </button>
                        <button
                          className="btn-action btn-delete"
                          title="Supprimer"
                          onClick={() => deletepartner(partner.id)}
                        >
                          <i className="bi bi-trash"></i>
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <i className="bi bi-people"></i>
            <h3>Aucun partner trouvé</h3>
            <p>
              {searchTerm 
                ? `Aucun résultat pour "${searchTerm}"`
                : "Aucun partner enregistré pour le moment"}
            </p>
          </div>
        )}
      </div>
    );
  };
  export default PartnerList;