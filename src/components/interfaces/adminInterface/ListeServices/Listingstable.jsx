import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import { httpGet, httpDelete } from "../../../common/http";
import { coverImageUrl } from "../../../common/cloudinaryUrl";
import { Link } from "react-router-dom";
import { toast } from "@toast";
import {
  Home,
  MapPin,
  RefreshCw,
  Edit2,
  Trash2,
  Plus,
  Search,
  Calendar,
  User,
  Sun,
  Clock,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

/* ─── inline styles (no external .scss dependency) ─────────────────── */
const S = {
  wrap: {
    padding: "2rem",
    background: "#f0f4ff",
    minHeight: "100vh",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
  },

  /* Header */
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
    padding: "1.25rem 1.75rem",
    background: "#fff",
    borderRadius: 20,
    boxShadow: "0 2px 20px rgba(30,60,180,.07)",
    border: "1px solid #e8eeff",
    gap: "1rem",
    flexWrap: "wrap",
  },
  headerLeft: { display: "flex", alignItems: "center", gap: "1rem" },
  headerIcon: {
    width: 46,
    height: 46,
    background: "linear-gradient(135deg,#1a3fc4 0%,#4f7dff 100%)",
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    boxShadow: "0 6px 18px rgba(26,63,196,.30)",
    flexShrink: 0,
  },
  headerTitle: {
    margin: 0,
    fontSize: "1.4rem",
    fontWeight: 800,
    color: "#0d1b6e",
    letterSpacing: "-.5px",
  },
  headerSub: {
    margin: 0,
    fontSize: ".72rem",
    color: "#7b8ab8",
    fontWeight: 500,
  },
  countBadge: {
    background: "linear-gradient(135deg,#1a3fc4,#4f7dff)",
    color: "#fff",
    padding: ".3rem 1rem",
    borderRadius: 99,
    fontSize: ".72rem",
    fontWeight: 800,
    boxShadow: "0 3px 12px rgba(79,125,255,.25)",
    whiteSpace: "nowrap",
  },
  headerRight: {
    display: "flex",
    gap: ".75rem",
    flexWrap: "wrap",
    alignItems: "center",
  },
  btnRefresh: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".4rem",
    padding: ".6rem 1rem",
    border: "1.5px solid #d8e0ff",
    borderRadius: 12,
    background: "#fff",
    color: "#4f7dff",
    fontSize: ".82rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all .2s",
    fontFamily: "inherit",
  },
  btnCreate: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".5rem",
    padding: ".6rem 1.2rem",
    background: "linear-gradient(135deg,#1a3fc4,#4f7dff)",
    color: "#fff",
    textDecoration: "none",
    borderRadius: 12,
    fontWeight: 700,
    fontSize: ".82rem",
    boxShadow: "0 4px 14px rgba(79,125,255,.30)",
    transition: "all .2s",
    whiteSpace: "nowrap",
  },

  /* Search banner */
  searchBanner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: ".75rem 1.25rem",
    background: "#eef2ff",
    border: "1px solid #c7d2fe",
    borderRadius: 12,
    marginBottom: "1.25rem",
    gap: "1rem",
  },
  bannerText: {
    display: "flex",
    alignItems: "center",
    gap: ".5rem",
    color: "#1a3fc4",
    fontWeight: 600,
    fontSize: ".85rem",
  },
  bannerCount: {
    background: "#fff",
    color: "#4f7dff",
    padding: ".25rem .8rem",
    borderRadius: 8,
    fontSize: ".78rem",
    fontWeight: 700,
  },

  /* Table card */
  card: {
    background: "#fff",
    borderRadius: 20,
    overflow: "hidden",
    boxShadow: "0 2px 20px rgba(30,60,180,.07)",
    border: "1px solid #e8eeff",
    animation: "fadeIn .4s ease-out",
  },
  cardHeader: {
    padding: "1rem 1.5rem",
    borderBottom: "1px solid #f0f4ff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    margin: 0,
    fontSize: ".9rem",
    fontWeight: 800,
    color: "#0d1b6e",
    letterSpacing: "-.2px",
  },
  cardSub: {
    margin: "2px 0 0",
    fontSize: ".72rem",
    color: "#9aacdf",
    fontWeight: 500,
  },

  /* Table */
  tableWrap: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    padding: ".8rem 1rem",
    textAlign: "left",
    fontSize: ".64rem",
    fontWeight: 800,
    color: "#7b8ab8",
    textTransform: "uppercase",
    letterSpacing: ".7px",
    background: "#f8faff",
    borderBottom: "1px solid #eef2ff",
    whiteSpace: "nowrap",
    userSelect: "none",
    cursor: "pointer",
  },
  td: {
    padding: ".875rem 1rem",
    fontSize: ".84rem",
    color: "#334155",
    verticalAlign: "middle",
    borderBottom: "1px solid #f8faff",
  },
  trHover: { transition: "background .12s" },

  /* Cells */
  idBadge: {
    background: "#eef2ff",
    color: "#1a3fc4",
    padding: ".22rem .65rem",
    borderRadius: 8,
    fontWeight: 800,
    fontSize: ".73rem",
    border: "1px solid #c7d2fe",
    display: "inline-block",
    letterSpacing: ".2px",
  },
  propCell: { display: "flex", alignItems: "center", gap: ".75rem" },
  thumb: {
    width: 42,
    height: 42,
    borderRadius: 11,
    objectFit: "cover",
    flexShrink: 0,
    border: "2px solid #eef2ff",
  },
  thumbPlaceholder: {
    width: 42,
    height: 42,
    borderRadius: 11,
    background: "#eef2ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#4f7dff",
    flexShrink: 0,
  },
  propTitle: {
    fontWeight: 700,
    color: "#0d1b6e",
    fontSize: ".84rem",
    lineHeight: 1.3,
  },
  location: {
    display: "flex",
    alignItems: "center",
    gap: ".3rem",
    color: "#7b8ab8",
    fontSize: ".82rem",
    fontWeight: 500,
  },

  /* Tarif split */
  tarifCell: { display: "flex", flexDirection: "column", gap: ".3rem" },
  tarifDay: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".35rem",
    background: "#fef3c7",
    color: "#92400e",
    padding: ".22rem .65rem",
    borderRadius: 8,
    fontSize: ".78rem",
    fontWeight: 800,
    whiteSpace: "nowrap",
    border: "1px solid #fde68a",
  },
  tarifMonth: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".35rem",
    background: "#dbeafe",
    color: "#1e40af",
    padding: ".22rem .65rem",
    borderRadius: 8,
    fontSize: ".78rem",
    fontWeight: 800,
    whiteSpace: "nowrap",
    border: "1px solid #bfdbfe",
  },
  tarifEmpty: { color: "#cbd5e1", fontSize: ".8rem" },

  /* Badges */
  badgeGreen: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".3rem",
    padding: ".28rem .75rem",
    borderRadius: 99,
    background: "#d1fae5",
    color: "#065f46",
    fontSize: ".73rem",
    fontWeight: 700,
    whiteSpace: "nowrap",
    border: "1px solid #a7f3d0",
  },
  badgeAmber: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".3rem",
    padding: ".28rem .75rem",
    borderRadius: 99,
    background: "#fef3c7",
    color: "#92400e",
    fontSize: ".73rem",
    fontWeight: 700,
    whiteSpace: "nowrap",
    border: "1px solid #fde68a",
  },
  badgeBlue: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".3rem",
    padding: ".28rem .75rem",
    borderRadius: 99,
    background: "#eff6ff",
    color: "#1d4ed8",
    fontSize: ".73rem",
    fontWeight: 700,
    whiteSpace: "nowrap",
    border: "1px solid #bfdbfe",
  },
  badgeSlate: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".3rem",
    padding: ".28rem .75rem",
    borderRadius: 99,
    background: "#f1f5f9",
    color: "#475569",
    fontSize: ".73rem",
    fontWeight: 700,
    whiteSpace: "nowrap",
    border: "1px solid #e2e8f0",
  },
  badgePurple: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".3rem",
    padding: ".28rem .75rem",
    borderRadius: 99,
    background: "#f3e8ff",
    color: "#6b21a8",
    fontSize: ".73rem",
    fontWeight: 700,
    whiteSpace: "nowrap",
    border: "1px solid #e9d5ff",
  },

  /* Client / date */
  clientCell: {
    display: "flex",
    alignItems: "center",
    gap: ".4rem",
    fontSize: ".83rem",
    fontWeight: 600,
    color: "#334155",
  },
  dateCell: {
    display: "flex",
    alignItems: "center",
    gap: ".3rem",
    fontSize: ".8rem",
    color: "#64748b",
    fontWeight: 600,
    fontVariantNumeric: "tabular-nums",
  },
  dash: { color: "#cbd5e1", fontSize: ".85rem" },

  /* Actions */
  actions: { display: "flex", gap: ".45rem" },
  btnEdit: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".35rem",
    padding: ".42rem .85rem",
    border: "1.5px solid #c7d2fe",
    borderRadius: 10,
    background: "#eef2ff",
    color: "#1a3fc4",
    fontSize: ".76rem",
    fontWeight: 700,
    cursor: "pointer",
    textDecoration: "none",
    transition: "all .18s",
    fontFamily: "inherit",
    whiteSpace: "nowrap",
  },
  btnDel: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".35rem",
    padding: ".42rem .85rem",
    border: "1.5px solid #fecaca",
    borderRadius: 10,
    background: "#fff5f5",
    color: "#dc2626",
    fontSize: ".76rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all .18s",
    fontFamily: "inherit",
    whiteSpace: "nowrap",
  },

  /* Loading */
  loading: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "5rem 2rem",
    background: "#fff",
    borderRadius: 20,
    gap: "1rem",
    color: "#7b8ab8",
    fontSize: ".88rem",
    fontWeight: 600,
    boxShadow: "0 2px 20px rgba(30,60,180,.07)",
  },
  spinner: {
    width: 36,
    height: 36,
    border: "3px solid #e8eeff",
    borderTopColor: "#4f7dff",
    borderRadius: "50%",
    animation: "spin .65s linear infinite",
    flexShrink: 0,
  },

  /* Empty */
  empty: {
    textAlign: "center",
    padding: "4rem 2rem",
    background: "#fff",
    borderRadius: 20,
    boxShadow: "0 2px 20px rgba(30,60,180,.07)",
  },
  emptyIcon: {
    width: 68,
    height: 68,
    background: "#eef2ff",
    borderRadius: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 1.25rem",
    color: "#4f7dff",
  },
};

