import React, { useEffect, useState } from 'react';
import '../../css/adminInetrface/Clientlist.css';
import { apiUrl, token } from '../common/http';
import { toast } from 'react-toastify';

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

  // Filtrer les clients par recherche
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
      {/* Header */}
      <div className="client-header">
        <div className="header-left">
          <h2>
            <i className="bi bi-people"></i>
            Liste des Clients
          </h2>
          <span className="client-count">
            {filteredClients.length} {filteredClients.length > 1 ? 'clients' : 'client'}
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
          <div className="stat-icon">
            <i className="bi bi-people-fill"></i>
          </div>
          <div className="stat-content">
            <h3>{clients.length}</h3>
            <p>Total Clients</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon active">
            <i className="bi bi-person-check-fill"></i>
          </div>
          <div className="stat-content">
            <h3>{clients.length}</h3>
            <p>Clients Actifs</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon new">
            <i className="bi bi-person-plus-fill"></i>
          </div>
          <div className="stat-content">
            <h3>
              {clients.filter(c => {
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
      {filteredClients.length > 0 ? (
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
              {filteredClients.map((client, index) => (
                <tr key={client.id} style={{ animationDelay: `${index * 0.05}s` }}>
                  <td>
                    <span className="client-id">#{client.id}</span>
                  </td>
                  <td>
                    <div className="client-info">
                      <div className="client-avatar">
                        {client.name ? client.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <span className="client-name">{client.name || 'Non défini'}</span>
                    </div>
                  </td>
                  <td>
                    <a href={`mailto:${client.email}`} className="client-email">
                      {client.email}
                    </a>
                  </td>
                  <td>
                    <span className="client-date">
                      {client.created_at 
                        ? new Date(client.created_at).toLocaleDateString('fr-FR', {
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
                        onClick={() => toast.info(`Voir les détails de ${client.name}`)}
                      >
                        <i className="bi bi-eye"></i>
                        Voir
                      </button>
                      <button
                        className="btn-action btn-delete"
                        title="Supprimer"
                        onClick={() => deleteClient(client.id)}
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
          <h3>Aucun client trouvé</h3>
          <p>
            {searchTerm 
              ? `Aucun résultat pour "${searchTerm}"`
              : "Aucun client enregistré pour le moment"}
          </p>
        </div>
      )}
    </div>
  );
};

export default ClientList;