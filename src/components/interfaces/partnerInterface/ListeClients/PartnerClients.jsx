import React, { useEffect, useState, useCallback, useMemo } from "react";
import { httpGet } from "../../../common/http";
import { useLanguage } from "../../../common/Language/LanguageContext";
import { getInitials, resolveAvatarUrl } from "../../../common/Avatar/profileUtils";
import { toast } from "@toast";
import {
  Users,
  Search,
  RefreshCw,
  Mail,
  Calendar,
  DollarSign,
  Building,
} from "lucide-react";

const S = {
  wrap: {
    padding: "2rem",
    background: "#f8fafc",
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
    boxShadow: "0 2px 20px rgba(0,0,0,.05)",
    border: "1px solid #e2e8f0",
    gap: "1rem",
    flexWrap: "wrap",
  },
  headerLeft: { display: "flex", alignItems: "center", gap: "1rem" },
  headerIcon: {
    width: 46,
    height: 46,
    background: "linear-gradient(135deg,#3b82f6 0%,#1d4ed8 100%)",
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    boxShadow: "0 6px 18px rgba(59,130,246,.30)",
    flexShrink: 0,
  },
  headerTitle: {
    margin: 0,
    fontSize: "1.4rem",
    fontWeight: 800,
    color: "#0f172a",
    letterSpacing: "-.5px",
  },
  headerSub: {
    margin: 0,
    fontSize: ".72rem",
    color: "#64748b",
    fontWeight: 500,
  },
  countBadge: {
    background: "linear-gradient(135deg,#3b82f6,#1d4ed8)",
    color: "#fff",
    padding: ".3rem 1rem",
    borderRadius: 99,
    fontSize: ".72rem",
    fontWeight: 800,
    whiteSpace: "nowrap",
  },
  btnRefresh: {
    display: "inline-flex",
    alignItems: "center",
    gap: ".4rem",
    padding: ".6rem 1rem",
    border: "1.5px solid #cbd5e1",
    borderRadius: 12,
    background: "#fff",
    color: "#3b82f6",
    fontSize: ".82rem",
    fontWeight: 700,
    cursor: "pointer",
  },
  filterBar: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "1.25rem",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: ".5rem",
    background: "#fff",
    border: "1px solid #cbd5e1",
    borderRadius: 12,
    padding: ".5rem 1rem",
    flex: 1,
  },
  searchInput: {
    border: "none",
    outline: "none",
    width: "100%",
    fontSize: ".85rem",
    color: "#334155",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: "1.25rem",
  },
  clientCard: {
    background: "#fff",
    borderRadius: 16,
    padding: "1.25rem",
    border: "1px solid #e2e8f0",
    boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  avatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
    fontSize: "1.1rem",
    overflow: "hidden",
  },
  avatarImg: { width: "100%", height: "100%", objectFit: "cover" },
  loading: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "5rem 2rem",
    background: "#fff",
    borderRadius: 20,
    color: "#64748b",
  },
  empty: {
    textAlign: "center",
    padding: "4rem 2rem",
    background: "#fff",
    borderRadius: 20,
  },
};

export default function PartnerClients() {
  const { t: _t } = useLanguage();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      const res = await httpGet("partner/clients");
      if (res.ok) {
        const d = await res.json();
        setClients(d.data || []);
      }
    } catch {
      toast.error("Erreur lors du chargement des clients");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchClients();
  }, [fetchClients]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q)
    );
  }, [clients, search]);

  return (
    <div style={S.wrap}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerLeft}>
          <div style={S.headerIcon}>
            <Users size={20} />
          </div>
          <div>
            <h2 style={S.headerTitle}>Mes Clients</h2>
            <p style={S.headerSub}>
              Clients ayant effectué au moins une réservation sur vos logements
            </p>
          </div>
          <span style={S.countBadge}>{filtered.length} clients</span>
        </div>
        <button style={S.btnRefresh} onClick={fetchClients}>
          <RefreshCw size={14} /> Actualiser
        </button>
      </div>

      {/* Filter Bar */}
      <div style={S.filterBar}>
        <div style={S.searchBox}>
          <Search size={15} color="#94a3b8" />
          <input
            type="text"
            placeholder="Rechercher un client par nom ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={S.searchInput}
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={S.loading}>Chargement de vos clients...</div>
      ) : filtered.length === 0 ? (
        <div style={S.empty}>
          <Users size={36} color="#94a3b8" style={{ marginBottom: "1rem" }} />
          <h3 style={{ margin: 0, color: "#334155" }}>Aucun client trouvé</h3>
          <p style={{ color: "#64748b", marginTop: ".5rem" }}>
            Les clients qui réservent vos logements s'afficheront ici.
          </p>
        </div>
      ) : (
        <div style={S.grid}>
          {filtered.map((c) => {
            const avatarUrl = resolveAvatarUrl(c);
            const initials = getInitials(c.name || "C");
            return (
              <div key={c.id} style={S.clientCard}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={S.avatarWrap}>
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={c.name} style={S.avatarImg} />
                    ) : (
                      initials
                    )}
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: "1rem", color: "#0f172a" }}>
                      {c.name}
                    </h4>
                    <p
                      style={{
                        margin: "2px 0 0",
                        fontSize: ".8rem",
                        color: "#64748b",
                        display: "flex",
                        alignItems: "center",
                        gap: ".3rem",
                      }}
                    >
                      <Mail size={12} /> {c.email}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    background: "#f8fafc",
                    padding: ".75rem",
                    borderRadius: 10,
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: ".8rem",
                  }}
                >
                  <div>
                    <span style={{ color: "#64748b" }}>Réservations :</span>{" "}
                    <strong>{c.reservations_count}</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b" }}>Total dépensé :</span>{" "}
                    <strong style={{ color: "#10b981" }}>
                      {parseFloat(c.total_spent || 0).toLocaleString("fr-TN")} TND
                    </strong>
                  </div>
                </div>

                {c.reservations && c.reservations.length > 0 && (
                  <div style={{ fontSize: ".78rem" }}>
                    <span style={{ color: "#64748b", fontWeight: 600 }}>
                      Dernier logement réservé :
                    </span>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: ".3rem",
                        marginTop: "2px",
                        color: "#334155",
                        fontWeight: 600,
                      }}
                    >
                      <Building size={12} color="#3b82f6" />
                      {c.reservations[0].service_title || "Logement"}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