/* ─── helpers ──────────────────────────────────────────────────────── */
const fmt = (n) => parseFloat(n || 0).toLocaleString("fr-TN");

const RentalBadge = ({ type }) => {
  if (type === "daily")
    return (
      <span style={S.badgeAmber}>
        <Sun size={11} /> Journalière
      </span>
    );
  if (type === "monthly")
    return (
      <span style={S.badgeBlue}>
        <Clock size={11} /> Mensuelle
      </span>
    );
  if (type === "both") return <span style={S.badgePurple}>Jour + Mois</span>;
  return <span style={S.dash}>—</span>;
};

const AvailBadge = ({ v }) => {
  if (v === "available") return <span style={S.badgeGreen}>✓ Disponible</span>;
  if (v === "reserved") return <span style={S.badgeAmber}>🔒 Réservé</span>;
  return <span style={S.badgeSlate}>{v || "—"}</span>;
};

const TypeBadge = ({ t }) => <span style={S.badgeBlue}>{t || "—"}</span>;

const TarifCell = ({ service }) => {
  const { rental_type, price_per_day, price_per_month } = service;
  const showDay = rental_type === "daily" || rental_type === "both";
  const showMonth = rental_type === "monthly" || rental_type === "both";
  if (!showDay && !showMonth) {
    const fallback = fmt(price_per_month || price_per_day);
    return <span style={S.tarifDay}>{fallback} TND</span>;
  }
  return (
    <div style={S.tarifCell}>
      {showDay && (
        <span style={S.tarifDay}>
          <Sun size={10} />
          {fmt(price_per_day)} TND/j
        </span>
      )}
      {showMonth && (
        <span style={S.tarifMonth}>
          <Clock size={10} />
          {fmt(price_per_month)} TND/mois
        </span>
      )}
    </div>
  );
};

