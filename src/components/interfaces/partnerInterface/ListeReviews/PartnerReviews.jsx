import React, { useEffect, useState, useCallback, useMemo } from "react";
import { httpGet } from "../../../common/http";
import { useLanguage } from "../../../common/Language/LanguageContext";
import { toast } from "@toast";
import {
  Star,
  Search,
  RefreshCw,
  MessageSquare,
  Building,
  User,
  Calendar,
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
    background: "linear-gradient(135deg,#f59e0b 0%,#d97706 100%)",
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    boxShadow: "0 6px 18px rgba(245,158,11,.30)",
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
    background: "linear-gradient(135deg,#f59e0b,#d97706)",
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
    color: "#f59e0b",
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
    gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
    gap: "1.25rem",
  },
  reviewCard: {
    background: "#fff",
    borderRadius: 16,
    padding: "1.25rem",
    border: "1px solid #e2e8f0",
    boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
    display: "flex",
    flexDirection: "column",
    gap: ".75rem",
  },
  stars: {
    display: "flex",
    alignItems: "center",
    gap: "2px",
  },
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

const RatingStars = ({ rating }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <Star
        key={i}
        size={14}
        fill={i <= rating ? "#f59e0b" : "none"}
        color={i <= rating ? "#f59e0b" : "#cbd5e1"}
      />
    );
  }
  return <div style={S.stars}>{stars}</div>;
};

export default function PartnerReviews() {
  const { t: _t } = useLanguage();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await httpGet("partner/reviews");
      if (res.ok) {
        const d = await res.json();
        const list = Array.isArray(d) ? d : d.data ?? [];
        setReviews(list);
      }
    } catch {
      toast.error("Erreur lors du chargement des avis");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchReviews();
  }, [fetchReviews]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return reviews;
    return reviews.filter(
      (r) =>
        r.comment?.toLowerCase().includes(q) ||
        r.user?.name?.toLowerCase().includes(q) ||
        r.service?.title?.toLowerCase().includes(q)
    );
  }, [reviews, search]);

  return (
    <div style={S.wrap}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerLeft}>
          <div style={S.headerIcon}>
            <Star size={20} />
          </div>
          <div>
            <h2 style={S.headerTitle}>Avis & Témoignages</h2>
            <p style={S.headerSub}>Avis reçus sur vos logements</p>
          </div>
          <span style={S.countBadge}>{filtered.length} avis</span>
        </div>
        <button style={S.btnRefresh} onClick={fetchReviews}>
          <RefreshCw size={14} /> Actualiser
        </button>
      </div>

      {/* Filter Bar */}
      <div style={S.filterBar}>
        <div style={S.searchBox}>
          <Search size={15} color="#94a3b8" />
          <input
            type="text"
            placeholder="Rechercher dans les avis par client, commentaire, logement..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={S.searchInput}
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={S.loading}>Chargement des avis...</div>
      ) : filtered.length === 0 ? (
        <div style={S.empty}>
          <Star size={36} color="#94a3b8" style={{ marginBottom: "1rem" }} />
          <h3 style={{ margin: 0, color: "#334155" }}>Aucun avis trouvé</h3>
          <p style={{ color: "#64748b", marginTop: ".5rem" }}>
            Les avis déposés par vos clients apparaîtront ici.
          </p>
        </div>
      ) : (
        <div style={S.grid}>
          {filtered.map((rev) => (
            <div key={rev.id} style={S.reviewCard}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <RatingStars rating={rev.rating || rev.note || 5} />
                <span
                  style={{
                    fontSize: ".75rem",
                    color: "#94a3b8",
                    display: "flex",
                    alignItems: "center",
                    gap: ".2rem",
                  }}
                >
                  <Calendar size={12} />
                  {rev.created_at
                    ? new Date(rev.created_at).toLocaleDateString("fr-TN")
                    : ""}
                </span>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: ".88rem",
                  color: "#334155",
                  fontStyle: "italic",
                  lineHeight: 1.4,
                }}
              >
                "{rev.comment || rev.content || "Aucun commentaire textuel."}"
              </p>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: ".5rem",
                  borderTop: "1px solid #f1f5f9",
                  fontSize: ".8rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: ".3rem",
                    fontWeight: 600,
                    color: "#0f172a",
                  }}
                >
                  <User size={13} color="#3b82f6" />
                  {rev.user?.name || "Client"}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: ".3rem",
                    color: "#64748b",
                  }}
                >
                  <Building size={13} color="#f59e0b" />
                  {rev.service?.title || "Logement"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
