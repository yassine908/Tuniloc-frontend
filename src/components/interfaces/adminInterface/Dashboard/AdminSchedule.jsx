import React, { useState, useEffect, useMemo } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Home,
  User,
  MapPin,
  DollarSign,
  Clock,
  AlertCircle,
  X,
  CheckCircle,
  XCircle,
  Hourglass,
  Check,
  Users,
} from "lucide-react";
import { token, httpGet } from "../../../common/http";

const C = {
  blue: "#3b82f6",
  blueDk: "#1d4ed8",
  blueLt: "#eff6ff",
  green: "#10b981",
  greenLt: "#f0fdf4",
  amber: "#f59e0b",
  amberLt: "#fffbeb",
  red: "#ef4444",
  redLt: "#fef2f2",
  purple: "#8b5cf6",
  purpleLt: "#f5f3ff",
  teal: "#14b8a6",
  tealLt: "#f0fdfa",
  orange: "#f97316",
  orangeLt: "#fff7ed",
  pink: "#ec4899",
  pinkLt: "#fdf2f8",
  slate50: "#f8fafc",
  slate100: "#f1f5f9",
  slate200: "#e2e8f0",
  slate400: "#94a3b8",
  slate500: "#64748b",
  slate600: "#475569",
  slate700: "#334155",
  slate800: "#1e293b",
  white: "#ffffff",
};

const STATUS = {
  confirmed: {
    label: "Confirmé",
    color: C.green,
    bg: C.greenLt,
    pill: "#10b981",
    icon: <CheckCircle size={13} />,
  },
  pending: {
    label: "En attente",
    color: C.amber,
    bg: C.amberLt,
    pill: "#f59e0b",
    icon: <Hourglass size={13} />,
  },
  completed: {
    label: "Complété",
    color: C.blue,
    bg: C.blueLt,
    pill: "#3b82f6",
    icon: <Check size={13} />,
  },
  cancelled: {
    label: "Annulé",
    color: C.red,
    bg: C.redLt,
    pill: "#ef4444",
    icon: <XCircle size={13} />,
  },
};
const getCfg = (s) => STATUS[s?.toLowerCase()] || STATUS.pending;

const PILL_COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#06b6d4",
  "#84cc16",
  "#6366f1",
  "#d946ef",
  "#0ea5e9",
  "#a855f7",
  "#22c55e",
];

const MONTHS_FR = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];
const DAYS_FR = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

const parseLocalDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  const asString = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(asString)) {
    const [y, m, d] = asString.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  const parsed = new Date(asString);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const addMonthsSafe = (date, n) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + n);
  return d;
};
const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const sameDay = (a, b) =>
  a &&
  b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export default function AdminSchedule() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewDate, setViewDate] = useState(new Date());
  const [selected, setSelected] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");

  /* ── Refresh manuel (bouton) ── */
  const refreshData = async () => {
    setLoading(true);
    setError(null);
    try {
      const authToken = token();
      if (!authToken)
        throw new Error(
          "Session expirée ou token manquant. Reconnectez-vous en tant qu'admin.",
        );
      const res = await httpGet(`admin/reservations`);
      if (!res.ok) {
        let serverMessage = "";
        const responseText = await res.text();
        if (responseText) {
          try {
            const parsed = JSON.parse(responseText);
            serverMessage = parsed?.message || parsed?.error || "";
          } catch {
            serverMessage = responseText.slice(0, 180);
          }
        }
        throw new Error(
          `Erreur API ${res.status}${serverMessage ? ` - ${serverMessage}` : ""}`,
        );
      }
      const d = await res.json();
      const arr = Array.isArray(d.data) ? d.data : [];
      setReservations(
        arr.map((r) => {
          const startDate = parseLocalDate(
            r.date_debut || r.start_date || r.created_at,
          );
          const fallbackStart =
            startDate || parseLocalDate(r.created_at) || new Date();
          const endDate =
            parseLocalDate(r.date_fin || r.end_date) ||
            addMonthsSafe(fallbackStart, parseInt(r.nb_mois) || 1);
          return { ...r, startDate: fallbackStart, endDate };
        }),
      );
    } catch (e) {
      setError(
        e.message ||
          "Une erreur est survenue pendant le chargement des réservations.",
      );
    } finally {
      setLoading(false);
    }
  };

  /* ── Chargement initial (IIFE async dans useEffect) ── */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const authToken = token();
        if (!authToken)
          throw new Error(
            "Session expirée ou token manquant. Reconnectez-vous en tant qu'admin.",
          );
        const res = await httpGet(`admin/reservations`);
        if (!res.ok) {
          let serverMessage = "";
          const responseText = await res.text();
          if (responseText) {
            try {
              const parsed = JSON.parse(responseText);
              serverMessage = parsed?.message || parsed?.error || "";
            } catch {
              serverMessage = responseText.slice(0, 180);
            }
          }
          throw new Error(
            `Erreur API ${res.status}${serverMessage ? ` - ${serverMessage}` : ""}`,
          );
        }
        const d = await res.json();
        const arr = Array.isArray(d.data) ? d.data : [];
        if (!cancelled) {
          setReservations(
            arr.map((r) => {
              const startDate = parseLocalDate(
                r.date_debut || r.start_date || r.created_at,
              );
              const fallbackStart =
                startDate || parseLocalDate(r.created_at) || new Date();
              const endDate =
                parseLocalDate(r.date_fin || r.end_date) ||
                addMonthsSafe(fallbackStart, parseInt(r.nb_mois) || 1);
              return { ...r, startDate: fallbackStart, endDate };
            }),
          );
        }
      } catch (e) {
        if (!cancelled)
          setError(
            e.message ||
              "Une erreur est survenue pendant le chargement des réservations.",
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const clientColorMap = useMemo(() => {
    const map = {};
    let idx = 0;
    reservations.forEach((r) => {
      const name = r.user?.name || `Client #${r.id}`;
      if (!map[name]) {
        map[name] = PILL_COLORS[idx % PILL_COLORS.length];
        idx++;
      }
    });
    return map;
  }, [reservations]);

  const { year, month, days } = useMemo(() => {
    const y = viewDate.getFullYear();
    const m = viewDate.getMonth();
    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(y, m, d));
    return { year: y, month: m, days: cells };
  }, [viewDate]);

  const visibleReservations = useMemo(() => {
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0, 23, 59, 59);
    return reservations.filter(
      (r) =>
        r.startDate <= end &&
        r.endDate >= start &&
        (filterStatus === "all" || r.status === filterStatus),
    );
  }, [reservations, year, month, filterStatus]);

  const getDayReservations = (day) => {
    if (!day) return [];
    return visibleReservations.filter(
      (r) =>
        r.startDate.getFullYear() === day.getFullYear() &&
        r.startDate.getMonth() === day.getMonth() &&
        r.startDate.getDate() === day.getDate(),
    );
  };

  const stats = useMemo(
    () => ({
      total: reservations.length,
      confirmed: reservations.filter((r) => r.status === "confirmed").length,
      pending: reservations.filter((r) => r.status === "pending").length,
      revenue: reservations.reduce((s, r) => s + parseFloat(r.f_price || 0), 0),
    }),
    [reservations],
  );

  const prevMonth = () =>
    setViewDate((d) => {
      const n = new Date(d);
      n.setMonth(n.getMonth() - 1);
      return n;
    });
  const nextMonth = () =>
    setViewDate((d) => {
      const n = new Date(d);
      n.setMonth(n.getMonth() + 1);
      return n;
    });
  const goToday = () => setViewDate(new Date());

  if (loading)
    return (
      <div style={S.center}>
        <div style={S.spinner} />
        <p style={{ color: C.slate500, marginTop: 12, fontSize: 15 }}>
          Chargement du planning...
        </p>
      </div>
    );

  if (error)
    return (
      <div style={S.center}>
        <AlertCircle size={40} color={C.red} />
        <p style={{ color: C.slate500, margin: "10px 0" }}>{error}</p>
        <button style={S.btnPrimary} onClick={refreshData}>
          Réessayer
        </button>
      </div>
    );

  return (
    <div style={S.page}>
      <style>{`
        @keyframes sc-spin { to { transform: rotate(360deg); } }
        @keyframes sc-fade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes sc-modal-in { from { opacity: 0; transform: scale(.95) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        .sc-card { animation: sc-fade .35s ease-out both; }
        .sc-day:hover { background: ${C.blueLt} !important; }
        .sc-pill:hover { opacity: .85; transform: translateY(-1px); }
        .sc-row:hover { background: ${C.slate100} !important; }
        .sc-nav-btn:hover { background: ${C.slate100} !important; border-color: ${C.blue} !important; color: ${C.blue} !important; }
        .sc-filter-btn:hover { background: ${C.blueLt} !important; color: ${C.blue} !important; }
        .sc-ghost-btn:hover { background: ${C.slate200} !important; }
        .sc-today-btn:hover { background: ${C.blue} !important; color: #fff !important; }
        .sc-modal-overlay { position: fixed; inset: 0; z-index: 9999; background: rgba(15,23,42,.45); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; }
        .sc-modal { background: #fff; border-radius: 20px; box-shadow: 0 25px 60px rgba(0,0,0,.18); max-width: 480px; width: 92%; animation: sc-modal-in .3s ease-out; max-height: 90vh; overflow-y: auto; }
        @media (max-width: 680px) { .sc-kpi-grid { grid-template-columns: repeat(2,1fr) !important; } .sc-inner { padding: 14px !important; } }
      `}</style>

      <div style={S.inner} className="sc-inner">
        <div style={S.header} className="sc-card">
          <div style={S.headerLeft}>
            <div style={S.iconBox}>
              <Calendar size={22} />
            </div>
            <div>
              <h2 style={S.title}>Planning des réservations</h2>
              <p style={S.sub}>Calendrier & durées des séjours</p>
            </div>
          </div>
          <button
            style={S.btnGhost}
            className="sc-ghost-btn"
            onClick={refreshData}
          >
            <RefreshCw size={14} /> Actualiser
          </button>
        </div>

        <div style={S.kpiGrid} className="sc-kpi-grid sc-card">
          <KpiCard
            label="Total réservations"
            value={stats.total}
            color={C.blue}
            bg={C.blueLt}
            icon={<Calendar size={20} />}
          />
          <KpiCard
            label="Confirmées"
            value={stats.confirmed}
            color={C.green}
            bg={C.greenLt}
            icon={<CheckCircle size={20} />}
          />
          <KpiCard
            label="En attente"
            value={stats.pending}
            color={C.amber}
            bg={C.amberLt}
            icon={<Hourglass size={20} />}
          />
          <KpiCard
            label="Revenus totaux"
            value={`${Math.round(stats.revenue).toLocaleString("fr-TN")} TND`}
            color={C.blue}
            bg={C.blueLt}
            icon={<DollarSign size={20} />}
          />
        </div>

        <div style={S.filterRow} className="sc-card">
          {[
            {
              key: "all",
              label: "Toutes",
              color: C.slate600,
              bg: C.slate100,
              icon: null,
            },
            { key: "confirmed", ...getCfg("confirmed") },
            { key: "pending", ...getCfg("pending") },
            { key: "completed", ...getCfg("completed") },
            { key: "cancelled", ...getCfg("cancelled") },
          ].map(({ key, label, color, bg, icon }) => {
            const isActive = filterStatus === key;
            return (
              <button
                key={key}
                className="sc-filter-btn"
                style={{
                  ...S.filterBtn,
                  ...(isActive
                    ? { background: bg, color, borderColor: color }
                    : {}),
                }}
                onClick={() => setFilterStatus(key)}
              >
                {icon && <span style={{ display: "flex" }}>{icon}</span>}
                {label}
                {key !== "all" && (
                  <span
                    style={{
                      background: isActive ? color : C.slate200,
                      color: isActive ? "#fff" : C.slate500,
                      borderRadius: 99,
                      padding: "0 6px",
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      marginLeft: 2,
                    }}
                  >
                    {reservations.filter((r) => r.status === key).length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div style={S.calCard} className="sc-card">
          <div style={S.calHeader}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                style={S.navBtn}
                className="sc-nav-btn"
                onClick={prevMonth}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                style={S.navBtn}
                className="sc-nav-btn"
                onClick={nextMonth}
              >
                <ChevronRight size={18} />
              </button>
              <button
                style={S.todayBtn}
                className="sc-today-btn"
                onClick={goToday}
              >
                aujourd'hui
              </button>
            </div>
            <span style={S.calTitle}>
              {MONTHS_FR[month]} {year}
            </span>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              {Object.entries(STATUS).map(([k, v]) => (
                <div key={k} style={S.legendItem}>
                  <span style={{ ...S.legendDot, background: v.pill }} />
                  {v.label}
                </div>
              ))}
            </div>
          </div>

          <div style={S.dayHeaderRow}>
            {DAYS_FR.map((d) => (
              <div key={d} style={S.dayHeader}>
                {d}
              </div>
            ))}
          </div>

          <div style={S.calGrid}>
            {days.map((day, i) => {
              const dayResas = getDayReservations(day);
              const isToday = day && sameDay(day, new Date());
              return (
                <div
                  key={i}
                  className={day ? "sc-day" : ""}
                  style={{
                    ...S.calCell,
                    ...(isToday
                      ? { background: "#eff6ff", borderColor: C.blue }
                      : {}),
                    ...(!day
                      ? { background: "#fafbfc", border: "1px solid #f1f5f9" }
                      : {}),
                  }}
                >
                  {day && (
                    <>
                      <span
                        style={{
                          ...S.dayNum,
                          ...(isToday
                            ? {
                                color: "#fff",
                                background: C.blue,
                                borderRadius: "50%",
                                width: 26,
                                height: 26,
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 700,
                              }
                            : {}),
                        }}
                      >
                        {day.getDate()}
                      </span>
                      <div style={S.pillContainer}>
                        {dayResas.slice(0, 3).map((r) => {
                          const clientName = r.user?.name || `#${r.id}`;
                          const pillColor =
                            clientColorMap[clientName] || C.blue;
                          return (
                            <div
                              key={r.id}
                              className="sc-pill"
                              style={{ ...S.pill, background: pillColor }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelected(r);
                              }}
                              title={`${clientName} · ${fmtDate(r.startDate)} → ${fmtDate(r.endDate)}`}
                            >
                              <span style={S.pillAvatar}>
                                {clientName.charAt(0).toUpperCase()}
                              </span>
                              <span style={S.pillText}>
                                {clientName.length > 14
                                  ? clientName.slice(0, 12) + "…"
                                  : clientName}
                              </span>
                            </div>
                          );
                        })}
                        {dayResas.length > 3 && (
                          <div style={S.moreBadge}>
                            +{dayResas.length - 3} plus
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {selected && (
          <div className="sc-modal-overlay" onClick={() => setSelected(null)}>
            <div className="sc-modal" onClick={(e) => e.stopPropagation()}>
              <div style={S.modalHeader}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background:
                        clientColorMap[
                          selected.user?.name || `Client #${selected.id}`
                        ] || C.blue,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: "1rem",
                    }}
                  >
                    {(selected.user?.name || "?").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p
                      style={{
                        margin: 0,
                        fontWeight: 700,
                        fontSize: "1rem",
                        color: C.slate800,
                      }}
                    >
                      Réservation #{selected.id}
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.8rem",
                        color: C.slate500,
                      }}
                    >
                      {selected.service?.title || "—"}
                    </p>
                  </div>
                </div>
                <button style={S.closeBtn} onClick={() => setSelected(null)}>
                  <X size={16} />
                </button>
              </div>
              <div style={S.modalBody}>
                {(() => {
                  const cfg = getCfg(selected.status);
                  return (
                    <div style={{ marginBottom: 18 }}>
                      <span
                        style={{
                          ...S.statusBadgeLg,
                          background: cfg.bg,
                          color: cfg.color,
                        }}
                      >
                        {cfg.icon} {cfg.label}
                      </span>
                    </div>
                  );
                })()}
                <div style={S.modalSection}>
                  <p style={S.modalSectionTitle}>📅 Dates</p>
                  <div style={S.modalDatesGrid}>
                    <div style={S.modalDateBox}>
                      <span style={S.modalDateLabel}>Début</span>
                      <span style={S.modalDateValue}>
                        {fmtDate(selected.startDate)}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        color: C.slate400,
                      }}
                    >
                      →
                    </div>
                    <div style={S.modalDateBox}>
                      <span style={S.modalDateLabel}>Fin prévue</span>
                      <span style={S.modalDateValue}>
                        {fmtDate(selected.endDate)}
                      </span>
                    </div>
                  </div>
                  <p
                    style={{
                      margin: "8px 0 0",
                      fontSize: "0.82rem",
                      color: C.slate500,
                    }}
                  >
                    Durée : <strong>{selected.nb_mois} mois</strong>
                  </p>
                </div>
                <div style={S.modalSection}>
                  <p style={S.modalSectionTitle}>👥 Personnes</p>
                  <div style={S.modalInfoRow}>
                    <User size={15} color={C.blue} />
                    <span style={S.modalInfoLabel}>Client</span>
                    <span style={S.modalInfoValue}>
                      {selected.user?.name || "—"}
                    </span>
                  </div>
                  <div style={S.modalInfoRow}>
                    <Users size={15} color={C.purple} />
                    <span style={S.modalInfoLabel}>Propriétaire</span>
                    <span style={S.modalInfoValue}>
                      {selected.service?.user?.name ||
                        selected.service?.partner?.name ||
                        "—"}
                    </span>
                  </div>
                </div>
                <div style={S.modalSection}>
                  <p style={S.modalSectionTitle}>🏠 Logement</p>
                  <div style={S.modalInfoRow}>
                    <Home size={15} color={C.teal} />
                    <span style={S.modalInfoLabel}>Titre</span>
                    <span style={S.modalInfoValue}>
                      {selected.service?.title || "—"}
                    </span>
                  </div>
                  <div style={S.modalInfoRow}>
                    <MapPin size={15} color={C.red} />
                    <span style={S.modalInfoLabel}>Lieu</span>
                    <span style={S.modalInfoValue}>
                      {selected.service?.localisation || "—"}
                    </span>
                  </div>
                  <div style={S.modalInfoRow}>
                    <DollarSign size={15} color={C.green} />
                    <span style={S.modalInfoLabel}>Montant</span>
                    <span
                      style={{
                        ...S.modalInfoValue,
                        color: C.blue,
                        fontWeight: 700,
                      }}
                    >
                      {parseFloat(selected.f_price || 0).toLocaleString(
                        "fr-TN",
                      )}{" "}
                      TND
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div style={S.tableCard} className="sc-card">
          <div style={S.tableHeader}>
            <p
              style={{
                margin: 0,
                fontWeight: 700,
                color: C.slate800,
                fontSize: "0.95rem",
              }}
            >
              Toutes les réservations
            </p>
            <p style={{ margin: 0, fontSize: "0.8rem", color: C.slate500 }}>
              {
                reservations.filter(
                  (r) => filterStatus === "all" || r.status === filterStatus,
                ).length
              }{" "}
              enregistrement(s)
            </p>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={S.table}>
              <thead>
                <tr style={{ background: C.slate50 }}>
                  {[
                    "ID",
                    "Client",
                    "Propriétaire",
                    "Logement",
                    "Lieu",
                    "Début",
                    "Fin prévue",
                    "Durée",
                    "Montant",
                    "Statut",
                  ].map((h) => (
                    <th key={h} style={S.th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reservations
                  .filter(
                    (r) => filterStatus === "all" || r.status === filterStatus,
                  )
                  .map((r, i) => {
                    const cfg = getCfg(r.status);
                    return (
                      <tr
                        key={r.id}
                        className="sc-row"
                        style={{
                          background: i % 2 === 0 ? C.white : C.slate50,
                          cursor: "pointer",
                        }}
                        onClick={() => setSelected(r)}
                      >
                        <td style={S.td}>
                          <span style={S.idBadge}>#{r.id}</span>
                        </td>
                        <td style={S.td}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                            }}
                          >
                            <div
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: "50%",
                                background:
                                  clientColorMap[
                                    r.user?.name || `Client #${r.id}`
                                  ] || C.blue,
                                color: "#fff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                flexShrink: 0,
                              }}
                            >
                              {(r.user?.name || "?").charAt(0).toUpperCase()}
                            </div>
                            {r.user?.name || "—"}
                          </div>
                        </td>
                        <td
                          style={{ ...S.td, color: C.purple, fontWeight: 600 }}
                        >
                          {r.service?.user?.name ||
                            r.service?.partner?.name ||
                            "—"}
                        </td>
                        <td
                          style={{
                            ...S.td,
                            fontWeight: 600,
                            color: C.slate700,
                          }}
                        >
                          {r.service?.title || "—"}
                        </td>
                        <td
                          style={{
                            ...S.td,
                            color: C.slate500,
                            fontSize: "0.82rem",
                          }}
                        >
                          {r.service?.localisation || "—"}
                        </td>
                        <td style={S.td}>{fmtDate(r.startDate)}</td>
                        <td style={S.td}>{fmtDate(r.endDate)}</td>
                        <td style={{ ...S.td, fontWeight: 600 }}>
                          {r.nb_mois} mois
                        </td>
                        <td style={{ ...S.td, fontWeight: 600, color: C.blue }}>
                          {parseFloat(r.f_price || 0).toLocaleString("fr-TN")}{" "}
                          TND
                        </td>
                        <td style={S.td}>
                          <span
                            style={{
                              ...S.statusBadge,
                              background: cfg.bg,
                              color: cfg.color,
                            }}
                          >
                            {cfg.icon} {cfg.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, color, bg, icon }) {
  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: 16,
        padding: "18px 20px",
        boxShadow: "0 1px 4px rgba(15,23,42,.07)",
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color,
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <p
          style={{
            margin: 0,
            fontSize: "1.35rem",
            fontWeight: 800,
            color: "#1e293b",
          }}
        >
          {value}
        </p>
        <p style={{ margin: "2px 0 0", fontSize: "0.78rem", color: "#64748b" }}>
          {label}
        </p>
      </div>
    </div>
  );
}

const S = {
  page: { background: "#f1f5f9", minHeight: "100%" },
  inner: { padding: 28, maxWidth: 1400, margin: "0 auto" },
  center: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 340,
  },
  spinner: {
    width: 36,
    height: 36,
    border: "3px solid #e2e8f0",
    borderTopColor: "#3b82f6",
    borderRadius: "50%",
    animation: "sc-spin .7s linear infinite",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#fff",
    padding: "18px 24px",
    borderRadius: 18,
    boxShadow: "0 1px 4px rgba(15,23,42,.07)",
    marginBottom: 20,
  },
  headerLeft: { display: "flex", alignItems: "center", gap: 14 },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    background: "#eff6ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#3b82f6",
  },
  title: { margin: 0, fontSize: "1.2rem", fontWeight: 700, color: "#1e293b" },
  sub: { margin: "2px 0 0", fontSize: "0.82rem", color: "#64748b" },
  btnGhost: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "8px 16px",
    borderRadius: 10,
    background: "#f1f5f9",
    color: "#475569",
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.85rem",
    transition: "background .15s",
  },
  btnPrimary: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "9px 18px",
    borderRadius: 10,
    background: "#3b82f6",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.875rem",
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4,1fr)",
    gap: 16,
    marginBottom: 20,
  },
  filterRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    background: "#fff",
    padding: "14px 18px",
    borderRadius: 14,
    boxShadow: "0 1px 4px rgba(15,23,42,.07)",
    marginBottom: 22,
  },
  filterBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    padding: "7px 14px",
    borderRadius: 8,
    background: "#f1f5f9",
    color: "#64748b",
    border: "1.5px solid transparent",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.82rem",
    transition: "all .15s",
  },
  calCard: {
    background: "#fff",
    borderRadius: 18,
    boxShadow: "0 1px 4px rgba(15,23,42,.07)",
    padding: 22,
    marginBottom: 22,
  },
  calHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
    flexWrap: "wrap",
    gap: 12,
  },
  calTitle: { fontWeight: 700, fontSize: "1.3rem", color: "#1e293b" },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    border: "1.5px solid #e2e8f0",
    background: "#fff",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#64748b",
    transition: "all .15s",
  },
  todayBtn: {
    padding: "6px 14px",
    borderRadius: 8,
    border: "1.5px solid #e2e8f0",
    background: "#fff",
    cursor: "pointer",
    color: "#64748b",
    fontWeight: 600,
    fontSize: "0.82rem",
    transition: "all .15s",
  },
  dayHeaderRow: {
    display: "grid",
    gridTemplateColumns: "repeat(7,1fr)",
    gap: 0,
  },
  dayHeader: {
    textAlign: "center",
    fontSize: "0.78rem",
    fontWeight: 700,
    color: C.slate600,
    padding: "10px 0",
    background: "#f8fafc",
    borderBottom: "2px solid #e2e8f0",
    borderRight: "1px solid #f1f5f9",
  },
  calGrid: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 0 },
  calCell: {
    minHeight: 110,
    border: "1px solid #e8ecf1",
    padding: "6px 8px",
    background: "#fff",
    display: "flex",
    flexDirection: "column",
    gap: 3,
    cursor: "default",
    transition: "background .15s",
  },
  dayNum: {
    fontSize: "0.82rem",
    color: "#475569",
    fontWeight: 500,
    lineHeight: 1,
    alignSelf: "flex-end",
    marginBottom: 4,
  },
  pillContainer: { display: "flex", flexDirection: "column", gap: 3, flex: 1 },
  pill: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    padding: "3px 8px",
    borderRadius: 6,
    color: "#fff",
    fontSize: "0.72rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all .15s",
    overflow: "hidden",
    whiteSpace: "nowrap",
  },
  pillAvatar: {
    width: 18,
    height: 18,
    borderRadius: "50%",
    background: "rgba(255,255,255,.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.62rem",
    fontWeight: 700,
    flexShrink: 0,
  },
  pillText: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  moreBadge: {
    fontSize: "0.68rem",
    color: "#94a3b8",
    paddingLeft: 3,
    fontWeight: 600,
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    fontSize: "0.76rem",
    color: "#64748b",
  },
  legendDot: { width: 8, height: 8, borderRadius: "50%", flexShrink: 0 },
  modalHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "20px 24px",
    borderBottom: "1px solid #f1f5f9",
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    border: "1.5px solid #e2e8f0",
    background: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#94a3b8",
    transition: "all .15s",
  },
  modalBody: { padding: "20px 24px 24px" },
  modalSection: {
    marginBottom: 18,
    padding: "14px 16px",
    background: "#f8fafc",
    borderRadius: 12,
    border: "1px solid #f1f5f9",
  },
  modalSectionTitle: {
    margin: "0 0 10px",
    fontWeight: 700,
    fontSize: "0.85rem",
    color: "#334155",
  },
  modalDatesGrid: { display: "flex", alignItems: "center", gap: 12 },
  modalDateBox: {
    flex: 1,
    background: "#fff",
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #e2e8f0",
  },
  modalDateLabel: {
    display: "block",
    fontSize: "0.72rem",
    color: "#94a3b8",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    marginBottom: 3,
  },
  modalDateValue: {
    display: "block",
    fontSize: "0.9rem",
    fontWeight: 700,
    color: "#1e293b",
  },
  modalInfoRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "7px 0",
    borderBottom: "1px solid #f1f5f9",
  },
  modalInfoLabel: {
    fontSize: "0.8rem",
    color: "#64748b",
    width: 90,
    flexShrink: 0,
  },
  modalInfoValue: { fontSize: "0.88rem", color: "#1e293b", fontWeight: 600 },
  statusBadgeLg: {
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    padding: "6px 14px",
    borderRadius: 8,
    fontSize: "0.85rem",
    fontWeight: 700,
  },
  statusBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    padding: "4px 10px",
    borderRadius: 6,
    fontSize: "0.8rem",
    fontWeight: 600,
  },
  tableCard: {
    background: "#fff",
    borderRadius: 18,
    boxShadow: "0 1px 4px rgba(15,23,42,.07)",
    overflow: "hidden",
  },
  tableHeader: {
    padding: "16px 22px",
    borderBottom: "1px solid #f1f5f9",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" },
  th: {
    padding: "11px 14px",
    textAlign: "left",
    fontSize: "0.73rem",
    fontWeight: 700,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    borderBottom: "1px solid #f1f5f9",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "12px 14px",
    color: "#334155",
    borderBottom: "1px solid #f8fafc",
  },
  idBadge: {
    background: "#f1f5f9",
    color: "#475569",
    borderRadius: 6,
    padding: "3px 8px",
    fontWeight: 700,
    fontSize: "0.78rem",
  },
};
