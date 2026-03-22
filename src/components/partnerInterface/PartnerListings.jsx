import React, { useEffect, useState } from 'react';
import '../../css/adminInetrface/Listingstable.scss';
import { apiUrl } from '../common/http';
import { token } from '../common/http';
import { Link ,useParams} from 'react-router-dom';
import { toast } from 'react-toastify';



const PartnerListings = () => {

  const [services, setServices] = useState([]);
  const paramas=useParams();

  const handleCreate = () => {
    console.log("Créer une annonce");
  };

  const fetchServices = async (id) => {
    try {
      const res = await fetch(apiUrl +"services", {
        method: "GET",
        headers: {
          "content-type": "application/json",
          "accept": "application/json",
          "Authorization": "Bearer " + token(),
        }
      });

      const result = await res.json();
      console.log(result);

      if (result?.data) {
        setServices(result.data);
      }

    } catch (error) {
      console.error("Erreur lors du fetch des services :", error);
    }
  };
  
  const deleteService = async (id) => {
    
     if (confirm("Êtes-vous sûr de vouloir supprimer cette annonce ?")) {
      const res = await fetch(apiUrl +"services/"+id, {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          "accept": "application/json",
          "Authorization": "Bearer " + token(),
        }
      });

      const result = await res.json();
      

      if (result.status === true) {
        
        const NewServices=services.filter(service => service.id !== id);
        setServices(NewServices);
        toast.success("Annonce supprimée avec succès !");

       
      }else {
        toast.error("Erreur lors de la suppression de l'annonce !");
      }

    } 
  };
   

  useEffect(() => {
    fetchServices();
  }, []);

  return (
    <div className="listings-table-container">
      
      {/* Header */}
      <div className="listings-header">
        <div className="header-left">
          <h2>Listings</h2>
          <span className="listings-count">{services.length} annonces</span>
        </div>

        <Link to="/partner/listings/create" className="btn-create">
  <span className="icon">+</span>
  Créer
</Link>

      </div>

      {/* Tableau */}
      <div className="table-wrapper">
        <table className="listings-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Propriété</th>
              <th>Disponibilité</th>
              <th>Tarif</th>
              <th>Type</th>
              <th>Location</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {services.map(service => (
              <tr key={service.id}>
                <td>{service.id}</td>
                <td>{service.title}</td>
                <td>{service.availability}</td>
                <td>
                  {service.rental_type === 'daily' && (
                    <span>{service.price_per_day} DT/jour</span>
                  )}
                  {service.rental_type === 'monthly' && (
                    <span>{service.price_per_month} DT/mois</span>
                  )}
                  {service.rental_type === 'both' && (
                    <span>{service.price_per_day} DT/jour | {service.price_per_month} DT/mois</span>
                  )}
                  {!service.rental_type && (
                    <span>{service.price_per_month || service.price_per_day || 0} DT</span>
                  )}
                </td>
                <td>{service.type}</td>
                <td>
                  {service.rental_type === 'daily' ? 'Journalière' : service.rental_type === 'monthly' ? 'Mensuelle' : service.rental_type === 'both' ? 'Jour + Mois' : '—'}
                </td>
                <td className="td-actions">
                    <div className="action-buttons">
                      <Link
                        to={`/partner/listings/edit/${service.id}`}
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

      {/* Aucun résultat */}
      {services.length === 0 && (
        <div className="empty-state">
          <p>Aucune annonce pour le moment</p>
          <Link to="create/" className="btn-create" onClick={handleCreate}>
            Créer votre première annonce
          </Link>
        </div>
      )}
    </div>
  );
};

export default PartnerListings;
