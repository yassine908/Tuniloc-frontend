import React, { useEffect, useState } from 'react';
import '../../css/adminInetrface/Clientlist.css';
import { apiUrl, token } from '../common/http';
import { toast } from 'react-toastify';
import { Users, Search, RefreshCw, Eye, Trash2, UserCheck, UserPlus } from 'lucide-react';

const ClientList = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchClients = async () => {
    try {
      setLoading(true);
      const res = await fetch(apiUrl + "getClients", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": "Bearer " + token(),
        }
      });

      const result = await res.json();

      if (result.status === true && result.data) {
        setClients(result.data);
      } else {
        toast.error("Erreur lors de la récupération des clients");
      }
    } catch (error) {
      console.error("Erreur lors du fetch des clients:", error);
      toast.error("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const deleteClient = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce client ?")) {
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
          const updatedClients = clients.filter(client => client.id !== id);
          setClients(updatedClients);
          toast.success("Client supprimé avec succès !");
        } else {
          toast.error(result.message || "Erreur lors de la suppression");
        }
      } catch (error) {
        console.error("Erreur:", error);
        toast.error("Erreur lors de la suppression du client");
      }
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const filteredClients = clients.filter(client =>
    client.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement des clients...</p>
      </div>
    );
  }

  return (
    <div className="client-list-container">
      {/* ── Header ── */}
      <div className="client-header">
        <div className="header-left">
          <div className="header-icon"><Users size={22} /></div>
          <div className="header-title-group">
            <h2>Liste des Clients</h2>
            <p className="header-sub">Gestion et suivi des comptes clients</p>
          </div>
          <span className="client-count">
            {filteredClients.length} {filteredClients.length > 1 ? 'clients' : 'client'}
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
          <button className="btn-refresh" onClick={fetchClients}>
            <RefreshCw size={15} />
            Actualiser
          </button>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="stats-cards">
        <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(90deg,#1d4ed8,#3b82f6)' }}>
          <div className="stat-icon-box" style={{ background: 'rgba(37,99,235,.1)', color: '#2563eb' }}>
            <Users size={24} />
          </div>
          <div className="stat-content">
            <h3>{clients.length}</h3>
            <p>Total Clients</p>
          </div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(90deg,#059669,#10b981)' }}>
          <div className="stat-icon-box" style={{ background: 'rgba(16,185,129,.1)', color: '#10b981' }}>
            <UserCheck size={24} />
          </div>
          <div className="stat-content">
            <h3>{clients.length}</h3>
            <p>Clients Actifs</p>
          </div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(90deg,#d97706,#f59e0b)' }}>
          <div className="stat-icon-box" style={{ background: 'rgba(245,158,11,.1)', color: '#f59e0b' }}>
            <UserPlus size={24} />
          </div>
          <div className="stat-content">
            <h3>
              {clients.filter(c => {
                const diffDays = Math.ceil(Math.abs(new Date() - new Date(c.created_at)) / (1000 * 60 * 60 * 24));
                return diffDays <= 7;
              }).length}
            </h3>
            <p>Nouveaux (7 jours)</p>
          </div>
        </div>
      </div>

      {/* ── Tableau ── */}
      {filteredClients.length > 0 ? (
        <div className="table-wrapper">
          <div className="table-wrapper-header">
            <div>
              <p className="table-wrapper-title">Registre des clients</p>
              <p className="table-wrapper-sub">
                {filteredClients.length} enregistrement{filteredClients.length > 1 ? 's' : ''} trouvé{filteredClients.length > 1 ? 's' : ''}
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
              {filteredClients.map((client, index) => (
                <tr key={client.id} style={{ animationDelay: `${index * 0.04}s` }}>
                  <td><span className="client-id">#{client.id}</span></td>
                  <td>
                    <div className="client-info">
                      <div className="client-avatar">
                        {client.name ? client.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <span className="client-name">{client.name || 'Non défini'}</span>
                    </div>
                  </td>
                  <td>
                    <a href={`mailto:${client.email}`} className="client-email">{client.email}</a>
                  </td>
                  <td>
                    <span className="client-date">
                      {client.created_at
                        ? new Date(client.created_at).toLocaleDateString('fr-FR', { year: 'numeric', month: 'short', day: 'numeric' })
                        : 'N/A'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-action btn-view"
                        title="Voir"
                        onClick={() => toast.info(`Client : ${client.name} · ${client.email}`)}
                      >
                        <Eye size={13} /> Voir
                      </button>
                      <button
                        className="btn-action btn-delete"
                        title="Supprimer"
                        onClick={() => deleteClient(client.id)}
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
          <div className="empty-icon-box"><Users size={32} /></div>
          <h3>Aucun client trouvé</h3>
          <p>
            {searchTerm
              ? `Aucun résultat pour "${searchTerm}"`
              : 'Aucun client enregistré pour le moment'}
          </p>
        </div>
      )}
    </div>
  );
};

export default ClientList;