import React, { useContext, useState, useEffect, useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Home, Calendar, TrendingUp, DollarSign, AlertCircle, 
  Clock, CheckCircle, XCircle, RefreshCw, Eye, Star,
  ArrowUpRight, ArrowDownRight, Users
} from 'lucide-react';
import "../../../css/ClientInterface/variables.css";
import WelcomeBadgeOverlay from "./WelcomeBadgeOverlay";
import { useFirstPartnerVisit } from "./usePartnerVisit";
import { Authcontext } from "../../authentication/Auth";
import { useLanguage } from "../../common/LanguageContext";
import { apiUrl, token, fileUrl } from "../../common/http";
import { useNavigate } from "react-router-dom";

// ─── Color Palette ───
const C = {
  blue: '#3b82f6',
  blueDk: '#1d4ed8',
  blueLt: '#eff6ff',
  green: '#10b981',
  greenLt: '#f0fdf4',
  amber: '#f59e0b',
  amberLt: '#fffbeb',
  red: '#ef4444',
  redLt: '#fef2f2',
  purple: '#8b5cf6',
  purpleLt: '#faf5ff',
  slate50: '#f8fafc',
  slate100: '#f1f5f9',
  slate200: '#e2e8f0',
  slate400: '#94a3b8',
  slate500: '#64748b',
  slate600: '#475569',
  slate700: '#334155',
  slate800: '#1e293b',
  white: '#ffffff',
};

// ─── Styles ───
const S = {
  page: { padding: '1.5rem', background: C.slate50, minHeight: '100vh' },
  loadingWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400 },
  spinner: { width: 40, height: 40, border: `4px solid ${C.slate200}`, borderTop: `4px solid ${C.blue}`, borderRadius: '50%', animation: 'spin 1s linear infinite' },
  banner: { background: `linear-gradient(135deg, ${C.blue} 0%, #00c8a0 100%)`, borderRadius: 16, padding: '1.5rem 2rem', marginBottom: '1.5rem', color: C.white, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' },
  bannerTitle: { margin: 0, fontSize: '1.5rem', fontWeight: 800 },
  bannerSub: { margin: '4px 0 0', opacity: 0.85, fontSize: '0.9rem' },
  btnRefresh: { background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 8, padding: '8px 16px', color: C.white, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.85rem' },
  kpiGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' },
  kpiCard: { background: C.white, borderRadius: 12, padding: '1.25rem', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', border: `1px solid ${C.slate200}`, transition: 'all 0.2s' },
  kpiIcon: { width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem', transition: 'transform 0.2s' },
  kpiLabel: { fontSize: '0.8rem', color: C.slate500, fontWeight: 600, marginBottom: 4 },
  kpiValue: { fontSize: '1.5rem', fontWeight: 800, color: C.slate800, marginBottom: 4 },
  kpiSub: { fontSize: '0.75rem', color: C.slate500 },
  chartsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem', marginBottom: '1.5rem' },
  chartCard: { background: C.white, borderRadius: 12, padding: '1.25rem', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', border: `1px solid ${C.slate200}` },
  chartTitle: { fontSize: '0.95rem', fontWeight: 700, color: C.slate700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 },
  tableCard: { background: C.white, borderRadius: 12, padding: '1.25rem', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', border: `1px solid ${C.slate200}`, marginBottom: '1.5rem' },
  tableTitle: { fontSize: '0.95rem', fontWeight: 700, color: C.slate700, marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '0.75rem', fontSize: '0.75rem', fontWeight: 700, color: C.slate500, textTransform: 'uppercase', borderBottom: `2px solid ${C.slate200}` },
  td: { padding: '0.75rem', fontSize: '0.85rem', color: C.slate700, borderBottom: `1px solid ${C.slate100}` },
  badge: { padding: '4px 10px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 700 },
  emptyState: { textAlign: 'center', padding: '2rem', color: C.slate400 },
};

// ─── Helper: group items by month ───
function groupByMonth(items, dateKey = 'created_at', monthLabels) {
  const months = {};
  const labels = monthLabels || ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aou', 'Sep', 'Oct', 'Nov', 'Dec'];
  items.forEach(item => {
    const d = new Date(item[dateKey]);
    if (isNaN(d)) return;
    const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;
    if (!months[key]) months[key] = { key, label: labels[d.getMonth()], count: 0, revenue: 0 };
    months[key].count += 1;
    months[key].revenue += parseFloat(item.total_price || item.price || 0);
  });
  return Object.values(months).sort((a, b) => a.key.localeCompare(b.key)).slice(-6);
}

// ─── KPI Card Component ───
const KpiCard = ({ icon, label, value, sub, color, bg }) => (
  <div style={S.kpiCard} className="kpi-card">
    <div style={{ ...S.kpiIcon, background: bg, color }} className="kpi-icon">{icon}</div>
    <div style={S.kpiLabel}>{label}</div>
    <div style={S.kpiValue}>{value}</div>
    <div style={S.kpiSub}>{sub}</div>
  </div>
);

// ─── Chart Tooltip ───
const ChartTooltip = ({ active, payload, label, suffix = '' }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: C.white, border: `1px solid ${C.slate200}`, borderRadius: 8, padding: '8px 12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
      <p style={{ margin: 0, fontWeight: 600, color: C.slate700, fontSize: 12 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ margin: '2px 0 0', color: p.color, fontSize: 12 }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString('fr-TN') : p.value}{suffix}
        </p>
      ))}
    </div>
  );
};

// ─── Status Badge ───
const StatusBadge = ({ status, t }) => {
  const config = {
    pending: { bg: C.amberLt, color: C.amber, label: t('En attente', 'Pending', 'قيد الانتظار') },
    confirmed: { bg: C.greenLt, color: C.green, label: t('Confirmée', 'Confirmed', 'مؤكدة') },
    completed: { bg: C.blueLt, color: C.blue, label: t('Terminée', 'Completed', 'منتهية') },
    cancelled: { bg: C.redLt, color: C.red, label: t('Annulée', 'Cancelled', 'ملغية') },
  };
  const c = config[status] || config.pending;
  return <span style={{ ...S.badge, background: c.bg, color: c.color }}>{c.label}</span>;
};

// ─── Helper: build heatmap data (day-of-week × hour) ───
function buildHeatmap(items, dateKey = 'created_at') {
  const grid = Array.from({ length: 7 }, () => Array(24).fill(0));
  items.forEach(item => {
    const d = new Date(item[dateKey]);
    if (isNaN(d)) return;
    grid[d.getDay()][d.getHours()] += 1;
  });
  return grid;
}

// ─── Heatmap Chart Component ───
function HeatmapChart({ grid, t }) {
  const days = [
    t('Dim', 'Sun', 'الأحد'),
    t('Lun', 'Mon', 'الاثنين'),
    t('Mar', 'Tue', 'الثلاثاء'),
    t('Mer', 'Wed', 'الأربعاء'),
    t('Jeu', 'Thu', 'الخميس'),
    t('Ven', 'Fri', 'الجمعة'),
    t('Sam', 'Sat', 'السبت'),
  ];
  const max = Math.max(1, ...grid.flat());

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '40px repeat(24, 1fr)', gap: 2, minWidth: 500 }}>
        {Array.from({ length: 24 }, (_, h) => (
          <div key={h} style={{ fontSize: 10, color: C.slate400, textAlign: 'center' }}>{h}h</div>
        ))}
        {grid.map((row, d) => (
          <React.Fragment key={`day-${d}`}>
            <div style={{ fontSize: 11, color: C.slate500, display: 'flex', alignItems: 'center', fontWeight: 600 }}>{days[d]}</div>
            {row.map((val, h) => {
              const intensity = val / max;
              return (
                <div
                  key={`${d}-${h}`}
                  title={`${days[d]} ${h}h: ${val} ${t('réservations', 'bookings', 'حجوزات')}`}
                  style={{
                    height: 20,
                    borderRadius: 3,
                    backgroundColor: intensity === 0 ? C.slate100 : `rgba(59, 130, 246, ${0.15 + intensity * 0.85})`,
                    transition: 'background .2s',
                    cursor: 'default',
                  }}
                />
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6, marginTop: 8 }}>
        <span style={{ fontSize: 11, color: C.slate400 }}>{t('Moins', 'Less', 'اقل')}</span>
        {[0, 0.25, 0.5, 0.75, 1].map((v, i) => (
          <div key={i} style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: v === 0 ? C.slate100 : `rgba(59, 130, 246, ${0.15 + v * 0.85})` }} />
        ))}
        <span style={{ fontSize: 11, color: C.slate400 }}>{t('Plus', 'More', 'اكثر')}</span>
      </div>
    </div>
  );
}


function PartnerDashboard() {
  const navigate = useNavigate();
  const { user } = useContext(Authcontext);
  const { language, t } = useLanguage();
  const locale = language === 'ar' ? 'ar-TN' : language === 'en' ? 'en-US' : 'fr-FR';
  const monthLabels = language === 'ar'
    ? ['ينا', 'فيف', 'مار', 'أبر', 'ماي', 'جوان', 'جويل', 'اوت', 'سبت', 'اكت', 'نوف', 'ديس']
    : language === 'en'
      ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      : ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aou', 'Sep', 'Oct', 'Nov', 'Dec'];

  const [showWelcomeBadge, setShowWelcomeBadge] = useState(true);
  const { isFirstVisit, isLoading: isFirstVisitLoading, markAsVisited } = useFirstPartnerVisit(user);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [services, setServices] = useState([]);
  const [reservations, setReservations] = useState([]);

  const handleCloseBadge = () => {
    markAsVisited();
    setShowWelcomeBadge(false);
  };

  const shouldShowBadge = showWelcomeBadge && isFirstVisit && !isFirstVisitLoading;

  // ─── Fetch Data ───
  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const h = { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' };
      
      const [servicesRes, reservationsRes] = await Promise.all([
        fetch(`${apiUrl}services`, { headers: h }),
        fetch(`${apiUrl}partner/reservations`, { headers: h }),
      ]);

      if (servicesRes.ok) {
        const data = await servicesRes.json();
        setServices(Array.isArray(data.data) ? data.data : []);
      }
      if (reservationsRes.ok) {
        const data = await reservationsRes.json();
        setReservations(Array.isArray(data.data) ? data.data : []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ─── Computed Stats ───
  const stats = useMemo(() => {
    const now = new Date();
    const thirtyDays = new Date(now - 30 * 864e5);
    
    const totalServices = services.length;
    const activeServices = services.filter(s => s.status === 'active' || !s.status).length;
    
    const totalReservations = reservations.length;
    const pendingReservations = reservations.filter(r => r.status === 'pending').length;
    const confirmedReservations = reservations.filter(r => r.status === 'confirmed').length;
    const completedReservations = reservations.filter(r => r.status === 'completed').length;
    const cancelledReservations = reservations.filter(r => r.status === 'cancelled').length;
    
    const totalRevenue = reservations
      .filter(r => r.status === 'completed' || r.status === 'confirmed')
      .reduce((sum, r) => sum + (parseFloat(r.total_price) || 0), 0);
    
    const recentReservations = reservations.filter(r => new Date(r.created_at) >= thirtyDays).length;
    
    // Average rating from services
    const avgRating = services.length > 0 
      ? services.reduce((sum, s) => sum + (parseFloat(s.review_stats?.average) || 0), 0) / services.length
      : 0;

    return {
      totalServices,
      activeServices,
      totalReservations,
      pendingReservations,
      confirmedReservations,
      completedReservations,
      cancelledReservations,
      totalRevenue,
      recentReservations,
      avgRating: avgRating.toFixed(1),
    };
  }, [services, reservations]);

  // ─── Chart Data ───
  const reservationsByMonth = useMemo(() => groupByMonth(reservations, 'created_at', monthLabels), [reservations, monthLabels]);
  const revenueByMonth = useMemo(() => {
    const completedRes = reservations.filter(r => r.status === 'completed' || r.status === 'confirmed');
    return groupByMonth(completedRes, 'created_at', monthLabels);
  }, [reservations, monthLabels]);

  const statusPieData = useMemo(() => [
    { name: t('En attente', 'Pending', 'قيد الانتظار'), value: stats.pendingReservations, color: C.amber },
    { name: t('Confirmées', 'Confirmed', 'مؤكدة'), value: stats.confirmedReservations, color: C.green },
    { name: t('Terminées', 'Completed', 'منتهية'), value: stats.completedReservations, color: C.blue },
    { name: t('Annulées', 'Cancelled', 'ملغية'), value: stats.cancelledReservations, color: C.red },
  ].filter(d => d.value > 0), [stats, t]);

  // ─── Recent Reservations (last 5) ───
  const recentResList = useMemo(() => {
    return [...reservations]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 5);
  }, [reservations]);

  // ─── Heatmap Grid (day-of-week x hour) ───
  const heatmapGrid = useMemo(() => buildHeatmap(reservations), [reservations]);

  // ─── Growth Chart Data (cumulative reservations by month) ───
  const growthData = useMemo(() => {
    const allByMonth = groupByMonth(reservations, 'created_at', monthLabels);
    let cumulative = 0;
    return allByMonth.map(m => {
      cumulative += m.count;
      return { ...m, cumulative };
    });
  }, [reservations, monthLabels]);

  // ─── Loading ───
  if (loading) {
    return (
      <div style={S.page}>
        {shouldShowBadge && (
          <WelcomeBadgeOverlay 
            onClose={handleCloseBadge} 
            partnerName={user?.name || user?.firstname || t("Partenaire", "Partner", "شريك")}
          />
        )}
        <div style={S.loadingWrap}>
          <div style={S.spinner} />
          <p style={{ color: C.slate500, fontSize: 14, marginTop: 16 }}>
            {t('Chargement du tableau de bord...', 'Loading dashboard...', 'جار تحميل لوحة التحكم...')}
          </p>
        </div>
        <style>{`@keyframes spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }`}</style>
      </div>
    );
  }

  // ─── Error ───
  if (error) {
    return (
      <div style={S.page}>
        <div style={S.loadingWrap}>
          <AlertCircle size={48} color={C.red} />
          <h2 style={{ color: C.slate800, margin: '12px 0 4px' }}>{t('Erreur de chargement', 'Loading error', 'خطأ في التحميل')}</h2>
          <p style={{ color: C.slate500 }}>{error}</p>
          <button onClick={fetchData} style={{ ...S.btnRefresh, background: C.blue, marginTop: 16 }}>
            {t('Réessayer', 'Try again', 'إعادة المحاولة')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={S.page}>
      <style>{`
        @keyframes spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
        .kpi-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08) !important; }
        .kpi-card:hover .kpi-icon { transform: scale(1.1); }
        @media (max-width: 1024px) {
          .kpi-grid-partner { grid-template-columns: repeat(2, 1fr) !important; }
          .charts-grid-partner { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 640px) {
          .kpi-grid-partner { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {shouldShowBadge && (
        <WelcomeBadgeOverlay 
          onClose={handleCloseBadge} 
          partnerName={user?.name || user?.firstname || t("Partenaire", "Partner", "شريك")}
        />
      )}

      {/* ═══ BANNER ═══ */}
      <div style={S.banner}>
        <div>
          <h1 style={S.bannerTitle}>
            {t(`Bonjour, ${user?.name || 'Partenaire'} 👋`, `Hello, ${user?.name || 'Partner'} 👋`, `مرحبا، ${user?.name || 'الشريك'} 👋`)}
          </h1>
          <p style={S.bannerSub}>
            {t("Voici un aperçu de votre activité", "Here's an overview of your activity", "إليك نظرة عامة على نشاطك")} — {new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <button onClick={fetchData} style={S.btnRefresh}>
          <RefreshCw size={16} /> {t('Actualiser', 'Refresh', 'تحديث')}
        </button>
      </div>

      {/* ═══ KPI CARDS ═══ */}
      <div style={S.kpiGrid} className="kpi-grid-partner">
        <KpiCard 
          icon={<Home size={20}/>} 
          label={t('Mes Logements', 'My Listings', 'عقاراتي')} 
          value={stats.totalServices} 
          sub={`${stats.activeServices} ${t('actifs', 'active', 'نشطة')}`}
          color={C.blue} 
          bg={C.blueLt} 
        />
        <KpiCard 
          icon={<Calendar size={20}/>} 
          label={t('Réservations', 'Bookings', 'الحجوزات')} 
          value={stats.totalReservations} 
          sub={`${stats.pendingReservations} ${t('en attente', 'pending', 'قيد الانتظار')}`}
          color={C.purple} 
          bg={C.purpleLt} 
        />
        <KpiCard 
          icon={<DollarSign size={20}/>} 
          label={t('Revenus Totaux', 'Total Revenue', 'الإيرادات')} 
          value={`${Math.round(stats.totalRevenue).toLocaleString(locale)} TND`} 
          sub={t('Réservations confirmées', 'Confirmed bookings', 'الحجوزات المؤكدة')}
          color={C.green} 
          bg={C.greenLt} 
        />
        <KpiCard 
          icon={<Star size={20}/>} 
          label={t('Note Moyenne', 'Avg Rating', 'التقييم')} 
          value={stats.avgRating > 0 ? `${stats.avgRating} ⭐` : '-'} 
          sub={t('Basée sur les avis clients', 'Based on reviews', 'بناءً على آراء العملاء')}
          color={C.amber} 
          bg={C.amberLt} 
        />
      </div>

      {/* ═══ CHARTS ═══ */}
      <div style={S.chartsGrid} className="charts-grid-partner">
        {/* Reservations by Month */}
        <div style={S.chartCard}>
          <div style={S.chartTitle}>
            <Calendar size={18} color={C.blue} />
            {t('Réservations par mois', 'Bookings by month', 'الحجوزات حسب الشهر')}
          </div>
          {reservationsByMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={reservationsByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={11} />
                <YAxis stroke={C.slate400} fontSize={11} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name={t('Réservations', 'Bookings', 'الحجوزات')} fill={C.blue} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={S.emptyState}>
              <Calendar size={32} style={{ marginBottom: 8 }} />
              <p>{t('Pas encore de réservations', 'No bookings yet', 'لا توجد حجوزات بعد')}</p>
            </div>
          )}
        </div>

        {/* Revenue by Month */}
        <div style={S.chartCard}>
          <div style={S.chartTitle}>
            <TrendingUp size={18} color={C.green} />
            {t('Revenus mensuels (TND)', 'Monthly revenue (TND)', 'الإيرادات الشهرية')}
          </div>
          {revenueByMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={11} />
                <YAxis stroke={C.slate400} fontSize={11} />
                <Tooltip content={<ChartTooltip suffix=" TND" />} />
                <Line type="monotone" dataKey="revenue" name={t('Revenus', 'Revenue', 'الإيرادات')} stroke={C.green} strokeWidth={2} dot={{ fill: C.green, r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={S.emptyState}>
              <DollarSign size={32} style={{ marginBottom: 8 }} />
              <p>{t('Pas encore de revenus', 'No revenue yet', 'لا توجد إيرادات بعد')}</p>
            </div>
          )}
        </div>
      </div>

      {/* ═══ AREA + PIE CHARTS ═══ */}
      <div style={S.chartsGrid} className="charts-grid-partner">
        {/* Growth Chart (Cumulative Reservations) */}
        <div style={S.chartCard}>
          <div style={S.chartTitle}>
            <TrendingUp size={18} color={C.purple} />
            {t('Croissance des réservations', 'Booking growth', 'نمو الحجوزات')}
          </div>
          {growthData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={11} />
                <YAxis stroke={C.slate400} fontSize={11} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="cumulative" name={t('Total cumulatif', 'Cumulative total', 'الاجمالي التراكمي')} fill={C.purple} stroke={C.purple} opacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={S.emptyState}>
              <TrendingUp size={32} style={{ marginBottom: 8 }} />
              <p>{t('Pas encore de données', 'No data yet', 'لا توجد بيانات بعد')}</p>
            </div>
          )}
        </div>

        {/* Status Distribution */}
        <div style={S.chartCard}>
          <div style={S.chartTitle}>
            <CheckCircle size={18} color={C.purple} />
            {t('Statut des réservations', 'Booking status', 'حالة الحجوزات')}
          </div>
          {statusPieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusPieData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
                  {statusPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={S.emptyState}>
              <p>{t('Aucune donnée', 'No data', 'لا توجد بيانات')}</p>
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 8 }}>
            {statusPieData.map((d, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem' }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: d.color }} />
                <span style={{ color: C.slate600 }}>{d.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ HEATMAP ═══ */}
      <div style={{ ...S.chartCard, marginBottom: '1.5rem' }}>
        <div style={S.chartTitle}>
          <Calendar size={18} color={C.blue} />
          {t('Densité des réservations (Jour × Heure)', 'Booking density (Day × Hour)', 'كثافة الحجوزات (يوم × ساعة)')}
        </div>
        {heatmapGrid.flat().some(v => v > 0) ? (
          <HeatmapChart grid={heatmapGrid} t={t} />
        ) : (
          <div style={S.emptyState}>
            <Calendar size={32} style={{ marginBottom: 8 }} />
            <p>{t('Pas assez de données pour la heatmap', 'Not enough data for heatmap', 'لا يوجد بيانات كافية للخريطة الحرارية')}</p>
          </div>
        )}
      </div>

      {/* ═══ RECENT RESERVATIONS TABLE ═══ */}
          <div style={S.tableTitle}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={18} color={C.amber} />
              {t('Réservations récentes', 'Recent bookings', 'الحجوزات الأخيرة')}
            </span>
            <button 
              onClick={() => navigate('/partner/reservations')} 
              style={{ ...S.btnRefresh, background: C.blueLt, color: C.blue, padding: '6px 12px', fontSize: '0.75rem' }}
            >
              {t('Voir tout', 'View all', 'عرض الكل')} →
            </button>
          </div>
          {recentResList.length > 0 ? (
            <table style={S.table}>
              <thead>
                <tr>
                  <th style={S.th}>{t('Client', 'Client', 'العميل')}</th>
                  <th style={S.th}>{t('Logement', 'Listing', 'العقار')}</th>
                  <th style={S.th}>{t('Dates', 'Dates', 'التواريخ')}</th>
                  <th style={S.th}>{t('Montant', 'Amount', 'المبلغ')}</th>
                  <th style={S.th}>{t('Statut', 'Status', 'الحالة')}</th>
                </tr>
              </thead>
              <tbody>
                {recentResList.map((res) => (
                  <tr key={res.id} style={{ cursor: 'pointer' }} onClick={() => navigate('/partner/reservations')}>
                    <td style={S.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.blueLt, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.blue, fontWeight: 700, fontSize: 11 }}>
                          {(res.guest_name || res.user?.name || 'C')[0].toUpperCase()}
                        </div>
                        <span>{res.guest_name || res.user?.name || t('Client', 'Client', 'عميل')}</span>
                      </div>
                    </td>
                    <td style={S.td}>{res.service?.title?.substring(0, 20) || '-'}...</td>
                    <td style={S.td}>
                      <span style={{ fontSize: '0.75rem' }}>
                        {res.start_date ? new Date(res.start_date).toLocaleDateString(locale, { day: '2-digit', month: 'short' }) : '-'}
                        {' → '}
                        {res.end_date ? new Date(res.end_date).toLocaleDateString(locale, { day: '2-digit', month: 'short' }) : '-'}
                      </span>
                    </td>
                    <td style={{ ...S.td, fontWeight: 600 }}>{res.total_price ? `${res.total_price} TND` : '-'}</td>
                    <td style={S.td}><StatusBadge status={res.status} t={t} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={S.emptyState}>
              <Calendar size={32} style={{ marginBottom: 8 }} />
              <p>{t('Aucune réservation pour le moment', 'No bookings yet', 'لا توجد حجوزات بعد')}</p>
              <p style={{ fontSize: '0.75rem', marginTop: 4 }}>
                {t('Les réservations apparaîtront ici une fois que les clients auront réservé vos logements.', 
                   'Bookings will appear here once clients book your listings.',
                   'ستظهر الحجوزات هنا بمجرد أن يحجز العملاء عقاراتك.')}
              </p>
            </div>
          )}
        </div>
  );
}

export default PartnerDashboard;