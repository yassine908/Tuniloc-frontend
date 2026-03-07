import React, { useEffect, useState, useContext } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { apiUrl, token } from "../common/http";
import { Authcontext } from "../authentication/Auth";
import "../../css/ClientInterface/ClientDashboardPage.css";

const ClientDashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useContext(Authcontext);
  const { darkMode } = useOutletContext?.() || {};

  const [reservations, setReservations] = useState([]);
  const [favCount, setFavCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!user?.id) return;
      try {
        const [resaRes, favRes] = await Promise.all([
          fetch(`${apiUrl}user/${user.id}/reservations`, {
            headers: { Accept: "application/json", Authorization: "Bearer " + token() },
          }),
          fetch(`${apiUrl}favorites`, {
            headers: { Accept: "application/json", Authorization: "Bearer " + token() },
          }),
        ]);
        const resaData = await resaRes.json();
        const favData = await favRes.json();
        if (resaData.data) setReservations(resaData.data);
        if (favData.data) setFavCount(favData.data.length);
      } catch {}
      setLoading(false);
    };
    load();
  }, [user?.id]);

  const getUserName = () => {
    try {
      const d = JSON.parse(localStorage.getItem("userInfo") || "{}");
      return d.name || "Utilisateur";
    } catch {
      return "Utilisateur";
    }
  };

  const fmt = (d) =>
    d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "—";

  const totalSpent = reservations.reduce((s, r) => s + parseFloat(r.f_price || r.price || 0), 0);
  const activeCount = reservations.filter((r) => r.status === "confirmed").length;
  const completedCount = reservations.filter((r) => r.status === "completed").length;
  const cancelledCount = reservations.filter((r) => r.status === "cancelled").length;
  const pendingCount = reservations.filter((r) => r.status === "pending").length;
  const avgPrice = reservations.length ? (totalSpent / reservations.length).toFixed(0) : 0;

  const STATUS_COLORS = {
    confirmed: { color: "#3b82f6", bg: "rgba(59,130,246,.1)", label: "Confirmé" },
    pending:   { color: "#f59e0b", bg: "rgba(245,158,11,.1)",  label: "En attente" },
    completed: { color: "#10b981", bg: "rgba(16,185,129,.1)",  label: "Complété" },
    cancelled: { color: "#ef4444", bg: "rgba(239,68,68,.1)",   label: "Annulé" },
  };

  const getCfg = (s) => STATUS_COLORS[s?.toLowerCase()] || STATUS_COLORS.pending;

  // Données graphique barres — dépenses 6 derniers mois
  const months = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin"];
  const monthlyData = months.map((m, i) => {
    const month = new Date();
    month.setMonth(month.getMonth() - (5 - i));
    const monthStr = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
    const total = reservations
      .filter((r) => r.created_at?.startsWith(monthStr))
      .reduce((s, r) => s + parseFloat(r.f_price || r.price || 0), 0);
    return { label: m, value: total };
  });
  const maxVal = Math.max(...monthlyData.map((d) => d.value), 1);

  // Donut stats
  const donutData = [
    { label: "Confirmé",  value: activeCount,   color: "#3b82f6" },
    { label: "Complété",  value: completedCount, color: "#10b981" },
    { label: "En attente",value: pendingCount,   color: "#f59e0b" },
    { label: "Annulé",    value: cancelledCount, color: "#ef4444" },
  ].filter((d) => d.value > 0);

  const donutTotal = donutData.reduce((s, d) => s + d.value, 0) || 1;
  let cumulAngle = 0;
  const donutSegments = donutData.map((d) => {
    const angle = (d.value / donutTotal) * 360;
    const start = cumulAngle;
    cumulAngle += angle;
    return { ...d, angle, start };
  });

  const STATS = [
    { label: "Réservations",    value: reservations.length, icon: "📅", color: "#0A3D62", bg: "rgba(10,61,98,.09)" },
    { label: "Actives",         value: activeCount,          icon: "✅", color: "#3b82f6", bg: "rgba(59,130,246,.09)" },
    { label: "Complétées",      value: completedCount,       icon: "🏁", color: "#10b981", bg: "rgba(16,185,129,.09)" },
    { label: "Annulées",        value: cancelledCount,       icon: "❌", color: "#ef4444", bg: "rgba(239,68,68,.09)" },
    { label: "Total Dépensé",   value: `${totalSpent.toFixed(0)} DT`, icon: "💰", color: "#10b981", bg: "rgba(16,185,129,.09)" },
    { label: "Prix Moyen",      value: `${avgPrice} DT`,     icon: "📊", color: "#f59e0b", bg: "rgba(245,158,11,.09)" },
    { label: "Favoris",         value: favCount,             icon: "❤️", color: "#ef4444", bg: "rgba(239,68,68,.09)" },
    { label: "En attente",      value: pendingCount,         icon: "⏳", color: "#f59e0b", bg: "rgba(245,158,11,.09)" },
  ];

  const QUICK_ACTIONS = [
    { label: "Nouvelle Réservation", icon: "🏠", bg: "rgba(10,61,98,.09)",    path: "/client/clienthomepage" },
    { label: "Parcourir",            icon: "🔍", bg: "rgba(50,120,224,.09)",   path: "/client/clienthomepage" },
    { label: "Mes Favoris",          icon: "❤️", bg: "rgba(239,68,68,.09)",    path: "/client/favoris" },
    { label: "Devenir Partenaire",   icon: "🚀", bg: "rgba(0,200,160,.09)",    path: "/client/partner-request" },
  ];

  const SkeletonStat = () => (
    <div className="tl-stat-card">
      <div className="tl-skeleton" style={{ width: 50, height: 50, borderRadius: 14 }} />
      <div style={{ flex: 1 }}>
        <div className="tl-skeleton" style={{ height: 10, width: "60%", marginBottom: 8 }} />
        <div className="tl-skeleton" style={{ height: 22, width: "40%" }} />
      </div>
    </div>
  );

  return (
    <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>

      {/* ── Bannière de bienvenue ── */}
      <div className="tl-welcome-banner">
        <div className="tl-welcome-banner__content">
          <p className="tl-welcome-banner__greeting">
            {new Date().getHours() < 12 ? "☀️  Bonjour" : new Date().getHours() < 18 ? "🌤️  Bon après-midi" : "🌙  Bonsoir"}
          </p>
          <h1 className="tl-welcome-banner__name">{getUserName()} 👋</h1>
          <p className="tl-welcome-banner__sub">
            Bienvenue sur votre tableau de bord TuniLoc.{" "}
            {reservations.length > 0 ? (
              <>Vous avez <strong>{reservations.length} réservation{reservations.length > 1 ? "s" : ""}</strong> au total.</>
            ) : (
              "Commencez par explorer nos hébergements disponibles."
            )}
          </p>
        </div>
      </div>

      {/* ── Statistiques ── */}
      <div className="tl-dashboard-stats-grid">
        {loading ? Array.from({ length: 8 }).map((_, i) => <SkeletonStat key={i} />) :
          STATS.map((s, i) => (
            <div key={i} className="tl-stat-card" style={{ animationDelay: `${i * 55}ms` }}>
              <div className="tl-stat-card__icon" style={{ background: s.bg, color: s.color }}>
                <span style={{ fontSize: "1.3rem" }}>{s.icon}</span>
              </div>
              <div>
                <p className="tl-stat-card__label">{s.label}</p>
                <p className="tl-stat-card__value">{s.value}</p>
              </div>
            </div>
          ))
        }
      </div>

      {/* ── Actions rapides ── */}
      <div className="tl-quick-actions">
        {QUICK_ACTIONS.map((a, i) => (
          <div key={i} className="tl-quick-card" onClick={() => navigate(a.path)}
            style={{ animationDelay: `${i * 70}ms` }}>
            <div className="tl-quick-card__icon" style={{ background: a.bg }}>
              <span>{a.icon}</span>
            </div>
            <p className="tl-quick-card__label">{a.label}</p>
          </div>
        ))}
      </div>

      {/* ── Graphiques ── */}
      {!loading && reservations.length > 0 && (
        <div className="tl-charts-row">
          {/* Graphique barres — dépenses mensuelles */}
          <div className="tl-card tl-chart-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
              <div>
                <h3 className="tl-chart-card__title">Dépenses Mensuelles</h3>
                <p className="tl-chart-card__sub">Montants dépensés ces 6 derniers mois</p>
              </div>
              <span className="tl-chart-year-badge">{new Date().getFullYear()}</span>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: "0.625rem", height: 140 }}>
              {monthlyData.map((d, i) => (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%" }}>
                  <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
                    <div
                      title={`${d.label} : ${d.value.toFixed(0)} DT`}
                      style={{
                        width: "100%",
                        height: `${Math.max((d.value / maxVal) * 100, d.value > 0 ? 8 : 3)}%`,
                        background: d.value > 0 ? "linear-gradient(180deg,#3278e0,#0A3D62)" : "var(--c-border)",
                        borderRadius: "6px 6px 3px 3px",
                        transition: "height 0.6s cubic-bezier(.34,1.56,.64,1)",
                        cursor: d.value > 0 ? "default" : "default",
                        animationDelay: `${i * 80}ms`,
                      }}
                    />
                  </div>
                  <span style={{ fontSize: "0.68rem", color: "var(--c-muted)", fontWeight: 700 }}>{d.label}</span>
                </div>
              ))}
            </div>
            <div className="tl-chart-footer">
              <div className="tl-chart-footer__stat">
                <p>Total dépensé</p>
                <p>{totalSpent.toFixed(0)} DT</p>
              </div>
              <div className="tl-chart-footer__stat">
                <p>Moyenne / mois</p>
                <p>{(totalSpent / 6).toFixed(0)} DT</p>
              </div>
            </div>
          </div>

          {/* Donut — répartition statuts */}
          <div className="tl-card tl-chart-card">
            <h3 className="tl-chart-card__title">Statuts</h3>
            <p className="tl-chart-card__sub" style={{ marginBottom: "1.5rem" }}>Répartition de vos réservations</p>
            {/* Donut CSS conic-gradient */}
            <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
              <div
                style={{
                  width: 100, height: 100, borderRadius: "50%", flexShrink: 0,
                  background: `conic-gradient(${donutSegments.map((s) =>
                    `${s.color} ${s.start}deg ${s.start + s.angle}deg`
                  ).join(", ")})`,
                  boxShadow: "0 4px 20px rgba(10,61,98,.15)",
                  position: "relative",
                }}
              >
                <div style={{
                  position: "absolute", inset: 28, borderRadius: "50%",
                  background: "var(--c-surface)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.75rem", fontWeight: 800, color: "var(--c-text)",
                }}>
                  {donutTotal}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", flex: 1 }}>
                {donutSegments.map((s, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: s.color, flexShrink: 0 }} />
                    <span style={{ fontSize: "0.75rem", color: "var(--c-sub)", flex: 1, fontWeight: 500 }}>{s.label}</span>
                    <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--c-text)" }}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Réservations récentes ── */}
      {!loading && reservations.length > 0 && (
        <div className="tl-card tl-card--nopads">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--c-border)" }}>
            <div>
              <h3 style={{ fontWeight: 800, fontSize: "1rem", color: "var(--c-text)", letterSpacing: "-.25px" }}>
                Réservations Récentes
              </h3>
              <p style={{ fontSize: ".75rem", color: "var(--c-sub)", marginTop: 2 }}>Vos 4 dernières réservations</p>
            </div>
            <button className="tl-btn tl-btn--ghost tl-btn--sm" onClick={() => navigate("/client/reservations")}>
              Voir tout →
            </button>
          </div>
          {reservations.slice(0, 4).map((r, i) => {
            const cfg = getCfg(r.status);
            return (
              <div key={r.id} className="tl-recent-row" style={{ animationDelay: `${i * 60}ms` }}
                onClick={() => navigate("/client/reservations")}>
                <div style={{
                  width: 40, height: 40, borderRadius: 11, flexShrink: 0,
                  background: cfg.bg, display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "1.1rem",
                }}>
                  🏠
                </div>
                <div className="tl-recent-row__info">
                  <p className="tl-recent-row__title">{r.service?.title || "Service non disponible"}</p>
                  <p className="tl-recent-row__sub">📅 {r.months} mois · {fmt(r.created_at)}</p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  <span className="tl-recent-row__amount">
                    {parseFloat(r.f_price || r.price || 0).toFixed(0)} DT
                  </span>
                  <span className="tl-badge" style={{ background: cfg.bg, color: cfg.color, fontSize: "0.68rem" }}>
                    {cfg.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── État vide ── */}
      {!loading && reservations.length === 0 && (
        <div className="tl-card">
          <div className="tl-state-center">
            <span style={{ fontSize: "3.5rem", animation: "tl-float 3s ease-in-out infinite" }}>🏖️</span>
            <h3 style={{ fontWeight: 800, fontSize: "1.2rem", color: "var(--c-text)", letterSpacing: "-.3px" }}>
              Bienvenue sur TuniLoc !
            </h3>
            <p style={{ color: "var(--c-sub)", maxWidth: 360, lineHeight: 1.65, fontSize: ".875rem" }}>
              Vous n'avez pas encore de réservations. Explorez nos hébergements et réservez votre prochaine escapade en Tunisie.
            </p>
            <button className="tl-btn tl-btn--primary tl-btn--lg" onClick={() => navigate("/client/clienthomepage")}>
              Explorer les hébergements
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientDashboardPage;