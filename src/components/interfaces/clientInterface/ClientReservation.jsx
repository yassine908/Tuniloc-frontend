import React, { useEffect, useState, useContext } from "react";
import { useOutletContext } from "react-router-dom";
import { apiUrl, token } from "../../common/http";
import { Authcontext } from "../../authentication/Auth";
import { useLanguage } from "../../common/LanguageContext";
import "../../../css/ClientInterface/ClientReservationsPage.css";
import { generateInvoicePDF } from "./generateInvoicePDF";   

const ClientReservationsPage = () => {
  const { user } = useContext(Authcontext);
  const { darkMode } = useOutletContext?.() || {};
  const { language, t } = useLanguage();

  const STATUS = {
    pending: { label: t("En attente", "Pending", "قيد الانتظار"), color: "#f59e0b", bg: "rgba(245,158,11,.12)" },
    confirmed: { label: t("Confirme", "Confirmed", "مؤكد"), color: "#3b82f6", bg: "rgba(59,130,246,.12)" },
    completed: { label: t("Complete", "Completed", "مكتمل"), color: "#10b981", bg: "rgba(16,185,129,.12)" },
    cancelled: { label: t("Annule", "Cancelled", "ملغى"), color: "#ef4444", bg: "rgba(239,68,68,.12)" },
  };
  const getCfg = (s) => STATUS[s?.toLowerCase()] || STATUS.pending;
  const locale = language === "ar" ? "ar-TN" : language === "en" ? "en-US" : "fr-FR";
  const fmt = (d) =>
    d ? new Date(d).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" }) : "—";

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedResa, setSelectedResa] = useState(null);

  const load = async () => {
    if (!user?.id) { setError(t("ID utilisateur introuvable", "User ID not found", "لم يتم العثور على معرف المستخدم")); setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch(`${apiUrl}user/${user.id}/reservations`, {
        headers: { Accept: "application/json", Authorization: "Bearer " + token() },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || t(`Erreur ${res.status}`, `Error ${res.status}`, `خطا ${res.status}`));
      setReservations(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [user?.id]);

  const totalAmount = reservations.reduce((s, r) => s + parseFloat(r.f_price || r.price || 0), 0);

  const STATS = [
    {
      label: t("Total Reservations", "Total Reservations", "اجمالي الحجوزات"), value: reservations.length,
      icon: "📅", color: "#0A3D62", bg: "rgba(10,61,98,.09)",
    },
    {
      label: t("Montant Total", "Total Amount", "المبلغ الاجمالي"), value: `${totalAmount.toFixed(0)} DT`,
      icon: "💰", color: "#10b981", bg: "rgba(16,185,129,.09)",
    },
    {
      label: t("Actives", "Active", "نشطة"), value: reservations.filter((r) => r.status === "confirmed").length,
      icon: "✅", color: "#3b82f6", bg: "rgba(59,130,246,.09)",
    },
    {
      label: t("Derniere Reservation", "Latest Reservation", "اخر حجز"), value: reservations[0] ? fmt(reservations[0].created_at) : "—",
      icon: "🕐", color: "#f59e0b", bg: "rgba(245,158,11,.09)",
    },
  ];

  const FILTERS = ["all", "confirmed", "pending", "completed", "cancelled"];
  const filtered = filterStatus === "all"
    ? reservations
    : reservations.filter((r) => r.status?.toLowerCase() === filterStatus);

  const SkeletonRow = () => (
    <tr>
      {Array.from({ length: 7 }).map((_, i) => (
        <td key={i} style={{ padding: "1rem 1.5rem" }}>
          <div className="tl-skeleton" style={{ height: 14, width: i === 1 ? "80%" : "60%" }} />
        </td>
      ))}
    </tr>
  );

  return (
    <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>
      {/* ── En-tête ── */}
      <div className="tl-page-header">
        <div>
          <h1 className="tl-page-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="26" height="26">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {t("Mes Reservations", "My Reservations", "حجوزاتي")}
          </h1>
          <p className="tl-page-sub">{t("Gerez et suivez toutes vos reservations en temps reel", "Manage and track all your reservations in real time", "ادِر وتابع كل حجوزاتك في الوقت الحقيقي")}</p>
        </div>
        <button className="tl-btn tl-btn--primary" onClick={load} disabled={loading}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"
            style={loading ? { animation: "tl-spin .8s linear infinite" } : {}}>
            <polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          {t("Actualiser", "Refresh", "تحديث")}
        </button>
      </div>

      {/* ── Stat cards ── */}
      {!loading && !error && reservations.length > 0 && (
        <div className="tl-stats-row">
          {STATS.map((s, i) => (
            <div key={i} className="tl-stat-card" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="tl-stat-card__icon" style={{ background: s.bg, color: s.color }}>
                <span style={{ fontSize: "1.25rem" }}>{s.icon}</span>
              </div>
              <div>
                <p className="tl-stat-card__label">{s.label}</p>
                <p className="tl-stat-card__value">{s.value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Filtres ── */}
      {!loading && !error && reservations.length > 0 && (
        <div className="tl-filter-bar">
          {FILTERS.map((f) => (
            <button key={f} className={`tl-chip${filterStatus === f ? " tl-chip--active" : ""}`}
              onClick={() => setFilterStatus(f)}>
              {f === "all" ? t("Toutes", "All", "الكل") : STATUS[f]?.label}
              <span className="tl-chip__count">
                {f === "all" ? reservations.length : reservations.filter((r) => r.status?.toLowerCase() === f).length}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* ── Loading ── */}
      {loading && (
        <div className="tl-card tl-card--nopads">
          <div className="tl-table-wrap">
            <table className="tl-table">
              <thead><tr>
                {[t("N°", "No.", "الرقم"), t("Service", "Service", "الخدمة"), t("Duree", "Duration", "المدة"), t("Prix", "Price", "السعر"), t("Statut", "Status", "الحالة"), t("Date", "Date", "التاريخ"), t("Actions", "Actions", "الاجراءات")].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr></thead>
              <tbody>{Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}</tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Erreur ── */}
      {error && (
        <div className="tl-card">
          <div className="tl-state-center">
            <span style={{ fontSize: "3rem" }}>⚠️</span>
            <h3 style={{ fontWeight: 700, color: "var(--c-text)" }}>{t("Une erreur est survenue", "An error occurred", "حدث خطا")}</h3>
            <p style={{ color: "var(--c-sub)" }}>{error}</p>
            <button className="tl-btn tl-btn--primary" onClick={load}>{t("Reessayer", "Try again", "اعادة المحاولة")}</button>
          </div>
        </div>
      )}

      {/* ── Liste vide ── */}
      {!loading && !error && reservations.length === 0 && (
        <div className="tl-card">
          <div className="tl-state-center">
            <span style={{ fontSize: "3.5rem", animation: "tl-float 3s ease-in-out infinite" }}>📭</span>
            <h3 style={{ fontWeight: 800, fontSize: "1.2rem", color: "var(--c-text)", letterSpacing: "-.3px" }}>
              {t("Aucune reservation", "No reservations", "لا توجد حجوزات")}
            </h3>
            <p style={{ color: "var(--c-sub)", fontSize: ".875rem" }}>
              {t("Vous n'avez pas encore effectue de reservations.", "You have not made any reservations yet.", "لم تقم باي حجز بعد.")}
            </p>
          </div>
        </div>
      )}

      {/* ── Tableau ── */}
      {!loading && !error && filtered.length > 0 && (
        <div className="tl-card tl-card--nopads">
          <div className="tl-table-wrap">
            <table className="tl-table">
              <thead>
                <tr>
                  <th>{t("N° Reservation", "Reservation No.", "رقم الحجز")}</th>
                  <th>{t("Service", "Service", "الخدمة")}</th>
                  <th>{t("Duree", "Duration", "المدة")}</th>
                  <th>{t("Prix", "Price", "السعر")}</th>
                  <th>{t("Statut", "Status", "الحالة")}</th>
                  <th>{t("Date", "Date", "التاريخ")}</th>
                  <th>{t("Actions", "Actions", "الاجراءات")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const cfg = getCfg(r.status);
                  return (
                    <tr key={r.id} className="tl-table__row">
                      <td><span className="tl-table__id">#{r.id}</span></td>
                      <td><span className="tl-table__service-name">{r.service?.title || "—"}</span></td>
                      <td><span className="tl-table__duration">📅 {r.months} {t("mois", "months", "اشهر")}</span></td>
                      <td>
                        <span className="tl-table__price">
                          {parseFloat(r.f_price || r.price || 0).toFixed(2)} DT
                        </span>
                      </td>
                      <td>
                        <span className="tl-badge" style={{ background: cfg.bg, color: cfg.color }}>
                          {cfg.label}
                        </span>
                      </td>
                      <td className="tl-table__date">{fmt(r.created_at)}</td>
                      <td>
                        <div className="tl-table__actions">
                          <button className="tl-action-btn" title={t("Voir les details", "View details", "عرض التفاصيل")}
                            onClick={() => setSelectedResa(r)}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                            </svg>
                          </button>
                          <button className="tl-action-btn" title={t("Telecharger facture", "Download invoice", "تنزيل الفاتورة")} onClick={() => generateInvoicePDF(r)}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Modal détail ── */}
      {selectedResa && (
        <div className="tl-modal-backdrop" onClick={() => setSelectedResa(null)}>
          <div className="tl-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tl-modal__header">
              <h3>{t("Reservation", "Reservation", "الحجز")} #{selectedResa.id}</h3>
              <button className="tl-modal__close" onClick={() => setSelectedResa(null)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="tl-modal__body">
              {[
                [t("Service", "Service", "الخدمة"), selectedResa.service?.title || "—"],
                [t("Duree", "Duration", "المدة"), `${selectedResa.months} ${t("mois", "months", "اشهر")}`],
                [t("Prix Total", "Total Price", "السعر الاجمالي"), `${parseFloat(selectedResa.f_price || selectedResa.price || 0).toFixed(2)} DT`],
                [t("Statut", "Status", "الحالة"), getCfg(selectedResa.status).label],
                [t("Date de creation", "Creation date", "تاريخ الانشاء"), fmt(selectedResa.created_at)],
              ].map(([label, value]) => (
                <div key={label} className="tl-modal__row">
                  <span className="tl-modal__label">{label}</span>
                  <span className="tl-modal__value">{value}</span>
                </div>
              ))}
            </div>
            <div className="tl-modal__footer">
            <button
              className="tl-btn tl-btn--primary"
              onClick={() => generateInvoicePDF(selectedResa)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                {t("Telecharger Facture", "Download Invoice", "تنزيل الفاتورة")}
              </button>
              <button className="tl-btn tl-btn--ghost" onClick={() => setSelectedResa(null)}>{t("Fermer", "Close", "اغلاق")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientReservationsPage;