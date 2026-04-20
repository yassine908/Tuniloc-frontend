import React, { useContext, useEffect, useMemo, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  Calendar, TrendingUp, DollarSign, AlertCircle, Clock, CheckCircle,
  RefreshCw, ArrowUpRight, Home, Star, Eye, Users, XOctagon, LogOut as LogOutIcon,
} from 'lucide-react';
import '../../../css/ClientInterface/variables.css';
import WelcomeBadgeOverlay from './WelcomeBadgeOverlay';
import { useFirstPartnerVisit } from './usePartnerVisit';
import { Authcontext } from '../../authentication/Auth';
import { useLanguage } from '../../common/LanguageContext';
import { apiUrl, token } from '../../common/http';
import { useNavigate } from 'react-router-dom';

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
  cyan: '#06b6d4',
  cyanLt: '#ecfeff',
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

const toArr = (val) => (Array.isArray(val) ? val : []);

function groupByMonth(items, dateKey = 'created_at', monthLabels) {
  const months = {};
  const labels = monthLabels || ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aou', 'Sep', 'Oct', 'Nov', 'Dec'];
  items.forEach((item) => {
    const d = new Date(item[dateKey]);
    if (isNaN(d)) return;
    const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;
    if (!months[key]) {
      months[key] = {
        key,
        label: labels[d.getMonth()],
        count: 0,
        revenue: 0,
      };
    }
    months[key].count += 1;
    months[key].revenue += parseFloat(item.total_price || item.price || 0);
  });
  return Object.values(months).sort((a, b) => a.key.localeCompare(b.key)).slice(-12);
}

function buildHeatmap(items, dateKey = 'created_at') {
  const grid = Array.from({ length: 7 }, () => Array(24).fill(0));
  items.forEach((item) => {
    const d = new Date(item[dateKey]);
    if (isNaN(d)) return;
    grid[d.getDay()][d.getHours()] += 1;
  });
  return grid;
}

function toIdSet(values) {
  return new Set(values.filter((v) => v !== null && v !== undefined).map((v) => String(v)));
}

const ChartTooltip = ({ active, payload, label, suffix = '' }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: C.white, border: `1px solid ${C.slate200}`, borderRadius: 10, padding: '10px 14px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
      <p style={{ margin: 0, fontWeight: 600, color: C.slate700, fontSize: 13 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ margin: '4px 0 0', color: p.color, fontSize: 13, fontWeight: 500 }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString('fr-TN') : p.value}{suffix}
        </p>
      ))}
    </div>
  );
};

