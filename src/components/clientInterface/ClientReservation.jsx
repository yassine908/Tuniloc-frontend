import React, { useEffect, useState } from "react";
import { apiUrl, token } from "../common/http";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "../../css/ClientInterface/ClientReservationsPage.css";

const ClientReservationsPage = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const userId = 7;
  const loadReservations = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${apiUrl}user/${userId}/reservations`, {
        headers: {
          Accept: "application/json",
          Authorization: "Bearer " + token(),
        },
      });

      const result = await res.json();

      if (!result.data) {
        throw new Error("Aucune donnée reçue");
      }

      setReservations(result.data);
    } catch (err) {
      setError(err.message);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
  }, []);

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { class: "badge-pending", icon: "⏳", text: "En attente" },
      confirmed: { class: "badge-confirmed", icon: "✓", text: "Confirmé" },
      completed: { class: "badge-completed", icon: "✅", text: "Complété" },
      cancelled: { class: "badge-cancelled", icon: "❌", text: "Annulé" },
    };

    const statusInfo = statusMap[status.toLowerCase()] || statusMap.pending;
    return (
      <span className={`badge ${statusInfo.class}`}>
        <span>{statusInfo.icon}</span>
        {statusInfo.text}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const totalAmount = reservations.reduce(
    (sum, r) => sum + parseFloat(r.f_price || 0),
    0
  );

  return (
    <div className="container py-5">
      <div className="reservations-card">
        {/* HEADER */}
        <div className="reservations-header">
          <h3>Mes réservations</h3>
          <button
            className="btn-refresh"
            onClick={loadReservations}
            disabled={loading}
          >
            <i className={`bi bi-arrow-clockwise ${loading ? "spinner" : ""}`}></i>
            Actualiser
          </button>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" style={{ width: "3rem", height: "3rem" }}></div>
            <p className="mt-3 text-muted fw-semibold">
              Chargement de vos réservations...
            </p>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="empty-state">
            <i className="bi bi-exclamation-triangle-fill text-danger"></i>
            <h4>Une erreur est survenue</h4>
            <p>{error}</p>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && reservations.length === 0 && (
          <div className="empty-state">
            <i className="bi bi-inbox"></i>
            <h4>Aucune réservation trouvée</h4>
            <p>Vous n'avez pas encore effectué de réservations</p>
          </div>
        )}

        {/* TABLE */}
        {!loading && !error && reservations.length > 0 && (
          <>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>N° Réservation</th>
                    <th>Service</th>
                    <th>Durée</th>
                    <th>Prix</th>
                    <th>Statut</th>
                    <th>Date de création</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((r) => (
                    <tr key={r.id}>
                      <td>#{r.id}</td>
                      <td>
                        <strong>{r.service?.title || "Service non disponible"}</strong>
                      </td>
                      <td>
                        <i className="bi bi-calendar3 me-2 text-primary"></i>
                        {r.months} mois
                      </td>
                      <td className="price">{parseFloat(r.f_price).toFixed(2)} DT</td>
                      <td>{getStatusBadge(r.status)}</td>
                      <td className="text-muted">{formatDate(r.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* STATISTICS */}
            <div className="stats-container">
              <div className="stat-card">
                <div className="stat-label">
                  <i className="bi bi-list-check me-2"></i>
                  Total des réservations
                </div>
                <div className="stat-value">{reservations.length}</div>
              </div>

              <div className="stat-card">
                <div className="stat-label">
                  <i className="bi bi-currency-dollar me-2"></i>
                  Montant total
                </div>
                <div className="stat-value">{totalAmount.toFixed(2)} DT</div>
              </div>

              <div className="stat-card">
                <div className="stat-label">
                  <i className="bi bi-calendar-event me-2"></i>
                  Dernière réservation
                </div>
                <div className="stat-value" style={{ fontSize: "1.25rem" }}>
                  {formatDate(reservations[0].created_at)}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ClientReservationsPage;