import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import '../../css/adminInetrface/Listingstable.scss';
import { apiUrl, fileUrl } from '../common/http';
import { token } from '../common/http';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Home, MapPin, RefreshCw, Edit2, Trash2, Plus, Search, Calendar, User } from 'lucide-react';

const ListingsTable = () => {
  // Récupérer searchQuery depuis le contexte Outlet
  const context = useOutletContext();
  const searchQuery = context?.searchQuery || '';
  
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reservations, setReservations] = useState([]);

  const fetchServices = async () => {
    setIsLoading(true);
    try {
      const h = {
        "content-type": "application/json",
        "accept": "application/json",
        "Authorization": "Bearer " + token(),
      };
      const [svcRes, resaRes] = await Promise.all([
        fetch(apiUrl + "services",           { method: "GET", headers: h }),
        fetch(apiUrl + "admin/reservations", { method: "GET", headers: h }),
      ]);

      const result     = await svcRes.json();
      const resaResult = await resaRes.json();

      if (result?.data) {
        setServices(result.data);
        setFilteredServices(result.data);
      }
      const resaList = Array.isArray(resaResult) ? resaResult : (resaResult?.data ?? []);
      setReservations(resaList);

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
      
      // Recherche dans le status
      const statusText = service.status === 1 ? "actif" : "inactif";
      const statusMatch = statusText.includes(searchTerm);

      return titleMatch || localisationMatch || availabilityMatch || typeMatch || priceMatch || statusMatch;
    });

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

      {/* ── Header ── */}
      <div className="listings-header">
        <div className="header-left">
          <div className="header-icon"><Home size={22} /></div>
          <div className="header-title-group">
            <h2>Logements</h2>
            <p className="header-sub">Gestion des annonces immobilières</p>
          </div>
          <span className="listings-count">
            {isLoading ? '…' : `${filteredServices.length} annonce${filteredServices.length !== 1 ? 's' : ''}`}
          </span>
        </div>

        <div className="header-right">
          <button className="btn-refresh" onClick={fetchServices}>
            <RefreshCw size={15} /> Actualiser
          </button>
          <Link to="/admin/listings/create" className="btn-create">
            <Plus size={16} /> Créer
          </Link>
        </div>
      </div>

      {/* ── Bannière recherche active ── */}
      {searchQuery && !isLoading && (
        <div className="search-active-banner">
          <span className="banner-text">
            <Search size={15} />
            Recherche : &ldquo;{searchQuery}&rdquo;
          </span>
          <span className="banner-count">
            {filteredServices.length} résultat{filteredServices.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* ── Loading ── */}
      {isLoading && (
        <div className="loading-state">
          <div className="spinner" />
          Chargement des annonces...
        </div>
      )}

      {/* ── Tableau ── */}
      {!isLoading && filteredServices.length > 0 && (
        <div className="table-wrapper">
          <div className="table-wrapper-header">
            <div>
              <p className="tw-title">Registre des logements</p>
              <p className="tw-sub">
                {filteredServices.length} enregistrement{filteredServices.length > 1 ? 's' : ''} trouvé{filteredServices.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <table className="listings-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Propriété</th>
                <th>Lieu</th>
                <th>Type</th>
                <th>Prix / mois</th>
                <th>Disponibilité</th>
                <th>Statut</th>
                <th>Client</th>
                <th>Début</th>
                <th>Fin</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredServices.map((service) => {
                const resa = reservations.find(r => (r.service_id ?? r.service?.id) === service.id);
                return (
                <tr key={service.id}>
                  <td>
                    <span className="listing-id">#{service.id}</span>
                  </td>
                  <td>
                    <div className="listing-info">
                      {service.images?.[0]?.name ? (
                        <img
                          src={`${fileUrl}uploads/services/small/${service.images[0].name}`}
                          alt={service.title}
                          className="listing-thumb"
                        />
                      ) : (
                        <div className="listing-thumb-placeholder">
                          <Home size={18} />
                        </div>
                      )}
                      <span className="listing-title">{service.title || '—'}</span>
                    </div>
                  </td>
                  <td>
                    <span className="listing-location">
                      <MapPin size={13} />
                      {service.localisation || '—'}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-blue">{service.type || '—'}</span>
                  </td>
                  <td>
                    <span className="price-cell">{parseFloat(service.price || 0).toLocaleString('fr-TN')} TND</span>
                  </td>
                  <td>
                    <span className={`badge ${service.availability ? 'badge-amber' : 'badge-slate'}`}>
                      {service.availability || '—'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${service.status === 1 ? 'badge-green' : 'badge-red'}`}>
                      {service.status === 1 ? '✓ Actif' : '✕ Inactif'}
                    </span>
                  </td>
                  <td>
                    {resa ? (
                      <span className="listing-client"><User size={13} /> {resa.user?.name || resa.client?.name || resa.nom || '—'}</span>
                    ) : (
                      <span className="listing-no-resa">—</span>
                    )}
                  </td>
                  <td>
                    {resa?.start_date
                      ? <span className="listing-date"><Calendar size={12} /> {new Date(resa.start_date).toLocaleDateString('fr-TN')}</span>
                      : <span className="listing-no-resa">—</span>}
                  </td>
                  <td>
                    {resa?.end_date
                      ? <span className="listing-date"><Calendar size={12} /> {new Date(resa.end_date).toLocaleDateString('fr-TN')}</span>
                      : <span className="listing-no-resa">—</span>}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <Link
                        to={`/admin/listings/edit/${service.id}`}
                        className="btn-action btn-edit"
                        title="Modifier"
                      >
                        <Edit2 size={13} /> Modifier
                      </Link>
                      <button
                        className="btn-action btn-delete"
                        title="Supprimer"
                        onClick={() => deleteService(service.id)}
                      >
                        <Trash2 size={13} /> Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Aucune annonce ── */}
      {!isLoading && services.length === 0 && !searchQuery && (
        <div className="empty-state">
          <div className="empty-icon-box"><Home size={32} /></div>
          <h3>Aucune annonce pour le moment</h3>
          <p>Commencez par créer votre première annonce immobilière.</p>
          <Link to="/admin/listings/create" className="btn-create">
            <Plus size={16} /> Créer une annonce
          </Link>
        </div>
      )}

      {/* ── Aucun résultat de recherche ── */}
      {!isLoading && filteredServices.length === 0 && searchQuery && services.length > 0 && (
        <div className="empty-state">
          <div className="empty-icon-box"><Search size={32} /></div>
          <h3>Aucun résultat pour &ldquo;{searchQuery}&rdquo;</h3>
          <p>Essayez avec d'autres mots-clés : titre, lieu, type, prix ou statut.</p>
        </div>
      )}
    </div>
  );
};

export default ListingsTable;