import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import '../../css/adminInetrface/Listingstable.scss';
import { apiUrl } from '../common/http';
import { token } from '../common/http';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const ListingsTable = () => {
  // Récupérer searchQuery depuis le contexte Outlet
  const context = useOutletContext();
  const searchQuery = context?.searchQuery || '';
  
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchServices = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(apiUrl + "services", {
        method: "GET",
        headers: {
          "content-type": "application/json",
          "accept": "application/json",
          "Authorization": "Bearer " + token(),
        }
      });

      const result = await res.json();
      console.log('Services fetched:', result);

      if (result?.data) {
        setServices(result.data);
        setFilteredServices(result.data);
      }

    } catch (error) {
      console.error("Erreur lors du fetch des services :", error);
      toast.error("Erreur lors du chargement des annonces");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteService = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette annonce ?")) {
      try {
        const res = await fetch(apiUrl + "services/" + id, {
          method: "DELETE",
          headers: {
            "content-type": "application/json",
            "accept": "application/json",
            "Authorization": "Bearer " + token(),
          }
        });

        const result = await res.json();

        if (result.status === true) {
          const newServices = services.filter(service => service.id !== id);
          setServices(newServices);
          setFilteredServices(newServices);
          toast.success("Annonce supprimée avec succès !");
        } else {
          toast.error("Erreur lors de la suppression de l'annonce !");
        }
      } catch (error) {
        console.error("Erreur lors de la suppression:", error);
        toast.error("Erreur lors de la suppression de l'annonce !");
      }
    }
  };

  // Fonction de filtrage améliorée
  const filterServices = (query) => {
    if (!query || query.trim() === '') {
      setFilteredServices(services);
      return;
    }

    const searchTerm = query.toLowerCase().trim();
    console.log('Searching for:', searchTerm);

    const filtered = services.filter(service => {
      // Recherche dans le titre/nom
      const titleMatch = service.title?.toLowerCase().includes(searchTerm);
      
      // Recherche dans la localisation (pas city!)
      const localisationMatch = service.localisation?.toLowerCase().includes(searchTerm);
      
      // Recherche dans availability
      const availabilityMatch = service.availability?.toLowerCase().includes(searchTerm);
      
      // Recherche dans le type
      const typeMatch = service.type?.toLowerCase().includes(searchTerm);
      
      // Recherche dans le prix (convertir en string)
      const priceMatch = service.price?.toString().includes(searchTerm);
      
      // Recherche dans le slug
      const slugMatch = service.slug?.toLowerCase().includes(searchTerm);

      // Recherche dans le status
      const statusText = service.status === 1 ? "actif" : "inactif";
      const statusMatch = statusText.includes(searchTerm);

      return titleMatch || localisationMatch || availabilityMatch || typeMatch || priceMatch || slugMatch || statusMatch;
    });

    console.log('Filtered results:', filtered.length);
    setFilteredServices(filtered);
  };

  // Charger les services au montage
  useEffect(() => {
    fetchServices();
  }, []);

  // Appliquer le filtre quand searchQuery change
  useEffect(() => {
    if (services.length > 0) {
      filterServices(searchQuery);
    }
  }, [searchQuery, services]);

  return (
    <div className="listings-table-container">
      {/* Header */}
      <div className="listings-header">
        <div className="header-left">
          <h2>Listings</h2>
          <span className="listings-count">
            {isLoading ? (
              "Chargement..."
            ) : (
              <>
                {filteredServices.length} annonce{filteredServices.length !== 1 ? 's' : ''}
                {searchQuery && ` (${services.length} au total)`}
              </>
            )}
          </span>
        </div>

        <Link to="/admin/listings/create" className="btn-create">
          <span className="icon">+</span>
          Créer
        </Link>
      </div>

      {/* Message de recherche active */}
      {searchQuery && !isLoading && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: '#e0e7ff',
          borderRadius: '8px',
          marginBottom: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          animation: 'slideDown 0.3s ease-out'
        }}>
          <span style={{ color: '#4338ca', fontWeight: '500' }}>
            🔍 Recherche active : "{searchQuery}"
          </span>
          <span style={{ 
            color: '#6366f1',
            backgroundColor: 'white',
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '0.875rem',
            fontWeight: '600'
          }}>
            {filteredServices.length} résultat{filteredServices.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '4rem',
          color: '#6b7280'
        }}>
          <div style={{
            border: '3px solid #f3f4f6',
            borderTop: '3px solid #667eea',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            animation: 'spin 1s linear infinite'
          }}></div>
          <span style={{ marginLeft: '1rem' }}>Chargement des annonces...</span>
        </div>
      )}

      {/* Tableau */}
      {!isLoading && filteredServices.length > 0 && (
        <div className="table-wrapper">
          <table className="listings-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Propriété</th>
                <th>Localisation</th>
                <th>Availability</th>
                <th>Slug</th>
                <th>Price/month</th>
                <th>Type</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredServices.map(service => (
                <tr key={service.id}>
                  <td>{service.id}</td>
                  <td>
                    <strong>{service.title}</strong>
                  </td>
                  <td>{service.localisation || 'N/A'}</td>
                  <td>{service.availability || 'N/A'}</td>
                  <td>
                    <code style={{ 
                      backgroundColor: '#f3f4f6', 
                      padding: '2px 6px', 
                      borderRadius: '4px',
                      fontSize: '0.85em'
                    }}>
                      {service.slug}
                    </code>
                  </td>
                  <td>
                    <span style={{ fontWeight: '600', color: '#059669' }}>
                      {service.price} DT
                    </span>
                  </td>
                  <td>
                    <span style={{
                      backgroundColor: '#dbeafe',
                      color: '#1e40af',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '0.85em',
                      fontWeight: '500'
                    }}>
                      {service.type}
                    </span>
                  </td>
                  <td>
                    <span style={{
                      backgroundColor: service.status === 1 ? '#d1fae5' : '#fee2e2',
                      color: service.status === 1 ? '#065f46' : '#991b1b',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '0.85em',
                      fontWeight: '500'
                    }}>
                      {service.status === 1 ? "✓ Actif" : "✕ Inactif"}
                    </span>
                  </td>
                  <td className="td-actions">
                    <div className="action-buttons">
                      <Link
                        to={`/admin/listings/edit/${service.id}`}
                        className="btn-action btn-edit"
                        title="Modifier"
                      >
                        EDIT
                      </Link>
                      <button
                        className="btn-action btn-delete"
                        title="Supprimer"
                        onClick={() => deleteService(service.id)}
                      >
                        DELETE
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Aucun résultat - pas de services du tout */}
      {!isLoading && services.length === 0 && !searchQuery && (
        <div className="empty-state" style={{
          textAlign: 'center',
          padding: '4rem 2rem',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📋</div>
          <p style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', marginBottom: '0.5rem' }}>
            Aucune annonce pour le moment
          </p>
          <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
            Commencez par créer votre première annonce
          </p>
          <Link to="/admin/listings/create" className="btn-create">
            <span className="icon">+</span>
            Créer votre première annonce
          </Link>
        </div>
      )}

      {/* Aucun résultat de recherche */}
      {!isLoading && filteredServices.length === 0 && searchQuery && services.length > 0 && (
        <div className="empty-state" style={{
          textAlign: 'center',
          padding: '4rem 2rem',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔍</div>
          <p style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', marginBottom: '0.5rem' }}>
            Aucun résultat trouvé pour "{searchQuery}"
          </p>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            Essayez avec d'autres mots-clés ou vérifiez l'orthographe
          </p>
          <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>
            Vous pouvez rechercher par : nom, localisation, availability, type, prix ou status
          </p>
        </div>
      )}

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .listings-table tbody tr {
          transition: background-color 0.2s;
        }

        .listings-table tbody tr:hover {
          background-color: #f9fafb;
        }
      `}</style>
    </div>
  );
};

export default ListingsTable;