function KpiCard({ icon, label, value, sub, color, bg, trend, delay = 0 }) {
  return (
    <div className="dash-card kpi-card" style={{ ...S.kpiCard, animationDelay: `${delay * 0.08}s` }}>
      <div className="kpi-icon" style={{ ...S.kpiIcon, backgroundColor: bg, color, transition: 'transform .2s' }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <p style={S.kpiLabel}>{label}</p>
        <h2 style={S.kpiValue}>{value}</h2>
        <p style={S.kpiSub}>
          {trend > 0 && <ArrowUpRight size={14} color={C.green} style={{ marginRight: 2 }} />}
          {sub}
        </p>
      </div>
    </div>
  );
}

function AlertBadge({ icon, text, color, bg, onClick }) {
  return (
    <button onClick={onClick} style={{ ...S.alertBadge, backgroundColor: bg, color, border: `1px solid ${color}22`, cursor: onClick ? 'pointer' : 'default' }}>
      {icon}
      <span style={{ fontSize: 13, fontWeight: 600 }}>{text}</span>
    </button>
  );
}

function ChartCard({ title, children, delay = 0 }) {
  return (
    <div className="dash-card" style={{ ...S.chartCard, animationDelay: `${delay * 0.08}s` }}>
      <h3 style={S.chartTitle}>{title}</h3>
      {children}
    </div>
  );
}

function EmptyChart() {
  const { t } = useLanguage();
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, color: C.slate400, fontSize: 14 }}>
      {t('Pas de donnees disponibles', 'No data available', 'لا توجد بيانات متاحة')}
    </div>
  );
}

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
        <div />
        {Array.from({ length: 24 }, (_, h) => (
          <div key={h} style={{ fontSize: 10, color: C.slate400, textAlign: 'center' }}>{h}h</div>
        ))}
        {grid.map((row, d) => (
          <React.Fragment key={d}>
            <div style={{ fontSize: 11, color: C.slate500, display: 'flex', alignItems: 'center', fontWeight: 600 }}>{days[d]}</div>
            {row.map((val, h) => {
              const intensity = val / max;
              return (
                <div
                  key={h}
                  title={`${days[d]} ${h}h: ${val} ${t('reservations', 'bookings', 'حجوزات')}`}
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

function MiniTable({ title, icon, color, headers, rows, onViewAll, total }) {
  const { t } = useLanguage();
  return (
    <div className="dash-card" style={S.miniTableCard}>
      <div style={S.miniTableHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {icon}
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.slate800 }}>{title}</h3>
        </div>
        <button onClick={onViewAll} style={{ ...S.linkBtn, color }}>
          {t('Voir tout', 'View all', 'عرض الكل')} ({total}) →
        </button>
      </div>
      <table className="mini-tbl" style={S.tbl}>
        <thead>
          <tr>
            {headers.map((h, i) => <th key={i} style={S.tblTh}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={headers.length} style={{ ...S.tblTd, textAlign: 'center', color: C.slate400 }}>{t('Aucune donnee', 'No data', 'لا توجد بيانات')}</td></tr>
          ) : rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => <td key={ci} style={S.tblTd}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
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
  const [servicesRaw, setServicesRaw] = useState([]);
  const [reservationsRaw, setReservationsRaw] = useState([]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancellationStatus, setCancellationStatus] = useState({ requested: false, reason: '' });
  const [cancelLoading, setCancelLoading] = useState(false);

  const handleCloseBadge = () => {
    markAsVisited();
    setShowWelcomeBadge(false);
  };

  const shouldShowBadge = showWelcomeBadge && isFirstVisit && !isFirstVisitLoading;

  useEffect(() => {
    fetchData();
    fetchCancellationStatus();
  }, []);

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
        setServicesRaw(toArr(data.data ?? data));
      }
      if (reservationsRes.ok) {
        const data = await reservationsRes.json();
        setReservationsRaw(toArr(data.data ?? data));
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Vérifier le statut d'annulation
  const fetchCancellationStatus = async () => {
    try {
      const res = await fetch(`${apiUrl}partner/cancellation-status`, {
        headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        const data = await res.json();
        setCancellationStatus({
          requested: data.cancellation_requested || false,
          reason: data.cancellation_reason || '',
        });
      }
    } catch (err) {
      console.error('Error fetching cancellation status:', err);
    }
  };

  // Soumettre une demande d'annulation
  const submitCancellation = async () => {
    if (!cancelReason.trim() || cancelReason.trim().length < 10) return;
    setCancelLoading(true);
    try {
      const res = await fetch(`${apiUrl}partner/request-cancellation`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason: cancelReason }),
      });
      const data = await res.json();
      if (data.success) {
        setCancellationStatus({ requested: true, reason: cancelReason });
        setShowCancelModal(false);
        setCancelReason('');
      } else {
        alert(data.message || 'Erreur');
      }
    } catch (err) {
      console.error('Error submitting cancellation:', err);
      alert('Erreur lors de l\'envoi de la demande');
    } finally {
      setCancelLoading(false);
    }
  };

  const partnerIds = useMemo(() => {
    return toIdSet([
      user?.id,
      user?.partner_id,
      user?.user_id,
    ]);
  }, [user]);

  const services = useMemo(() => {
    const all = toArr(servicesRaw);
    if (!all.length || !partnerIds.size) return all;

    const hasPartnerFields = all.some((s) => (
      s?.partner_id !== undefined
      || s?.user_id !== undefined
      || s?.owner_id !== undefined
      || s?.partner?.id !== undefined
      || s?.owner?.id !== undefined
    ));

    if (!hasPartnerFields) return all;

    return all.filter((s) => {
      const ids = [
        s?.partner_id,
        s?.user_id,
        s?.owner_id,
        s?.partner?.id,
        s?.owner?.id,
      ];
      return ids.some((id) => partnerIds.has(String(id)));
    });
  }, [servicesRaw, partnerIds]);

  const serviceIds = useMemo(() => toIdSet(services.map((s) => s?.id)), [services]);

  const reservations = useMemo(() => {
    const all = toArr(reservationsRaw);
    if (!all.length) return all;

    const hasPartnerFields = all.some((r) => (
      r?.partner_id !== undefined
      || r?.owner_id !== undefined
      || r?.service?.partner_id !== undefined
      || r?.service?.user_id !== undefined
      || r?.service?.owner_id !== undefined
    ));

    const hasServiceReference = all.some((r) => r?.service_id !== undefined || r?.service?.id !== undefined);

    if (!partnerIds.size && !serviceIds.size) return all;

    return all.filter((r) => {
      const byPartner = [
        r?.partner_id,
        r?.owner_id,
        r?.service?.partner_id,
        r?.service?.user_id,
        r?.service?.owner_id,
      ].some((id) => partnerIds.has(String(id)));

      const relatedServiceId = r?.service_id ?? r?.service?.id;
      const byService = serviceIds.has(String(relatedServiceId));

      if (hasPartnerFields && hasServiceReference) return byPartner || byService;
      if (hasPartnerFields) return byPartner;
      if (hasServiceReference && serviceIds.size) return byService;
      return true;
    });
  }, [reservationsRaw, partnerIds, serviceIds]);

  const stats = useMemo(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 864e5);

    const totalServices = services.length;
    const activeServices = services.filter((s) => s.status === 'active' || s.status === 'available' || !s.status).length;

    const totalReservations = reservations.length;
    const pendingReservations = reservations.filter((r) => r.status === 'pending').length;
    const confirmedReservations = reservations.filter((r) => r.status === 'confirmed').length;
    const completedReservations = reservations.filter((r) => r.status === 'completed').length;
    const cancelledReservations = reservations.filter((r) => r.status === 'cancelled' || r.status === 'rejected').length;

    const totalRevenue = reservations
      .filter((r) => r.status === 'completed' || r.status === 'confirmed')
      .reduce((sum, r) => sum + (parseFloat(r.total_price || r.price) || 0), 0);

    const recentReservations = reservations.filter((r) => new Date(r.created_at) >= thirtyDaysAgo).length;

    const avgRating = services.length > 0
      ? services.reduce((sum, s) => sum + (parseFloat(s.review_stats?.average || s.rating_average) || 0), 0) / services.length
      : 0;

    return {
      totalServices,
      activeServices,
      inactiveServices: Math.max(totalServices - activeServices, 0),
      totalReservations,
      pendingReservations,
      confirmedReservations,
      completedReservations,
      cancelledReservations,
      totalRevenue,
      recentReservations,
      avgRating: avgRating > 0 ? avgRating.toFixed(1) : '0.0',
    };
  }, [services, reservations]);

  const reservationsByMonth = useMemo(() => groupByMonth(reservations, 'created_at', monthLabels), [reservations, monthLabels]);

  const revenueByMonth = useMemo(() => {
    const paid = reservations.filter((r) => r.status === 'completed' || r.status === 'confirmed');
    return groupByMonth(paid, 'created_at', monthLabels);
  }, [reservations, monthLabels]);

  const growthData = useMemo(() => {
    const byMonth = groupByMonth(reservations, 'created_at', monthLabels);
    let cumulative = 0;
    return byMonth.map((m) => {
      cumulative += m.count;
      return { ...m, cumulative };
    });
  }, [reservations, monthLabels]);

  const statusPieData = useMemo(() => [
    { name: t('En attente', 'Pending', 'قيد الانتظار'), value: stats.pendingReservations, color: C.amber },
    { name: t('Confirmees', 'Confirmed', 'مؤكدة'), value: stats.confirmedReservations, color: C.green },
    { name: t('Terminees', 'Completed', 'منتهية'), value: stats.completedReservations, color: C.blue },
    { name: t('Annulees', 'Cancelled', 'ملغية'), value: stats.cancelledReservations, color: C.red },
  ].filter((d) => d.value > 0), [stats, t]);

  const typeData = useMemo(() => {
    const map = {};
    services.forEach((s) => {
      const typeName = s.type || s.category || t('Autre', 'Other', 'اخرى');
      map[typeName] = (map[typeName] || 0) + 1;
    });
    const colors = [C.blue, C.green, C.amber, C.purple, C.cyan, C.red];
    return Object.entries(map).map(([name, value], i) => ({ name, value, color: colors[i % colors.length] }));
  }, [services, t]);

  const heatmapGrid = useMemo(() => buildHeatmap(reservations), [reservations]);

  const recentReservationsRows = useMemo(() => {
    const fmt = (d) => (d ? new Date(d).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: '2-digit' }) : '—');

    return [...reservations]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 5)
      .map((r) => [
        r.guest_name || r.user?.name || r.client?.name || '—',
        r.service?.title || services.find((s) => String(s.id) === String(r.service_id))?.title || `#${r.service_id ?? '?'}`,
        `${fmt(r.start_date)} - ${fmt(r.end_date)}`,
        r.total_price ? `${Math.round(parseFloat(r.total_price)).toLocaleString(locale)} TND` : '—',
        t(r.status || 'pending', r.status || 'pending', r.status || 'pending'),
      ]);
  }, [reservations, services, locale, t]);

  if (loading) {
    return (
      <div style={S.loadingWrap}>
        {shouldShowBadge && (
          <WelcomeBadgeOverlay
            onClose={handleCloseBadge}
            partnerName={user?.name || user?.firstname || t('Partenaire', 'Partner', 'شريك')}
          />
        )}
        <div style={S.spinner} />
        <p style={{ color: C.slate500, fontSize: 15 }}>{t('Chargement du dashboard...', 'Loading dashboard...', 'جار تحميل لوحة التحكم...')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={S.loadingWrap}>
        <AlertCircle size={48} color={C.red} />
        <h2 style={{ color: C.slate800, margin: '12px 0 4px' }}>{t('Erreur de chargement', 'Loading error', 'خطأ في التحميل')}</h2>
        <p style={{ color: C.slate500 }}>{error}</p>
        <button onClick={fetchData} style={S.btnPrimary}>{t('Reessayer', 'Try again', 'اعادة المحاولة')}</button>
      </div>
    );
  }

  return (
    <div style={S.page}>
      <style>{`
        @keyframes spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .dash-card { animation: fadeInUp .4s ease-out both; }
        .dash-card:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(0,0,0,0.08) !important; }
        .kpi-card:hover .kpi-icon { transform: scale(1.1); }
        .mini-tbl tr:hover { background: ${C.slate50} !important; }
        @media (max-width: 1024px) {
          .charts-grid-2 { grid-template-columns: 1fr !important; }
          .kpi-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .tables-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 640px) {
          .kpi-grid { grid-template-columns: 1fr !important; }
          .alert-row { flex-direction: column !important; }
        }
      `}</style>

      {shouldShowBadge && (
        <WelcomeBadgeOverlay
          onClose={handleCloseBadge}
          partnerName={user?.name || user?.firstname || t('Partenaire', 'Partner', 'شريك')}
        />
      )}

      <div style={S.banner} className="dash-card">
        <div>
          <h1 style={S.bannerTitle}>{t('Dashboard Partenaire', 'Partner Dashboard', 'لوحة الشريك')}</h1>
          <p style={S.bannerSub}>
            {t('Vue d ensemble de votre activite', 'Overview of your activity', 'نظرة عامة على نشاطك')} - {new Date().toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button onClick={fetchData} style={S.btnRefresh} title={t('Actualiser', 'Refresh', 'تحديث')}>
          <RefreshCw size={18} /> {t('Actualiser', 'Refresh', 'تحديث')}
        </button>
      </div>

      <div style={S.kpiGrid} className="kpi-grid">
        <KpiCard icon={<Home size={22} />} label={t('Logements', 'Listings', 'العقارات')} value={stats.totalServices} sub={`${stats.activeServices} ${t('actifs', 'active', 'نشطة')} · ${stats.inactiveServices} ${t('inactifs', 'inactive', 'غير نشطة')}`} color={C.blue} bg={C.blueLt} delay={0} />
        <KpiCard icon={<Calendar size={22} />} label={t('Reservations', 'Bookings', 'الحجوزات')} value={stats.totalReservations} sub={`${stats.pendingReservations} ${t('en attente', 'pending', 'قيد الانتظار')}`} color={C.purple} bg={C.purpleLt} trend={stats.recentReservations} delay={1} />
        <KpiCard icon={<DollarSign size={22} />} label={t('Revenus', 'Revenue', 'الايرادات')} value={`${Math.round(stats.totalRevenue).toLocaleString(locale)} TND`} sub={t('Confirmees + terminees', 'Confirmed + completed', 'المؤكدة والمنتهية')} color={C.green} bg={C.greenLt} delay={2} />
        <KpiCard icon={<Star size={22} />} label={t('Note moyenne', 'Average rating', 'متوسط التقييم')} value={stats.avgRating !== '0.0' ? `${stats.avgRating} / 5` : '-'} sub={t('Basee sur vos logements', 'Based on your listings', 'اعتمادا على عقاراتك')} color={C.amber} bg={C.amberLt} delay={3} />
      </div>

      {/* Cancellation request section */}
      <div className="dash-card" style={{ ...S.chartCard, marginBottom: 20, border: cancellationStatus.requested ? '2px solid #f59e0b' : '2px dashed #e2e8f0', animationDelay: '0.15s' }}>
        {cancellationStatus.requested ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '4px 0' }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: '#fff7ed', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Clock size={22} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: C.slate800 }}>
                {t('Demande d\'annulation en cours', 'Cancellation request pending', 'طلب الإلغاء قيد المراجعة')}
              </p>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: C.slate500 }}>
                {t('Votre demande d\'annulation de partenariat est en cours de traitement par l\'administration.', 'Your partnership cancellation request is being processed by the administration.', 'طلب إلغاء الشراكة قيد المعالجة من قبل الإدارة.')}
              </p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, padding: '4px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: C.redLt, color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <XOctagon size={22} />
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: C.slate800 }}>
                  {t('Annuler mon partenariat', 'Cancel my partnership', 'إلغاء شراكتي')}
                </p>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: C.slate500 }}>
                  {t('Si vous souhaitez mettre fin a votre partenariat, envoyez une demande a l\'administration.', 'If you want to end your partnership, send a request to the administration.', 'إذا كنت ترغب في إنهاء شراكتك، أرسل طلبًا إلى الإدارة.')}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowCancelModal(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 20px', background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                color: '#fff', border: 'none', borderRadius: 10,
                fontSize: 13, fontWeight: 700, cursor: 'pointer',
                transition: 'all 0.2s', flexShrink: 0,
              }}
            >
              <LogOutIcon size={16} /> {t('Demander l\'annulation', 'Request cancellation', 'طلب الإلغاء')}
            </button>
          </div>
        )}
      </div>

      <div style={S.alertRow} className="alert-row">
        <AlertBadge icon={<Clock size={16} />} text={`${stats.pendingReservations} ${t('reservations en attente', 'pending bookings', 'حجوزات قيد الانتظار')}`} color={C.amber} bg={C.amberLt} onClick={() => navigate('/partner/reservations')} />
        <AlertBadge icon={<CheckCircle size={16} />} text={`${stats.confirmedReservations} ${t('reservations confirmees', 'confirmed bookings', 'حجوزات مؤكدة')}`} color={C.green} bg={C.greenLt} onClick={() => navigate('/partner/reservations')} />
        <AlertBadge icon={<TrendingUp size={16} />} text={`${stats.recentReservations} ${t('nouvelles reservations (30j)', 'new bookings (30d)', 'حجوزات جديدة (30 يوم)')}`} color={C.blue} bg={C.blueLt} />
        <AlertBadge icon={<Users size={16} />} text={`${stats.totalReservations > 0 ? ((stats.completedReservations / stats.totalReservations) * 100).toFixed(0) : 0}% ${t('taux de completion', 'completion rate', 'معدل الاكتمال')}`} color={C.purple} bg={C.purpleLt} />
      </div>

      <div style={S.chartsGrid2} className="charts-grid-2">
        <ChartCard title={t('Reservations par mois', 'Bookings by month', 'الحجوزات حسب الشهر')} delay={0}>
          {reservationsByMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={reservationsByMonth} barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={12} />
                <YAxis stroke={C.slate400} fontSize={12} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name={t('Reservations', 'Bookings', 'الحجوزات')} fill={C.blue} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>

        <ChartCard title={t('Revenus mensuels (TND)', 'Monthly revenue (TND)', 'الايرادات الشهرية (TND)')} delay={1}>
          {revenueByMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={12} />
                <YAxis stroke={C.slate400} fontSize={12} />
                <Tooltip content={<ChartTooltip suffix=" TND" />} />
                <Line type="monotone" dataKey="revenue" name={t('Revenus', 'Revenue', 'الايرادات')} stroke={C.green} strokeWidth={3} dot={{ fill: C.green, r: 5 }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>
      </div>

      <div style={S.chartsGrid2} className="charts-grid-2">
        <ChartCard title={t('Croissance cumulative des reservations', 'Cumulative bookings growth', 'النمو التراكمي للحجوزات')} delay={2}>
          {growthData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="gBookingGrowth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.purple} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={C.purple} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={12} />
                <YAxis stroke={C.slate400} fontSize={12} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="cumulative" name={t('Total cumulatif', 'Cumulative total', 'الاجمالي التراكمي')} stroke={C.purple} fillOpacity={1} fill="url(#gBookingGrowth)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>

        <ChartCard title={t('Statut des reservations', 'Booking status', 'حالة الحجوزات')} delay={3}>
          {statusPieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={statusPieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value" label={({ percent }) => `${(percent * 100).toFixed(0)}%`}>
                  {statusPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>
      </div>

      <div style={S.chartsGrid2} className="charts-grid-2">
        <ChartCard title={t('Types de logements', 'Listing types', 'انواع العقارات')} delay={4}>
          {typeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={typeData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {typeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>

        <ChartCard title={t('Activite par jour / heure', 'Activity by day / hour', 'النشاط حسب اليوم / الساعة')} delay={5}>
          <HeatmapChart grid={heatmapGrid} t={t} />
        </ChartCard>
      </div>

      <div style={S.tablesGrid} className="tables-grid">
        <MiniTable
          title={t('Reservations recentes', 'Recent bookings', 'الحجوزات الاخيرة')}
          icon={<Calendar size={18} color={C.blue} />}
          color={C.blue}
          headers={[
            t('Client', 'Client', 'العميل'),
            t('Logement', 'Listing', 'العقار'),
            t('Periode', 'Period', 'الفترة'),
            t('Montant', 'Amount', 'المبلغ'),
            t('Statut', 'Status', 'الحالة'),
          ]}
          rows={recentReservationsRows}
          onViewAll={() => navigate('/partner/reservations')}
          total={reservations.length}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
        <button onClick={() => navigate('/partner/reservations')} style={{ ...S.linkBtn, color: C.blue, fontSize: 14, fontWeight: 700 }}>
          <Eye size={16} style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />
          {t('Voir toutes les reservations', 'View all bookings', 'عرض كل الحجوزات')}
        </button>
      </div>

      {/* Modal de demande d'annulation */}
      {showCancelModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, backdropFilter: 'blur(4px)' }} onClick={() => setShowCancelModal(false)}>
          <div style={{ background: C.white, borderRadius: 18, padding: 32, maxWidth: 500, width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: C.red }}>
                {t('Demander l\'annulation', 'Request cancellation', 'طلب الإلغاء')}
              </h3>
              <button onClick={() => setShowCancelModal(false)} style={{ background: 'none', border: 'none', fontSize: 24, color: C.slate400, cursor: 'pointer' }}>×</button>
            </div>

            <p style={{ fontSize: 14, color: C.slate600, marginBottom: 8, lineHeight: 1.5 }}>
              {t('Expliquez pourquoi vous souhaitez annuler votre partenariat (minimum 10 caracteres).', 'Explain why you want to cancel your partnership (minimum 10 characters).', 'اشرح سبب رغبتك في إلغاء شراكتك (10 أحرف على الأقل).')}
            </p>
            <p style={{ fontSize: 12, color: C.slate400, marginBottom: 16 }}>
              {t('Votre demande sera examinee par l\'administration.', 'Your request will be reviewed by the administration.', 'سيتم مراجعة طلبك من قبل الإدارة.')}
            </p>

            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder={t('Raison de l\'annulation...', 'Cancellation reason...', 'سبب الإلغاء...')}
              rows={5}
              style={{
                width: '100%', padding: 14, borderRadius: 10, border: `2px solid ${C.slate200}`,
                fontSize: 14, fontFamily: 'inherit', resize: 'vertical', outline: 'none',
                transition: 'border-color 0.2s', boxSizing: 'border-box',
              }}
              onFocus={(e) => e.target.style.borderColor = C.blue}
              onBlur={(e) => e.target.style.borderColor = C.slate200}
            />
            <p style={{ fontSize: 11, color: C.slate400, marginTop: 4 }}>{cancelReason.length} / 1000</p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <button onClick={() => setShowCancelModal(false)} style={{ padding: '10px 22px', background: C.slate100, color: C.slate600, border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                {t('Annuler', 'Cancel', 'إلغاء')}
              </button>
              <button
                onClick={submitCancellation}
                disabled={cancelReason.trim().length < 10 || cancelLoading}
                style={{
                  padding: '10px 22px', background: cancelReason.trim().length < 10 ? C.slate200 : 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: cancelReason.trim().length < 10 ? C.slate400 : '#fff',
                  border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700,
                  cursor: cancelReason.trim().length < 10 ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {cancelLoading ? t('Envoi...', 'Sending...', 'جاري الإرسال...') : t('Confirmer l\'annulation', 'Confirm cancellation', 'تأكيد الإلغاء')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const S = {
  page: {
    padding: 24,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    maxWidth: 1440,
    margin: '0 auto',
  },
  loadingWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: 16,
  },
  spinner: {
    width: 44,
    height: 44,
    border: `4px solid ${C.slate200}`,
    borderTop: `4px solid ${C.blue}`,
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  banner: {
    background: C.white,
    borderRadius: 16,
    border: `2px solid ${C.blue}`,
    padding: '28px 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  bannerTitle: {
    margin: 0,
    fontSize: 26,
    fontWeight: 800,
    color: C.blue,
    letterSpacing: '-0.5px',
  },
  bannerSub: {
    margin: '6px 0 0',
    fontSize: 14,
    color: C.slate600,
    fontWeight: 500,
  },
  btnRefresh: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 20px',
    background: C.blue,
    border: `1px solid ${C.blueDk}`,
    borderRadius: 10,
    color: C.white,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all .2s',
  },
  btnPrimary: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '12px 24px',
    backgroundColor: C.blue,
    color: C.white,
    border: 'none',
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 20,
    marginBottom: 20,
  },
  kpiCard: {
    backgroundColor: C.white,
    padding: '22px 24px',
    borderRadius: 14,
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    transition: 'transform .2s, box-shadow .2s',
    cursor: 'default',
  },
  kpiIcon: {
    width: 52,
    height: 52,
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  kpiLabel: {
    margin: 0,
    fontSize: 13,
    color: C.slate500,
    fontWeight: 500,
  },
  kpiValue: {
    margin: '4px 0 2px',
    fontSize: 26,
    fontWeight: 800,
    color: C.slate800,
    letterSpacing: '-0.5px',
  },
  kpiSub: {
    margin: 0,
    fontSize: 12,
    color: C.slate400,
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
  },
  alertRow: {
    display: 'flex',
    gap: 12,
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  alertBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 16px',
    borderRadius: 10,
    fontWeight: 600,
    border: 'none',
    transition: 'all .2s',
  },
  chartsGrid2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 20,
    marginBottom: 20,
  },
  chartCard: {
    backgroundColor: C.white,
    padding: 24,
    borderRadius: 14,
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    transition: 'transform .2s, box-shadow .2s',
  },
  chartTitle: {
    margin: '0 0 18px',
    fontSize: 16,
    fontWeight: 700,
    color: C.slate700,
  },
  tablesGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: 20,
    marginTop: 4,
  },
  miniTableCard: {
    backgroundColor: C.white,
    borderRadius: 14,
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    overflow: 'hidden',
    transition: 'transform .2s, box-shadow .2s',
  },
  miniTableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '18px 20px 14px',
    borderBottom: `1px solid ${C.slate200}`,
  },
  linkBtn: {
    background: 'none',
    border: 'none',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    padding: 0,
  },
  tbl: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tblTh: {
    textAlign: 'left',
    padding: '10px 16px',
    fontSize: 12,
    fontWeight: 600,
    color: C.slate500,
    borderBottom: `1px solid ${C.slate200}`,
    backgroundColor: C.slate50,
  },
  tblTd: {
    padding: '10px 16px',
    fontSize: 13,
    color: C.slate600,
    borderBottom: `1px solid ${C.slate100}`,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: 180,
  },
};

export default PartnerDashboard;