/* ─── Sort helper ──────────────────────────────────────────────────── */
const SortIcon = ({ col, sort }) => {
  if (sort.col !== col)
    return (
      <span style={{ opacity: 0.3, marginLeft: 3 }}>
        <ChevronUp size={11} />
      </span>
    );
  return sort.asc ? (
    <span style={{ color: "#4f7dff", marginLeft: 3 }}>
      <ChevronUp size={11} />
    </span>
  ) : (
    <span style={{ color: "#4f7dff", marginLeft: 3 }}>
      <ChevronDown size={11} />
    </span>
  );
};

/* ═══════════════════════════════════════════════════════════════════ */
const ListingsTable = () => {
  const context = useOutletContext();
  const searchQuery = context?.searchQuery || "";

  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reservations, setReservations] = useState([]);
  const [, setHoveredRow] = useState(null);
  const [sort, setSort] = useState({ col: "id", asc: false });

  /* ── fetch ── */
  const fetchServices = useCallback(async () => {
    setIsLoading(true);
    try {
      const [svcRes, resaRes] = await Promise.all([
        httpGet("services"),
        httpGet("admin/reservations"),
      ]);
      const result = await svcRes.json();
      const resaResult = await resaRes.json();

      if (result?.data) {
        setServices(result.data);
      }
      const resaList = Array.isArray(resaResult)
        ? resaResult
        : (resaResult?.data ?? []);
      setReservations(resaList);
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors du chargement des annonces");
    } finally {
      setIsLoading(false);
    }
  }, []);

  /* ── delete ── */
  const deleteService = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette annonce ?"))
      return;
    try {
      const res = await httpDelete("services/" + id);
      const result = await res.json();
      if (result.status === true) {
        const next = services.filter((s) => s.id !== id);
        setServices(next);
        toast.success("Annonce supprimée !");
      } else toast.error("Erreur lors de la suppression.");
    } catch {
      toast.error("Erreur lors de la suppression.");
    }
  };

  /* ── filter (dérivé pendant le render, pas de setState) ── */
  const filterServices = useCallback((query, list) => {
    if (!query?.trim()) return list;
    const q = query.toLowerCase().trim();
    return list.filter((s) =>
      [
        s.title,
        s.localisation,
        s.availability,
        s.type,
        s.rental_type,
        s.price_per_day?.toString(),
        s.price_per_month?.toString(),
      ].some((v) => v?.toLowerCase().includes(q)),
    );
  }, []);

  /* ── sort ── */
  const sortServices = useCallback(
    (list) => {
      return [...list].sort((a, b) => {
        let va, vb;
        if (sort.col === "id") {
          va = a.id;
          vb = b.id;
        } else if (sort.col === "title") {
          va = a.title?.toLowerCase();
          vb = b.title?.toLowerCase();
        } else if (sort.col === "day") {
          va = +a.price_per_day || 0;
          vb = +b.price_per_day || 0;
        } else if (sort.col === "month") {
          va = +a.price_per_month || 0;
          vb = +b.price_per_month || 0;
        } else {
          va = a[sort.col];
          vb = b[sort.col];
        }
        if (va < vb) return sort.asc ? -1 : 1;
        if (va > vb) return sort.asc ? 1 : -1;
        return 0;
      });
    },
    [sort],
  );

  const toggleSort = (col) =>
    setSort((prev) =>
      prev.col === col ? { col, asc: !prev.asc } : { col, asc: true },
    );

  /* ── Dériver filteredServices pendant le render ── */
  const filteredServices = useMemo(() => {
    if (services.length === 0) return [];
    return filterServices(searchQuery, services);
  }, [searchQuery, services, filterServices]);

  const displayed = useMemo(
    () => sortServices(filteredServices),
    [sortServices, filteredServices],
  );

  useEffect(() => {
    // FIX react-hooks/set-state-in-effect: fonction locale dans l'effet
    async function loadOnMount() {
      await fetchServices();
    }
    loadOnMount();
  }, [fetchServices]);

  /* ── render ── */
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        @keyframes fadeIn  { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:none} }
        @keyframes spin    { to { transform:rotate(360deg) } }
        @keyframes rowIn   { from{opacity:0;transform:translateX(-4px)} to{opacity:1;transform:none} }
        .lt-tr { animation: rowIn .3s ease-out both; }
        .lt-tr:hover { background:#f8faff !important; }
        .lt-th:hover { color:#1a3fc4 !important; }
        .btn-edit-h:hover  { background:linear-gradient(135deg,#1a3fc4,#4f7dff)!important; color:#fff!important; border-color:transparent!important; transform:translateY(-1px); box-shadow:0 4px 12px rgba(79,125,255,.25); }
        .btn-del-h:hover   { background:#dc2626!important; color:#fff!important; border-color:transparent!important; transform:translateY(-1px); box-shadow:0 4px 12px rgba(220,38,38,.25); }
        .btn-refresh-h:hover { background:#eef2ff!important; border-color:#4f7dff!important; }
        .btn-create-h:hover  { transform:translateY(-2px); box-shadow:0 6px 22px rgba(79,125,255,.38)!important; }
      `}</style>

      <div style={S.wrap}>
        {/* Header */}
        <div style={S.header}>
          <div style={S.headerLeft}>
            <div style={S.headerIcon}>
              <Home size={20} />
            </div>
            <div>
              <h2 style={S.headerTitle}>Logements</h2>
              <p style={S.headerSub}>Gestion des annonces immobilières</p>
            </div>
            <span style={S.countBadge}>
              {isLoading
                ? "…"
                : `${displayed.length} annonce${displayed.length !== 1 ? "s" : ""}`}
            </span>
          </div>
          <div style={S.headerRight}>
            <button
              className="btn-refresh-h"
              style={S.btnRefresh}
              onClick={fetchServices}
            >
              <RefreshCw size={14} /> Actualiser
            </button>
            <Link
              to="/admin/listings/create"
              className="btn-create-h"
              style={S.btnCreate}
            >
              <Plus size={15} /> Créer
            </Link>
          </div>
        </div>

        {/* Search banner */}
        {searchQuery && !isLoading && (
          <div style={S.searchBanner}>
            <span style={S.bannerText}>
              <Search size={14} /> Recherche : « {searchQuery} »
            </span>
            <span style={S.bannerCount}>
              {displayed.length} résultat{displayed.length !== 1 ? "s" : ""}
            </span>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div style={S.loading}>
            <div style={S.spinner} />
            Chargement des annonces…
          </div>
        )}

        {/* Table */}
        {!isLoading && displayed.length > 0 && (
          <div style={S.card}>
            <div style={S.cardHeader}>
              <div>
                <p style={S.cardTitle}>Registre des logements</p>
                <p style={S.cardSub}>
                  {displayed.length} enregistrement
                  {displayed.length > 1 ? "s" : ""} trouvé
                  {displayed.length > 1 ? "s" : ""}
                </p>
              </div>
            </div>
            <div style={S.tableWrap}>
              <table style={S.table}>
                <thead>
                  <tr>
                    {[
                      { key: "id", label: "ID" },
                      { key: "title", label: "Propriété" },
                    ].map(({ key, label }) => (
                      <th
                        key={key}
                        className="lt-th"
                        style={S.th}
                        onClick={() => toggleSort(key)}
                      >
                        {label} <SortIcon col={key} sort={sort} />
                      </th>
                    ))}
                    <th style={S.th}>Lieu</th>
                    <th style={S.th}>Type</th>
                    <th
                      className="lt-th"
                      style={S.th}
                      onClick={() => toggleSort("day")}
                    >
                      TND / jour <SortIcon col="day" sort={sort} />
                    </th>
                    <th
                      className="lt-th"
                      style={S.th}
                      onClick={() => toggleSort("month")}
                    >
                      TND / mois <SortIcon col="month" sort={sort} />
                    </th>
                    <th style={S.th}>Mode</th>
                    <th style={S.th}>Disponibilité</th>
                    <th style={S.th}>Client</th>
                    <th style={S.th}>Début</th>
                    <th style={S.th}>Fin</th>
                    <th style={{ ...S.th, textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayed.map((service, idx) => {
                    const resa = reservations.find(
                      (r) => (r.service_id ?? r.service?.id) === service.id,
                    );
                    return (
                      <tr
                        key={service.id}
                        className="lt-tr"
                        style={{ animationDelay: `${idx * 0.035}s` }}
                        onMouseEnter={() => setHoveredRow(service.id)}
                        onMouseLeave={() => setHoveredRow(null)}
                      >
                        {/* ID */}
                        <td style={S.td}>
                          <span style={S.idBadge}>#{service.id}</span>
                        </td>

                        {/* Propriété */}
                        <td style={S.td}>
                          <div style={S.propCell}>
                            {(() => {
                              const url = coverImageUrl(service, "thumb");
                              return url
                                ? (
                                  <img
                                    src={url}
                                    alt={service.title || "Image du service"}
                                    style={S.thumb}
                                    loading="lazy"
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.style.visibility = "hidden";
                                    }}
                                  />
                                )
                                : (
                                  <div style={S.thumbPlaceholder}>
                                    <Home size={17} />
                                  </div>
                                );
                            })()}
                            <span style={S.propTitle}>
                              {service.title || "—"}
                            </span>
                          </div>
                        </td>

                        {/* Lieu */}
                        <td style={S.td}>
                          <span style={S.location}>
                            <MapPin size={12} />
                            {service.localisation || "—"}
                          </span>
                        </td>

                        {/* Type */}
                        <td style={S.td}>
                          <TypeBadge t={service.type} />
                        </td>

                        {/* TND/jour — colonne séparée */}
                        <td style={S.td}>
                          {(service.rental_type === "daily" ||
                            service.rental_type === "both") &&
                          service.price_per_day ? (
                            <span style={S.tarifDay}>
                              <Sun size={11} />
                              {fmt(service.price_per_day)} TND
                            </span>
                          ) : (
                            <span style={S.dash}>—</span>
                          )}
                        </td>

                        {/* TND/mois — colonne séparée */}
                        <td style={S.td}>
                          {(service.rental_type === "monthly" ||
                            service.rental_type === "both") &&
                          service.price_per_month ? (
                            <span style={S.tarifMonth}>
                              <Clock size={11} />
                              {fmt(service.price_per_month)} TND
                            </span>
                          ) : (
                            <span style={S.dash}>—</span>
                          )}
                        </td>

                        {/* Mode location */}
                        <td style={S.td}>
                          <RentalBadge type={service.rental_type} />
                        </td>

                        {/* Disponibilité */}
                        <td style={S.td}>
                          <AvailBadge v={service.availability} />
                        </td>

                        {/* Client */}
                        <td style={S.td}>
                          {resa ? (
                            <span style={S.clientCell}>
                              <User size={12} />
                              {resa.user?.name ||
                                resa.client?.name ||
                                resa.nom ||
                                "—"}
                            </span>
                          ) : (
                            <span style={S.dash}>—</span>
                          )}
                        </td>

                        {/* Début */}
                        <td style={S.td}>
                          {resa?.start_date ? (
                            <span style={S.dateCell}>
                              <Calendar size={11} />
                              {new Date(resa.start_date).toLocaleDateString(
                                "fr-TN",
                              )}
                            </span>
                          ) : (
                            <span style={S.dash}>—</span>
                          )}
                        </td>

                        {/* Fin */}
                        <td style={S.td}>
                          {resa?.end_date ? (
                            <span style={S.dateCell}>
                              <Calendar size={11} />
                              {new Date(resa.end_date).toLocaleDateString(
                                "fr-TN",
                              )}
                            </span>
                          ) : (
                            <span style={S.dash}>—</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td style={{ ...S.td, textAlign: "right" }}>
                          <div
                            style={{ ...S.actions, justifyContent: "flex-end" }}
                          >
                            <Link
                              to={`/admin/listings/edit/${service.id}`}
                              className="btn-edit-h"
                              style={S.btnEdit}
                            >
                              <Edit2 size={12} /> Modifier
                            </Link>
                            <button
                              className="btn-del-h"
                              style={S.btnDel}
                              onClick={() => deleteService(service.id)}
                            >
                              <Trash2 size={12} /> Supprimer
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

        {/* Empty — no listings */}
        {!isLoading && services.length === 0 && !searchQuery && (
          <div style={S.empty}>
            <div style={S.emptyIcon}>
              <Home size={30} />
            </div>
            <h3
              style={{ fontWeight: 800, color: "#0d1b6e", margin: "0 0 .5rem" }}
            >
              Aucune annonce pour le moment
            </h3>
            <p
              style={{
                color: "#7b8ab8",
                fontSize: ".875rem",
                margin: "0 0 1.25rem",
              }}
            >
              Commencez par créer votre première annonce.
            </p>
            <Link
              to="/admin/listings/create"
              className="btn-create-h"
              style={S.btnCreate}
            >
              <Plus size={15} /> Créer une annonce
            </Link>
          </div>
        )}

        {/* Empty — no search results */}
        {!isLoading &&
          displayed.length === 0 &&
          searchQuery &&
          services.length > 0 && (
            <div style={S.empty}>
              <div style={S.emptyIcon}>
                <Search size={30} />
              </div>
              <h3
                style={{
                  fontWeight: 800,
                  color: "#0d1b6e",
                  margin: "0 0 .5rem",
                }}
              >
                Aucun résultat pour « {searchQuery} »
              </h3>
              <p style={{ color: "#7b8ab8", fontSize: ".875rem", margin: 0 }}>
                Essayez avec un titre, un lieu, un type ou un prix.
              </p>
            </div>
          )}
      </div>
    </>
  );
};

export default ListingsTable;