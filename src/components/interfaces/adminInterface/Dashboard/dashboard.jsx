import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Home,
  Calendar,
  TrendingUp,
  Users,
  DollarSign,
  AlertCircle,
  UserCheck,
  Handshake,
  Clock,
  CheckCircle,
  XCircle,
  MessageSquare,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  MapPin,
  Building2,
  Mail,
  Star,
  Activity,
  BarChart2,
  ShieldCheck,
  Percent,
} from "lucide-react";
import { httpGet } from "../../../common/http";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../../common/Language/LanguageContext";
import { Card, CardHeader, CardBody, CardFooter } from "./MaterialDash/index";
import "./MaterialDash/tuniloc-bridge.css";

const C = {
  petrol: "#0A3D62",
  petrolLt: "#e8f4fd",
  blue: "#3b82f6",
  blueLt: "#eff6ff",
  green: "#10b981",
  greenLt: "#f0fdf4",
  amber: "#f59e0b",
  amberLt: "#fffbeb",
  red: "#ef4444",
  redLt: "#fef2f2",
  purple: "#8b5cf6",
  purpleLt: "#faf5ff",
  cyan: "#06b6d4",
  cyanLt: "#ecfeff",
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

const toArr = (val) => (Array.isArray(val) ? val : []);

function groupByMonth(items, dateKey = "created_at", monthLabels) {
  const months = {};
  const labels = monthLabels || [
    "Jan",
    "Fev",
    "Mar",
    "Avr",
    "Mai",
    "Jun",
    "Jul",
    "Aou",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  items.forEach((item) => {
    const d = new Date(item[dateKey]);
    if (isNaN(d)) return;
    const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
    if (!months[key])
      months[key] = { key, label: labels[d.getMonth()], count: 0, revenue: 0 };
    months[key].count += 1;
    months[key].revenue += parseFloat(item.price || item.f_price || 0);
  });
  return Object.values(months)
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-12);
}

const ChartTooltip = ({ active, payload, label, suffix = "" }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: C.white,
        border: `1px solid ${C.slate200}`,
        borderRadius: 10,
        padding: "10px 14px",
        boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
      }}
    >
      <p
        style={{ margin: 0, fontWeight: 600, color: C.slate700, fontSize: 13 }}
      >
        {label}
      </p>
      {payload.map((p, i) => (
        <p
          key={i}
          style={{
            margin: "4px 0 0",
            color: p.color,
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          {p.name}:{" "}
          {typeof p.value === "number"
            ? p.value.toLocaleString("fr-TN")
            : p.value}
          {suffix}
        </p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const locale =
    language === "ar" ? "ar-TN" : language === "en" ? "en-US" : "fr-FR";
  const monthLabels = useMemo(
    () =>
      language === "ar"
        ? [
            "ينا",
            "فيف",
            "مار",
            "أبر",
            "ماي",
            "جوان",
            "جويل",
            "اوت",
            "سبت",
            "اكت",
            "نوف",
            "ديس",
          ]
        : language === "en"
          ? [
              "Jan",
              "Feb",
              "Mar",
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep",
              "Oct",
              "Nov",
              "Dec",
            ]
          : [
              "Jan",
              "Fev",
              "Mar",
              "Avr",
              "Mai",
              "Jun",
              "Jul",
              "Aou",
              "Sep",
              "Oct",
              "Nov",
              "Dec",
            ],
    [language],
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [properties, setProperties] = useState([]);
  const [clients, setClients] = useState([]);
  const [partners, setPartners] = useState([]);
  const [partnerRequests, setPartnerRequests] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [reservations, setReservations] = useState([]);

  /* ── fetchAll en useCallback (référence stable, réutilisable pour le bouton "Réessayer") ── */
  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [sRes, cRes, pRes, rRes, mRes, resRes] = await Promise.all([
        httpGet("services"),
        httpGet("getClients"),
        httpGet("getPartners"),
        httpGet("admin/partner-requests"),
        httpGet("admin/contact-messages"),
        httpGet("admin/reservations"),
      ]);
      if (sRes.ok) {
        const d = await sRes.json();
        setProperties(toArr(d.data ?? d));
      }
      if (cRes.ok) {
        const d = await cRes.json();
        setClients(toArr(d.data ?? d));
      }
      if (pRes.ok) {
        const d = await pRes.json();
        setPartners(toArr(d.data ?? d));
      }
      if (rRes.ok) {
        const d = await rRes.json();
        setPartnerRequests(toArr(d.data ?? d));
      }
      if (mRes.ok) {
        const d = await mRes.json();
        setContactMessages(toArr(d.data ?? d));
      }
      if (resRes.ok) {
        const d = await resRes.json();
        setReservations(toArr(d.data ?? d));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // FIX react-hooks/set-state-in-effect: fonction locale dans l'effet
    async function loadOnMount() {
      await fetchAll();
    }
    loadOnMount();
  }, [fetchAll]);

  const stats = useMemo(() => {
    const now = new Date();
    const sevenDays = new Date(now - 7 * 864e5);
    const thirtyDays = new Date(now - 30 * 864e5);
    const total = properties.length;
    const available = properties.filter(
      (s) => s.status === "available" || !s.status,
    ).length;
    const reserved = total - available;
    const confirmedOrCompletedRes = reservations.filter(
      (r) =>
        r.status === "confirmed" ||
        r.status === "completed" ||
        r.status?.value === "confirmed" ||
        r.status?.value === "completed",
    );
    const revenue = confirmedOrCompletedRes.reduce(
      (s, r) => s + (parseFloat(r.total_price || r.price || 0) * 0.10),
      0,
    );
    const totalClients = clients.length;
    const newClients = clients.filter(
      (c) => new Date(c.created_at) >= sevenDays,
    ).length;
    const newClients30 = clients.filter(
      (c) => new Date(c.created_at) >= thirtyDays,
    ).length;
    const totalPartners = partners.length;
    const newPartners = partners.filter(
      (p) => new Date(p.created_at) >= sevenDays,
    ).length;
    const pending = partnerRequests.filter(
      (r) => r.status === "pending",
    ).length;
    const approved = partnerRequests.filter(
      (r) => r.status === "approved",
    ).length;
    const rejected = partnerRequests.filter(
      (r) => r.status === "rejected",
    ).length;
    const unread = contactMessages.filter(
      (m) => m.status === "new" || !m.status,
    ).length;
    const totalRes = reservations.length;
    const pendingRes = reservations.filter(
      (r) => r.status === "pending",
    ).length;
    const confirmedRes = reservations.filter(
      (r) => r.status === "confirmed",
    ).length;
    const completedRes = reservations.filter(
      (r) => r.status === "completed",
    ).length;
    const cancelledRes = reservations.filter(
      (r) => r.status === "cancelled" || r.status === "rejected",
    ).length;
    const occupancyRate = total > 0 ? Math.round((reserved / total) * 100) : 0;
    const conversionRate =
      totalClients > 0 ? Math.round((totalRes / totalClients) * 100) : 0;
    return {
      total,
      available,
      reserved,
      revenue,
      totalClients,
      newClients,
      newClients30,
      totalPartners,
      newPartners,
      pending,
      approved,
      rejected,
      totalMessages: contactMessages.length,
      unread,
      totalRes,
      pendingRes,
      confirmedRes,
      completedRes,
      cancelledRes,
      occupancyRate,
      conversionRate,
    };
  }, [
    properties,
    clients,
    partners,
    partnerRequests,
    contactMessages,
    reservations,
  ]);

  const reservationsByMonth = useMemo(
    () => groupByMonth(reservations, "created_at", monthLabels),
    [reservations, monthLabels],
  );
  const revenueByMonth = useMemo(() => {
    const validRes = reservations
      .filter(
        (r) =>
          r.status === "confirmed" ||
          r.status === "completed" ||
          r.status?.value === "confirmed" ||
          r.status?.value === "completed",
      )
      .map((r) => ({
        ...r,
        price: (parseFloat(r.total_price || r.price || 0) * 0.10),
      }));
    return groupByMonth(validRes, "created_at", monthLabels);
  }, [reservations, monthLabels]);
  const clientsByMonth = useMemo(
    () => groupByMonth(clients, "created_at", monthLabels),
    [clients, monthLabels],
  );

  /* ── Correction: plus de réassignation cAcc/pAcc ── */
  const growthData = useMemo(() => {
    const cMap = groupByMonth(clients, "created_at", monthLabels);
    const pMap = groupByMonth(partners, "created_at", monthLabels);
    const allLabels = [
      ...new Set([...cMap.map((m) => m.key), ...pMap.map((m) => m.key)]),
    ].sort();
    return allLabels.reduce((acc, key) => {
      const cm = cMap.find((m) => m.key === key);
      const pm = pMap.find((m) => m.key === key);
      const prev = acc[acc.length - 1] || { clients: 0, partners: 0 };
      return [
        ...acc,
        {
          label: cm?.label || pm?.label || key,
          clients: prev.clients + (cm?.count || 0),
          partners: prev.partners + (pm?.count || 0),
        },
      ];
    }, []);
  }, [clients, partners, monthLabels]);

  const typeData = useMemo(() => {
    const map = {};
    properties.forEach((p) => {
      const n = p.type || t("Autre", "Other", "اخرى");
      map[n] = (map[n] || 0) + 1;
    });
    const colors = [C.petrol, C.green, C.amber, C.purple, C.cyan, C.red];
    return Object.entries(map).map(([name, value], i) => ({
      name,
      value,
      color: colors[i % colors.length],
    }));
  }, [properties, t]);

  const requestPieData = useMemo(
    () =>
      [
        {
          name: t("En attente", "Pending", "قيد الانتظار"),
          value: stats.pending,
          color: C.amber,
        },
        {
          name: t("Approuvees", "Approved", "مقبولة"),
          value: stats.approved,
          color: C.green,
        },
        {
          name: t("Refusees", "Rejected", "مرفوضة"),
          value: stats.rejected,
          color: C.red,
        },
      ].filter((d) => d.value > 0),
    [stats, t],
  );

  const reservationStatusData = useMemo(
    () =>
      [
        {
          name: t("En attente", "Pending", "قيد الانتظار"),
          value: stats.pendingRes,
          color: C.amber,
        },
        {
          name: t("Confirmees", "Confirmed", "مؤكدة"),
          value: stats.confirmedRes,
          color: C.green,
        },
        {
          name: t("Terminees", "Completed", "منتهية"),
          value: stats.completedRes,
          color: C.petrol,
        },
        {
          name: t("Annulees", "Cancelled", "ملغية"),
          value: stats.cancelledRes,
          color: C.red,
        },
      ].filter((d) => d.value > 0),
    [stats, t],
  );

  const radialData = useMemo(
    () => [
      {
        name: t("Taux d'occupation", "Occupancy", "الاشغال"),
        value: stats.occupancyRate,
        fill: C.petrol,
      },
      {
        name: t("Conversion", "Conversion", "التحويل"),
        value: stats.conversionRate,
        fill: C.green,
      },
      {
        name: t("Partenaires actifs", "Active partners", "شركاء نشطون"),
        value:
          stats.totalPartners > 0
            ? Math.min(
                100,
                Math.round(
                  (stats.approved / Math.max(1, stats.totalPartners)) * 100,
                ),
              )
            : 0,
        fill: C.amber,
      },
    ],
    [stats, t],
  );

  if (loading)
    return (
      <div style={S.loadingWrap}>
        <div style={S.spinner} />
        <p style={{ color: C.slate500, fontSize: 15 }}>
          {t("Chargement...", "Loading...", "جار التحميل...")}
        </p>
      </div>
    );

  if (error)
    return (
      <div style={S.loadingWrap}>
        <AlertCircle size={48} color={C.red} />
        <h2 style={{ color: C.slate800, margin: "12px 0 4px" }}>
          {t("Erreur", "Error", "خطأ")}
        </h2>
        <p style={{ color: C.slate500 }}>{error}</p>
        <button onClick={fetchAll} style={S.btnPrimary}>
          {t("Reessayer", "Retry", "اعادة")}
        </button>
      </div>
    );

  return (
    <div style={S.page}>
      <style>{`
        @keyframes spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
        @keyframes tlFadeInUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .dash-card { animation: tlFadeInUp .4s ease-out both; }
        .mini-tbl tr:hover td { background: ${C.slate50} !important; }
        .stat-progress-bar { transition: width 1s ease-out; }
        @media (max-width: 1200px) { .kpi-grid { grid-template-columns: repeat(2,1fr) !important; } }
        @media (max-width: 1024px) { .charts-grid-2 { grid-template-columns: 1fr !important; } .tables-grid { grid-template-columns: 1fr !important; } }
        @media (max-width: 640px) { .kpi-grid { grid-template-columns: 1fr !important; } .alert-row { flex-direction: column !important; } }
      `}</style>

      <div style={S.headerBanner} className="dash-card">
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: 22,
              fontWeight: 800,
              color: C.petrol,
              letterSpacing: "-0.5px",
            }}
          >
            {t("Dashboard TuniLoc", "TuniLoc Dashboard", "لوحة تونيلوك")}
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: C.slate500 }}>
            {new Date().toLocaleDateString(locale, {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div style={S.headerMiniStat}>
            <Activity size={14} color={C.green} />
            <span style={{ fontSize: 12, fontWeight: 600, color: C.green }}>
              {t("Système actif", "System active", "النظام نشط")}
            </span>
          </div>
          <button onClick={fetchAll} style={S.btnRefresh}>
            <RefreshCw size={14} />
            {t("Actualiser", "Refresh", "تحديث")}
          </button>
        </div>
      </div>

      <div style={S.kpiGrid} className="kpi-grid">
        <KpiCard
          icon={<Building2 size={22} color="#fff" />}
          label={t("Logements", "Listings", "العقارات")}
          value={stats.total}
          sub={`${stats.available} ${t("dispo", "avail.", "متاح")}`}
          colorClass="primary"
          delay={0}
          badge={`${stats.occupancyRate}% ${t("occupé", "occupied", "مشغول")}`}
          badgeColor={C.petrol}
        />
        <KpiCard
          icon={<Users size={22} color="#fff" />}
          label={t("Clients", "Clients", "العملاء")}
          value={stats.totalClients}
          sub={`+${stats.newClients} ${t("cette sem.", "this wk.", "هذا الاسبوع")}`}
          colorClass="success"
          trend={stats.newClients}
          delay={1}
        />
        <KpiCard
          icon={<Handshake size={22} color="#fff" />}
          label={t("Partenaires", "Partners", "الشركاء")}
          value={stats.totalPartners}
          sub={`+${stats.newPartners} ${t("cette sem.", "this wk.", "هذا الاسبوع")}`}
          colorClass="warning"
          trend={stats.newPartners}
          delay={2}
        />
        <KpiCard
          icon={<DollarSign size={22} color="#fff" />}
          label={t("Frais Plateforme (10%)", "Platform Fees (10%)", "عمولة المنصة (10%)")}
          value={`${Math.round(stats.revenue).toLocaleString(locale)} TND`}
          sub={t("Commission sur réservations", "Commission on bookings", "عمولة الحجوزات")}
          colorClass="danger"
          delay={3}
        />
        <KpiCard
          icon={<Calendar size={22} color="#fff" />}
          label={t("Réservations", "Bookings", "الحجوزات")}
          value={stats.totalRes}
          sub={`${stats.pendingRes} ${t("en attente", "pending", "قيد")}`}
          colorClass="info"
          delay={4}
        />
        <KpiCard
          icon={<MessageSquare size={22} color="#fff" />}
          label={t("Messages", "Messages", "الرسائل")}
          value={stats.totalMessages}
          sub={`${stats.unread} ${t("non lus", "unread", "غير مقروء")}`}
          colorClass="purple"
          delay={5}
        />
        <KpiCard
          icon={<Clock size={22} color="#fff" />}
          label={t("Demandes", "Requests", "الطلبات")}
          value={stats.pending}
          sub={`${stats.approved} ${t("approuvees", "approved", "مقبول")}`}
          colorClass="warning"
          delay={6}
          onClick={() => navigate("/admin/partners-requests")}
        />
        <KpiCard
          icon={<Percent size={22} color="#fff" />}
          label={t("Taux occup.", "Occupancy", "الاشغال")}
          value={`${stats.occupancyRate}%`}
          sub={t("Des logements", "Of listings", "من العقارات")}
          colorClass="primary"
          delay={7}
        />
      </div>

      <div style={S.alertRow} className="alert-row">
        <AlertBadge
          icon={<Clock size={15} />}
          text={`${stats.pending} ${t("demandes en attente", "pending requests", "طلبات قيد الانتظار")}`}
          color={C.amber}
          bg={C.amberLt}
          onClick={() => navigate("/admin/partners-requests")}
        />
        <AlertBadge
          icon={<Mail size={15} />}
          text={`${stats.unread} ${t("messages non lus", "unread messages", "رسائل غير مقروءة")}`}
          color={C.petrol}
          bg={C.petrolLt}
          onClick={() => navigate("/admin/contact")}
        />
        <AlertBadge
          icon={<UserCheck size={15} />}
          text={`${stats.newClients} ${t("nouveaux clients (7j)", "new clients (7d)", "عملاء جدد (7 ايام)")}`}
          color={C.green}
          bg={C.greenLt}
          onClick={() => navigate("/admin/clients")}
        />
        <AlertBadge
          icon={<ShieldCheck size={15} />}
          text={`${stats.totalRes} ${t("réservations total", "total bookings", "إجمالي الحجوزات")}`}
          color={C.purple}
          bg={C.purpleLt}
          onClick={() => navigate("/admin/listings")}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 16,
          marginBottom: 20,
        }}
      >
        <ProgressCard
          label={t("Taux d'occupation", "Occupancy rate", "معدل الاشغال")}
          value={stats.occupancyRate}
          color={C.petrol}
          icon={<Building2 size={16} color={C.petrol} />}
        />
        <ProgressCard
          label={t(
            "Demandes approuvées",
            "Approved requests",
            "الطلبات المقبولة",
          )}
          value={
            stats.totalPartners > 0
              ? Math.round(
                  (stats.approved / Math.max(1, partnerRequests.length)) * 100,
                )
              : 0
          }
          color={C.green}
          icon={<CheckCircle size={16} color={C.green} />}
        />
        <ProgressCard
          label={t(
            "Réservations confirmées",
            "Confirmed bookings",
            "الحجوزات المؤكدة",
          )}
          value={
            stats.totalRes > 0
              ? Math.round((stats.confirmedRes / stats.totalRes) * 100)
              : 0
          }
          color={C.amber}
          icon={<Calendar size={16} color={C.amber} />}
        />
      </div>

      <div style={S.chartsGrid2} className="charts-grid-2">
        <ChartCard
          title={t(
            "Réservations par mois",
            "Bookings by month",
            "الحجوزات حسب الشهر",
          )}
          subtitle={t("12 derniers mois", "Last 12 months", "اخر 12 شهر")}
          footerText={t("Mis à jour", "Updated now", "محدث")}
          footerIcon={<RefreshCw size={13} />}
          delay={0}
        >
          <ResponsiveContainer width="100%" height={240}>
            {reservationsByMonth.length > 0 ? (
              <BarChart data={reservationsByMonth} barCategoryGap="28%">
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={11} />
                <YAxis
                  stroke={C.slate400}
                  fontSize={11}
                  allowDecimals={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar
                  dataKey="count"
                  name={t("Réservations", "Bookings", "الحجوزات")}
                  fill={C.petrol}
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            ) : (
              <EmptyChart />
            )}
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title={t(
            "Revenus mensuels (TND)",
            "Monthly revenue (TND)",
            "الارباح الشهرية",
          )}
          delay={1}
        >
          <ResponsiveContainer width="100%" height={240}>
            {revenueByMonth.length > 0 ? (
              <AreaChart data={revenueByMonth}>
                <defs>
                  <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.green} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={C.green} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={11} />
                <YAxis stroke={C.slate400} fontSize={11} />
                <Tooltip content={<ChartTooltip suffix=" TND" />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name={t("Revenus", "Revenue", "الارباح")}
                  stroke={C.green}
                  fill="url(#gRev)"
                  strokeWidth={2.5}
                  dot={{ fill: C.green, r: 4 }}
                />
              </AreaChart>
            ) : (
              <EmptyChart />
            )}
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div style={S.chartsGrid2} className="charts-grid-2">
        <ChartCard
          title={t(
            "Croissance Clients / Partenaires",
            "Clients / Partners growth",
            "نمو العملاء والشركاء",
          )}
          delay={2}
        >
          <ResponsiveContainer width="100%" height={240}>
            {growthData.length > 0 ? (
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="gCl" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.blue} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={C.blue} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gPa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.amber} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={C.amber} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={11} />
                <YAxis
                  stroke={C.slate400}
                  fontSize={11}
                  allowDecimals={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="clients"
                  name={t("Clients", "Clients", "العملاء")}
                  stroke={C.blue}
                  fill="url(#gCl)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="partners"
                  name={t("Partenaires", "Partners", "الشركاء")}
                  stroke={C.amber}
                  fill="url(#gPa)"
                  strokeWidth={2}
                />
              </AreaChart>
            ) : (
              <EmptyChart />
            )}
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title={t(
            "Nouveaux clients par mois",
            "New clients per month",
            "عملاء جدد شهريا",
          )}
          delay={3}
        >
          <ResponsiveContainer width="100%" height={240}>
            {clientsByMonth.length > 0 ? (
              <LineChart data={clientsByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={11} />
                <YAxis
                  stroke={C.slate400}
                  fontSize={11}
                  allowDecimals={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Line
                  type="monotone"
                  dataKey="count"
                  name={t("Clients", "Clients", "العملاء")}
                  stroke={C.purple}
                  strokeWidth={2.5}
                  dot={{ fill: C.purple, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            ) : (
              <EmptyChart />
            )}
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div style={S.chartsGrid2} className="charts-grid-2">
        <ChartCard
          title={t("Types de logements", "Listing types", "أنواع العقارات")}
          delay={4}
        >
          <ResponsiveContainer width="100%" height={240}>
            {typeData.length > 0 ? (
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {typeData.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            ) : (
              <EmptyChart />
            )}
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title={t(
            "Statut des réservations",
            "Booking status",
            "حالة الحجوزات",
          )}
          delay={5}
        >
          <ResponsiveContainer width="100%" height={240}>
            {reservationStatusData.length > 0 ? (
              <PieChart>
                <Pie
                  data={reservationStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {reservationStatusData.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            ) : (
              <EmptyChart />
            )}
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div style={S.chartsGrid2} className="charts-grid-2">
        <ChartCard
          title={t(
            "Indicateurs de performance",
            "Performance KPIs",
            "مؤشرات الأداء",
          )}
          delay={6}
        >
          <div
            style={{
              display: "flex",
              gap: 16,
              flexWrap: "wrap",
              justifyContent: "space-around",
              alignItems: "center",
              minHeight: 200,
            }}
          >
            {radialData.map((item, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ position: "relative", width: 100, height: 100 }}>
                  <svg width="100" height="100" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke={C.slate200}
                      strokeWidth="8"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke={item.fill}
                      strokeWidth="8"
                      strokeDasharray={`${(item.value / 100) * 251.3} 251.3`}
                      strokeLinecap="round"
                      transform="rotate(-90 50 50)"
                      style={{ transition: "stroke-dasharray 1s ease-out" }}
                    />
                  </svg>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: 16,
                        color: item.fill,
                      }}
                    >
                      {item.value}%
                    </span>
                  </div>
                </div>
                <p
                  style={{
                    margin: "8px 0 0",
                    fontSize: 11,
                    color: C.slate500,
                    fontWeight: 600,
                  }}
                >
                  {item.name}
                </p>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard
          title={t(
            "Demandes de partenariat",
            "Partnership requests",
            "طلبات الشراكة",
          )}
          delay={7}
        >
          <ResponsiveContainer width="100%" height={240}>
            {requestPieData.length > 0 ? (
              <PieChart>
                <Pie
                  data={requestPieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {requestPieData.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            ) : (
              <EmptyChart />
            )}
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div style={S.tablesGrid} className="tables-grid">
        <MiniTable
          title={t("Clients récents", "Recent clients", "العملاء الجدد")}
          icon={<Users size={16} color="#fff" />}
          headers={[
            t("Nom", "Name", "الاسم"),
            "Email",
            t("Inscrit", "Joined", "التسجيل"),
          ]}
          rows={clients
            .slice(-5)
            .reverse()
            .map((c) => [
              c.name || c.first_name || "—",
              c.email || "—",
              new Date(c.created_at).toLocaleDateString(locale),
            ])}
          onViewAll={() => navigate("/admin/clients")}
          total={stats.totalClients}
          colorClass="primary"
        />
        <MiniTable
          title={t("Partenaires récents", "Recent partners", "الشركاء الجدد")}
          icon={<Handshake size={16} color="#fff" />}
          headers={[
            t("Nom", "Name", "الاسم"),
            "Email",
            t("Inscrit", "Joined", "التسجيل"),
          ]}
          rows={partners
            .slice(-5)
            .reverse()
            .map((p) => [
              p.name || p.first_name || "—",
              p.email || "—",
              new Date(p.created_at).toLocaleDateString(locale),
            ])}
          onViewAll={() => navigate("/admin/partners")}
          total={stats.totalPartners}
          colorClass="warning"
        />
        <MiniTable
          title={t(
            "Réservations récentes",
            "Recent bookings",
            "الحجوزات الأخيرة",
          )}
          icon={<Calendar size={16} color="#fff" />}
          headers={[
            t("Logement", "Listing", "العقار"),
            t("Client", "Client", "العميل"),
            t("Début", "Start", "البداية"),
            t("Fin", "End", "النهاية"),
          ]}
          rows={reservations
            .slice(-5)
            .reverse()
            .map((r) => {
              const svc = properties.find(
                (p) => p.id === (r.service_id ?? r.service?.id),
              );
              const fmt = (d) =>
                d
                  ? new Date(d).toLocaleDateString(locale, {
                      day: "2-digit",
                      month: "2-digit",
                      year: "2-digit",
                    })
                  : "—";
              return [
                svc?.title || `#${r.service_id ?? "?"}`,
                r.nom || r.user?.name || "—",
                fmt(r.start_date),
                fmt(r.end_date),
              ];
            })}
          onViewAll={() => navigate("/admin/listings")}
          total={reservations.length}
          colorClass="success"
        />
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  sub,
  colorClass,
  trend,
  delay = 0,
  badge,
  badgeColor,
  onClick,
}) {
  return (
    <div
      className="dash-card"
      style={{
        animationDelay: `${delay * 0.06}s`,
        cursor: onClick ? "pointer" : "default",
      }}
      onClick={onClick}
    >
      <Card>
        <CardHeader
          colorClass={colorClass}
          icon
          style={{
            float: "right",
            marginTop: -20,
            marginRight: 15,
            width: 52,
            height: 52,
            borderRadius: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </CardHeader>
        <CardBody
          style={{ textAlign: "right", paddingTop: 8, paddingBottom: 8 }}
        >
          <p className="tl-md-kpi-label">{label}</p>
          <h3 className="tl-md-kpi-value" style={{ fontSize: "1.5rem" }}>
            {value}
          </h3>
        </CardBody>
        <CardFooter>
          {trend > 0 && <ArrowUpRight size={13} color={C.green} />}
          <span style={{ color: C.slate500, fontSize: ".8rem", flex: 1 }}>
            {sub}
          </span>
          {badge && (
            <span
              style={{
                fontSize: ".72rem",
                fontWeight: 700,
                color: badgeColor || C.petrol,
                background: C.petrolLt,
                padding: "2px 8px",
                borderRadius: 20,
              }}
            >
              {badge}
            </span>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

function AlertBadge({ icon, text, color, bg, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 7,
        padding: "7px 14px",
        borderRadius: 8,
        fontWeight: 600,
        border: `1px solid ${color}22`,
        backgroundColor: bg,
        color,
        cursor: onClick ? "pointer" : "default",
        transition: "all .2s",
        fontSize: 12,
      }}
    >
      {icon}
      <span>{text}</span>
    </button>
  );
}

function ProgressCard({ label, value, color, icon }) {
  return (
    <div className="dash-card">
      <Card>
        <CardBody style={{ padding: "16px 20px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {icon}
              <span
                style={{
                  fontSize: ".85rem",
                  fontWeight: 600,
                  color: C.slate700,
                }}
              >
                {label}
              </span>
            </div>
            <span style={{ fontSize: "1.1rem", fontWeight: 800, color }}>
              {value}%
            </span>
          </div>
          <div
            style={{
              background: C.slate200,
              borderRadius: 999,
              height: 8,
              overflow: "hidden",
            }}
          >
            <div
              className="stat-progress-bar"
              style={{
                width: `${Math.min(100, value)}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${color}, ${color}aa)`,
                borderRadius: 999,
              }}
            />
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
  footerText,
  footerIcon,
  delay = 0,
}) {
  return (
    <div className="dash-card" style={{ animationDelay: `${delay * 0.06}s` }}>
      <Card>
        <CardHeader
          colorClass="primary"
          style={{
            borderRadius: 6,
            padding: "14px 18px",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <h4
            style={{
              color: "#fff",
              fontWeight: 700,
              margin: 0,
              fontSize: ".93rem",
            }}
          >
            {title}
          </h4>
          {subtitle && (
            <p
              style={{
                color: "rgba(255,255,255,.65)",
                margin: 0,
                fontSize: ".75rem",
              }}
            >
              {subtitle}
            </p>
          )}
        </CardHeader>
        <CardBody style={{ padding: "16px 12px 8px" }}>{children}</CardBody>
        {footerText && (
          <CardFooter>
            {footerIcon}
            <span style={{ fontSize: ".8rem" }}>{footerText}</span>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}

function EmptyChart() {
  const { t } = useLanguage();
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: 180,
        color: C.slate400,
        fontSize: 13,
      }}
    >
      {t("Pas de données disponibles", "No data available", "لا توجد بيانات")}
    </div>
  );
}

function MiniTable({
  title,
  icon,
  colorClass = "primary",
  headers,
  rows,
  onViewAll,
  total,
}) {
  const { t } = useLanguage();
  return (
    <div className="dash-card">
      <Card>
        <CardHeader
          colorClass={colorClass}
          style={{
            borderRadius: 6,
            padding: "12px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            {icon}
            <h4
              style={{
                margin: 0,
                fontSize: ".9rem",
                fontWeight: 700,
                color: "#fff",
              }}
            >
              {title}
            </h4>
          </div>
          <button
            onClick={onViewAll}
            style={{
              background: "rgba(255,255,255,.18)",
              border: "1px solid rgba(255,255,255,.35)",
              borderRadius: 6,
              color: "#fff",
              fontSize: ".75rem",
              fontWeight: 600,
              padding: "3px 10px",
              cursor: "pointer",
            }}
          >
            {t("Voir tout", "View all", "عرض الكل")} ({total})
          </button>
        </CardHeader>
        <CardBody style={{ padding: 0 }}>
          <table
            style={{ width: "100%", borderCollapse: "collapse" }}
            className="mini-tbl"
          >
            <thead>
              <tr>
                {headers.map((h, i) => (
                  <th
                    key={i}
                    style={{
                      padding: "9px 14px",
                      textAlign: "left",
                      fontSize: ".7rem",
                      fontWeight: 700,
                      color: C.slate500,
                      borderBottom: `1px solid ${C.slate200}`,
                      background: C.slate50,
                      textTransform: "uppercase",
                      letterSpacing: ".04em",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={headers.length}
                    style={{
                      padding: "14px",
                      textAlign: "center",
                      color: C.slate400,
                      fontSize: ".85rem",
                    }}
                  >
                    {t("Aucune donnée", "No data", "لا توجد بيانات")}
                  </td>
                </tr>
              ) : (
                rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td
                        key={ci}
                        style={{
                          padding: "9px 14px",
                          fontSize: ".84rem",
                          color: C.slate600,
                          borderBottom: `1px solid ${C.slate100}`,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          maxWidth: 150,
                        }}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </div>
  );
}

const S = {
  page: {
    padding: 24,
    background: "#f1f5f9",
    minHeight: "100vh",
    fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif',
    maxWidth: 1440,
    margin: "0 auto",
  },
  loadingWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "60vh",
    gap: 16,
  },
  spinner: {
    width: 40,
    height: 40,
    border: `4px solid ${C.slate200}`,
    borderTop: `4px solid ${C.petrol}`,
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  headerBanner: {
    background: C.white,
    borderRadius: 8,
    padding: "18px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
    boxShadow: "0 1px 4px rgba(0,0,0,.08)",
    borderLeft: `4px solid ${C.petrol}`,
  },
  headerMiniStat: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 12px",
    background: C.greenLt,
    borderRadius: 20,
    border: `1px solid ${C.green}22`,
  },
  btnRefresh: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "8px 16px",
    background: `linear-gradient(195deg,#1a6a9a,${C.petrol})`,
    border: "none",
    borderRadius: 6,
    color: "#fff",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 3px 12px rgba(10,61,98,0.25)",
  },
  btnPrimary: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 20px",
    background: `linear-gradient(195deg,#1a6a9a,${C.petrol})`,
    color: "#fff",
    border: "none",
    borderRadius: 6,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4,1fr)",
    gap: 18,
    marginBottom: 24,
  },
  alertRow: { display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" },
  chartsGrid2: {
    display: "grid",
    gridTemplateColumns: "repeat(2,1fr)",
    gap: 18,
    marginBottom: 18,
  },
  tablesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3,1fr)",
    gap: 18,
    marginTop: 4,
  },
};