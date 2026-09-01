import React, { useEffect, useState, useCallback, useMemo } from "react";
import { httpGet } from "../../../common/http";
import { useLanguage } from "../../../common/Language/LanguageContext";
import { toast } from "@toast";
import {
  Calendar,
  Search,
  RefreshCw,
  User,
  Home,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign,
  Filter,
} from "lucide-react";

const S = {
  wrap: {
    padding: "2rem",
    background: "#f0f4ff",
    minHeight: "100vh",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
  },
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
  filterBar: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "1.25rem",
    flexWrap: "wrap",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: ".5rem",
    background: "#fff",
    border: "1px solid #d8e0ff",
    borderRadius: 12,
    padding: ".5rem 1rem",
    flex: 1,
    minWidth: 240,
  },
  searchInput: {
    border: "none",
    outline: "none",
    width: "100%",
    fontSize: ".85rem",
    color: "#334155",
  },
  filterSelect: {
    padding: ".55rem 1rem",
    borderRadius: 12,
    border: "1px solid #d8e0ff",
    background: "#fff",
    fontSize: ".82rem",
    fontWeight: 600,
    color: "#334155",
    outline: "none",
    cursor: "pointer",
  },
  card: {
    background: "#fff",
    borderRadius: 20,
    overflow: "hidden",
    boxShadow: "0 2px 20px rgba(30,60,180,.07)",
    border: "1px solid #e8eeff",
  },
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
  },
  td: {
    padding: ".875rem 1rem",
    fontSize: ".84rem",
    color: "#334155",
    verticalAlign: "middle",
    borderBottom: "1px solid #f8faff",
  },
  badgePending: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".3rem",
    padding: ".25rem .7rem",
    borderRadius: 99,
    background: "#fef3c7",
    color: "#92400e",
    fontSize: ".73rem",
    fontWeight: 700,
    border: "1px solid #fde68a",
  },
  badgeConfirmed: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".3rem",
    padding: ".25rem .7rem",
    borderRadius: 99,
    background: "#d1fae5",
    color: "#065f46",
    fontSize: ".73rem",
    fontWeight: 700,
    border: "1px solid #a7f3d0",
  },
  badgeCompleted: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".3rem",
    padding: ".25rem .7rem",
    borderRadius: 99,
    background: "#eff6ff",
    color: "#1d4ed8",
    fontSize: ".73rem",
    fontWeight: 700,
    border: "1px solid #bfdbfe",
  },
  badgeCancelled: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".3rem",
    padding: ".25rem .7rem",
    borderRadius: 99,
    background: "#fef2f2",
    color: "#991b1b",
    fontSize: ".73rem",
    fontWeight: 700,
    border: "1px solid #fecaca",
  },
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
  },
  empty: {
    textAlign: "center",
    padding: "4rem 2rem",
    background: "#fff",
    borderRadius: 20,
  },
};

const StatusBadge = ({ status }) => {
  const s = typeof status === "string" ? status : status?.value || status;
  if (s === "pending")
    return (
      <span style={S.badgePending}>
        <Clock size={11} /> En attente
      </span>
    );
  if (s === "confirmed")
    return (
      <span style={S.badgeConfirmed}>
        <CheckCircle size={11} /> Confirmée
      </span>
    );
  if (s === "completed")
    return (
      <span style={S.badgeCompleted}>
        <CheckCircle size={11} /> Terminée
      </span>
    );
  if (s === "cancelled" || s === "rejected")
    return (
      <span style={S.badgeCancelled}>
        <XCircle size={11} /> Annulée
      </span>
    );
  return <span>{s || "—"}</span>;
};

export default function AdminReservations() {
  const { t: _t } = useLanguage();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchReservations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await httpGet("admin/reservations");
      if (res.ok) {
        const d = await res.json();
        setReservations(Array.isArray(d) ? d : d.data ?? []);
      }
    } catch {
      toast.error("Erreur lors du chargement des réservations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchReservations();
  }, [fetchReservations]);

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      const matchesStatus =
        statusFilter === "all" ||
        (typeof r.status === "string" ? r.status : r.status?.value) ===
          statusFilter;
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        r.user?.name?.toLowerCase().includes(q) ||
        r.user?.email?.toLowerCase().includes(q) ||
        r.service?.title?.toLowerCase().includes(q) ||
        r.id?.toString().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [reservations, statusFilter, search]);

  return (
    <div style={S.wrap}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerLeft}>
          <div style={S.headerIcon}>
            <Calendar size={20} />
          </div>
          <div>
            <h2 style={S.headerTitle}>Réservations</h2>
            <p style={S.headerSub}>Toutes les réservations de la plateforme</p>
          </div>
          <span style={S.countBadge}>{filtered.length} réservations</span>
        </div>
        <button style={S.btnRefresh} onClick={fetchReservations}>
          <RefreshCw size={14} /> Actualiser
        </button>
      </div>

      {/* Filter Bar */}
      <div style={S.filterBar}>
        <div style={S.searchBox}>
          <Search size={15} color="#94a3b8" />
          <input
            type="text"
            placeholder="Rechercher par client, logement, ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={S.searchInput}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={S.filterSelect}
        >
          <option value="all">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="confirmed">Confirmées</option>
          <option value="completed">Terminées</option>
          <option value="cancelled">Annulées</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div style={S.loading}>Chargement des réservations...</div>
      ) : filtered.length === 0 ? (
        <div style={S.empty}>
          <Calendar size={36} color="#94a3b8" style={{ marginBottom: "1rem" }} />
          <h3 style={{ margin: 0, color: "#334155" }}>Aucune réservation trouvée</h3>
        </div>
      ) : (
        <div style={S.card}>
          <div style={S.tableWrap}>
            <table style={S.table}>
              <thead>
                <tr>
                  <th style={S.th}>ID</th>
                  <th style={S.th}>Logement</th>
                  <th style={S.th}>Client</th>
                  <th style={S.th}>Dates</th>
                  <th style={S.th}>Montant Total</th>
                  <th style={S.th}>Frais Plateforme (10%)</th>
                  <th style={S.th}>Statut</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const total = parseFloat(r.total_price || 0);
                  const fee = total * 0.10;
                  return (
                    <tr key={r.id}>
                      <td style={S.td}>
                        <strong>#{r.id}</strong>
                      </td>
                      <td style={S.td}>{r.service?.title || "—"}</td>
                      <td style={S.td}>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          <span style={{ fontWeight: 600 }}>{r.user?.name || "Client"}</span>
                          <span style={{ fontSize: ".75rem", color: "#64748b" }}>
                            {r.user?.email || ""}
                          </span>
                        </div>
                      </td>
                      <td style={S.td}>
                        <div style={{ fontSize: ".8rem" }}>
                          {r.start_date
                            ? new Date(r.start_date).toLocaleDateString("fr-TN")
                            : "—"}{" "}
                          →{" "}
                          {r.end_date
                            ? new Date(r.end_date).toLocaleDateString("fr-TN")
                            : "—"}
                        </div>
                      </td>
                      <td style={S.td}>
                        <strong style={{ color: "#0f172a" }}>
                          {total.toLocaleString("fr-TN")} TND
                        </strong>
                      </td>
                      <td style={S.td}>
                        <strong style={{ color: "#10b981" }}>
                          {fee.toLocaleString("fr-TN")} TND
                        </strong>
                      </td>
                      <td style={S.td}>
                        <StatusBadge status={r.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
