import React, { useEffect, useState } from 'react';
import '../../css/adminInetrface/Clientlist.css';
import { apiUrl, token } from '../common/http';
import { toast } from 'react-toastify';
import { Building2, Search, RefreshCw, Eye, Trash2, CheckCircle2, TrendingUp } from 'lucide-react';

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
        <p>Chargement des partenaires...</p>
      </div>
    );
  }
  return (
      <div className="client-list-container">
        {/* ── Header ── */}
        <div className="client-header">
          <div className="header-left">
            <div className="header-icon"><Building2 size={22} /></div>
            <div className="header-title-group">
              <h2>Liste des Partenaires</h2>
              <p className="header-sub">Gestion et suivi des comptes partenaires</p>
            </div>
            <span className="client-count">
              {filteredPartners.length} {filteredPartners.length > 1 ? 'partenaires' : 'partenaire'}
            </span>
          </div>
          <div className="header-right">
            <div className="search-box">
              <input
                type="text"
                placeholder="Rechercher par nom ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search size={16} className="search-icon" />
            </div>
            <button className="btn-refresh" onClick={fetchPartners}>
              <RefreshCw size={15} />
              Actualiser
            </button>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="stats-cards">
          <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(90deg,#0e7490,#06b6d4)' }}>
            <div className="stat-icon-box" style={{ background: 'rgba(6,182,212,.1)', color: '#0e7490' }}>
              <Building2 size={24} />
            </div>
            <div className="stat-content">
              <h3>{Partners.length}</h3>
              <p>Total Partenaires</p>
            </div>
          </div>

          <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(90deg,#059669,#10b981)' }}>
            <div className="stat-icon-box" style={{ background: 'rgba(16,185,129,.1)', color: '#10b981' }}>
              <CheckCircle2 size={24} />
            </div>
            <div className="stat-content">
              <h3>{Partners.length}</h3>
              <p>Partenaires Actifs</p>
            </div>
          </div>

          <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(90deg,#d97706,#f59e0b)' }}>
            <div className="stat-icon-box" style={{ background: 'rgba(245,158,11,.1)', color: '#f59e0b' }}>
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <h3>
                {Partners.filter(c => {
                  const diffDays = Math.ceil(Math.abs(new Date() - new Date(c.created_at)) / (1000 * 60 * 60 * 24));
                  return diffDays <= 7;
                }).length}
              </h3>
              <p>Nouveaux (7 jours)</p>
            </div>
          </div>
        </div>

        {/* ── Tableau ── */}
        {filteredPartners.length > 0 ? (
          <div className="table-wrapper">
            <div className="table-wrapper-header">
              <div>
                <p className="table-wrapper-title">Registre des partenaires</p>
                <p className="table-wrapper-sub">
                  {filteredPartners.length} enregistrement{filteredPartners.length > 1 ? 's' : ''} trouvé{filteredPartners.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <table className="client-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Date d'inscription</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPartners.map((partner, index) => (
                  <tr key={partner.id} style={{ animationDelay: `${index * 0.04}s` }}>
                    <td><span className="client-id">#{partner.id}</span></td>
                    <td>
                      <div className="client-info">
                        <div className="client-avatar partner-avatar">
                          {partner.name ? partner.name.charAt(0).toUpperCase() : 'P'}
                        </div>
                        <span className="client-name">{partner.name || 'Non défini'}</span>
                      </div>
                    </td>
                    <td>
                      <a href={`mailto:${partner.email}`} className="client-email">{partner.email}</a>
                    </td>
                    <td>
                      <span className="client-date">
                        {partner.created_at
                          ? new Date(partner.created_at).toLocaleDateString('fr-FR', { year: 'numeric', month: 'short', day: 'numeric' })
                          : 'N/A'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-action btn-view"
                          title="Voir"
                          onClick={() => toast.info(`Partenaire : ${partner.name} · ${partner.email}`)}
                        >
                          <Eye size={13} /> Voir
                        </button>
                        <button
                          className="btn-action btn-delete"
                          title="Supprimer"
                          onClick={() => deletePartner(partner.id)}
                        >
                          <Trash2 size={13} /> Supprimer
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
            <div className="empty-icon-box"><Building2 size={32} /></div>
            <h3>Aucun partenaire trouvé</h3>
            <p>
              {searchTerm
                ? `Aucun résultat pour "${searchTerm}"`
                : 'Aucun partenaire enregistré pour le moment'}
            </p>
          </div>
        )}
      </div>
    );
  };
  export default PartnerList;