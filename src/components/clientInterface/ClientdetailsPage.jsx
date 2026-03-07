import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import { apiUrl, fileUrl, token } from "../common/http";
import { Authcontext } from "../authentication/Auth";
import "../../css/ClientInterface/ClientDetailsPage.css";

const ClientDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(Authcontext);
  const { darkMode } = useOutletContext?.() || {};

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [months, setMonths] = useState(1);
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${apiUrl}service-detail/${id}`, {
          headers: { Accept: "application/json", Authorization: "Bearer " + token() },
        });
        const data = await res.json();
        setService(data.data || data);
      } catch {}
      setLoading(false);
    };
    load();
  }, [id]);

  const isAvailable =
    service &&
    service.availability !== 0 &&
    service.availability !== false &&
    service.availability !== "unavailable";

  const pricePerMonth = parseFloat(service?.price || 0);
  const totalPrice = (pricePerMonth * months).toFixed(2);

  const handleReserve = async () => {
    if (!user?.id) { toast.error("Vous devez être connecté pour réserver."); return; }
    if (!isAvailable) { toast.warning("Ce logement n'est pas disponible."); return; }
    setBooking(true);
    try {
      const res = await fetch(`${apiUrl}reserve/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: "Bearer " + token(),
        },
        body: JSON.stringify({ user_id: user.id, nb_mois: months }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Erreur lors de la réservation");
      setBooked(true);
      toast.success("🎉 Réservation effectuée avec succès !");
    } catch (err) {
      toast.error(err.message || "Une erreur est survenue.");
    } finally {
      setBooking(false);
    }
  };

  const FEATURES = service
    ? [
        service.rooms     && { emoji: "🛏️", label: "Chambres",      value: `${service.rooms} chambre${service.rooms > 1 ? "s" : ""}` },
        service.bathrooms && { emoji: "🚿", label: "Salles de bain", value: `${service.bathrooms} sdb` },
        service.surface   && { emoji: "📐", label: "Superficie",     value: `${service.surface} m²` },
        service.floor     && { emoji: "🏢", label: "Étage",          value: service.floor },
        service.parking   && { emoji: "🚗", label: "Parking",        value: "Inclus" },
        service.wifi      && { emoji: "📶", label: "WiFi",           value: "Disponible" },
        service.pool      && { emoji: "🏊", label: "Piscine",        value: "Oui" },
        service.type      && { emoji: "🏷️", label: "Type",           value: service.type },
      ].filter(Boolean)
    : [];

  if (loading) {
    return (
      <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>
        <div className="tl-details-layout">
          <div className="tl-details-main">
            <div className="tl-skeleton" style={{ height: 460, borderRadius: 20 }} />
            <div className="tl-card">
              <div className="tl-skeleton" style={{ height: 28, width: "60%", marginBottom: 12 }} />
              <div className="tl-skeleton" style={{ height: 14, width: "40%" }} />
            </div>
          </div>
          <div className="tl-details-sidebar">
            <div className="tl-card">
              <div className="tl-skeleton" style={{ height: 200 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>
        <div className="tl-card">
          <div className="tl-state-center">
            <span style={{ fontSize: "3.5rem" }}>🔍</span>
            <h3 style={{ fontWeight: 800, color: "var(--c-text)" }}>Hébergement introuvable</h3>
            <button className="tl-btn tl-btn--primary" onClick={() => navigate("/client/clienthomepage")}>
              Retour aux hébergements
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>
      {/* Retour */}
      <div style={{ marginBottom: "1.25rem" }}>
        <button className="tl-btn tl-btn--ghost tl-btn--sm" onClick={() => navigate(-1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Retour
        </button>
      </div>

      <div className="tl-details-layout">
        {/* ── Colonne principale ── */}
        <div className="tl-details-main">

          {/* Héro image */}
          <div className="tl-details-hero">
            {service.image ? (
              <img
                className="tl-details-hero__img"
                src={`${fileUrl}uploads/services/large/${service.image}`}
                alt={service.title}
                onError={(e) => { e.target.style.display = "none"; }}
              />
            ) : (
              <div className="tl-details-hero__placeholder">
                <span style={{ fontSize: "4rem" }}>🏠</span>
                <span>Aucune photo disponible</span>
              </div>
            )}
            <div className="tl-details-hero__badges">
              {service.type && (
                <span className="tl-badge" style={{ background: "rgba(10,61,98,.88)", color: "#fff" }}>
                  {service.type}
                </span>
              )}
              <span className="tl-badge" style={{
                background: isAvailable ? "rgba(16,185,129,.88)" : "rgba(239,68,68,.88)",
                color: "#fff"
              }}>
                {isAvailable ? "✓ Disponible" : "✗ Indisponible"}
              </span>
            </div>
          </div>

          {/* Info principale */}
          <div className="tl-card">
            <div className="tl-details-info-header">
              <div>
                <h1 className="tl-details-title">{service.title}</h1>
                {service.location && (
                  <p className="tl-details-location">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                    </svg>
                    {service.location}
                  </p>
                )}
              </div>
              <div className="tl-details-price-tag">
                <span className="tl-details-price-amount">{pricePerMonth.toFixed(0)} DT</span>
                <span className="tl-details-price-period">par mois</span>
              </div>
            </div>

            {/* Description courte */}
            {service.short_description && (
              <div className="tl-details-short-desc">
                {service.short_description}
              </div>
            )}

            {/* Caractéristiques */}
            {FEATURES.length > 0 && (
              <div className="tl-details-section">
                <h2 className="tl-details-section-title">✨ Caractéristiques</h2>
                <div className="tl-features-grid">
                  {FEATURES.map((f, i) => (
                    <div key={i} className="tl-feature-item">
                      <span className="tl-feature-item__emoji">{f.emoji}</span>
                      <div>
                        <p className="tl-feature-item__label">{f.label}</p>
                        <p className="tl-feature-item__value">{f.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description complète */}
            {service.description && (
              <div className="tl-details-section">
                <h2 className="tl-details-section-title">📋 Description</h2>
                <div className="tl-details-desc-content">
                  {service.description.split("\n").map((p, i) => <p key={i}>{p}</p>)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Sidebar réservation ── */}
        <div className="tl-details-sidebar">
          <div className="tl-resa-card">
            {/* Header */}
            <div className="tl-resa-card__header">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Réserver ce logement
            </div>

            {/* Grand prix */}
            <div className="tl-resa-card__price-box">
              <span className="tl-resa-card__price-big">{pricePerMonth.toFixed(0)} DT</span>
              <p className="tl-resa-card__price-label">par mois</p>
            </div>

            {isAvailable ? (
              <>
                {/* Sélecteur de mois */}
                <div className="tl-resa-card__field">
                  <label className="tl-resa-card__label">Durée de location</label>
                  <div className="tl-months-selector">
                    <button className="tl-months-selector__btn" onClick={() => setMonths((m) => Math.max(1, m - 1))} disabled={months <= 1}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="18" height="18">
                        <circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" />
                      </svg>
                    </button>
                    <span className="tl-months-selector__value">{months} mois</span>
                    <button className="tl-months-selector__btn" onClick={() => setMonths((m) => Math.min(12, m + 1))} disabled={months >= 12}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="18" height="18">
                        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" />
                        <line x1="8" y1="12" x2="16" y2="12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Récapitulatif */}
                <div className="tl-resa-card__breakdown">
                  <div className="tl-resa-card__breakdown-row">
                    <span>{pricePerMonth.toFixed(0)} DT × {months} mois</span>
                    <span>{(pricePerMonth * months).toFixed(2)} DT</span>
                  </div>
                  <div className="tl-resa-card__breakdown-divider" />
                  <div className="tl-resa-card__breakdown-row tl-resa-card__breakdown-row--total">
                    <span>Total</span>
                    <span>{totalPrice} DT</span>
                  </div>
                </div>

                {/* Bouton */}
                {booked ? (
                  <div className="tl-resa-card__info tl-resa-card__info--ok" style={{ margin: "0 1.5rem 1.5rem" }}>
                    ✅ Réservation confirmée ! Rendez-vous dans Mes réservations.
                  </div>
                ) : (
                  <button
                    className="tl-btn tl-btn--primary tl-btn--full tl-btn--lg"
                    onClick={handleReserve}
                    disabled={booking}
                    style={{ margin: "0 1.5rem", width: "calc(100% - 3rem)" }}
                  >
                    {booking ? (
                      <>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"
                          style={{ animation: "tl-spin .8s linear infinite" }}>
                          <line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" />
                          <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" /><line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
                          <line x1="2" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="22" y2="12" />
                        </svg>
                        Réservation en cours...
                      </>
                    ) : `Réserver — ${totalPrice} DT`}
                  </button>
                )}

                <div className="tl-resa-card__info tl-resa-card__info--ok" style={{ marginBottom: ".5rem" }}>
                  🔒 Paiement sécurisé — Annulation flexible
                </div>
              </>
            ) : (
              <div className="tl-resa-card__unavailable">
                <span style={{ fontSize: "2rem", display: "block", marginBottom: ".75rem" }}>🚫</span>
                <p style={{ fontWeight: 800, color: "var(--c-text)", marginBottom: ".4rem" }}>Non disponible</p>
                <p style={{ fontSize: ".82rem", color: "var(--c-sub)" }}>
                  Cet hébergement est actuellement indisponible. Revenez bientôt ou explorez d'autres annonces.
                </p>
                <button className="tl-btn tl-btn--ghost tl-btn--full" style={{ marginTop: "1rem" }}
                  onClick={() => navigate("/client/clienthomepage")}>
                  Voir les disponibles →
                </button>
              </div>
            )}

            {/* Contact */}
            {(service.phone || service.email || service.whatsapp) && (
              <div className="tl-resa-card__contact">
                <p className="tl-resa-card__contact-title">📞 Contacter le propriétaire</p>
                {service.phone && (
                  <a href={`tel:${service.phone}`} className="tl-contact-link">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.76a16 16 0 0 0 6.07 6.07l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                    {service.phone}
                  </a>
                )}
                {service.whatsapp && (
                  <a href={`https://wa.me/${service.whatsapp}`} target="_blank" rel="noreferrer" className="tl-contact-link">
                    <span style={{ fontSize: "1rem" }}>💬</span>
                    WhatsApp
                  </a>
                )}
                {service.email && (
                  <a href={`mailto:${service.email}`} className="tl-contact-link">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                    {service.email}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDetailsPage;