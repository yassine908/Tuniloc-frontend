import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  Home, Calendar, TrendingUp, Users, DollarSign, AlertCircle, UserCheck,
  Handshake, Clock, CheckCircle, XCircle, MessageSquare, RefreshCw,
  ArrowUpRight, ArrowDownRight, Eye, MapPin, Building2, Mail,
} from 'lucide-react';
import { apiUrl, token, fileUrl } from '../common/http';
import { useNavigate } from 'react-router-dom';
import { color } from 'three/src/nodes/TSL.js';

// ─── Color Palette ───
const C = {
  blue:    '#3b82f6',
  blueDk:  '#1d4ed8',
  blueLt:  '#eff6ff',
  green:   '#10b981',
  greenLt: '#f0fdf4',
  amber:   '#f59e0b',
  amberLt: '#fffbeb',
  red:     '#ef4444',
  redLt:   '#fef2f2',
  purple:  '#8b5cf6',
  purpleLt:'#faf5ff',
  cyan:    '#06b6d4',
  cyanLt:  '#ecfeff',
  slate50: '#f8fafc',
  slate100:'#f1f5f9',
  slate200:'#e2e8f0',
  slate400:'#94a3b8',
  slate500:'#64748b',
  slate600:'#475569',
  slate700:'#334155',
  slate800:'#1e293b',
  slate900:'#0f172a',
  white:   '#ffffff',
};

// ─── Helper: safely normalise any API value to an array ───
const toArr = (val) => (Array.isArray(val) ? val : []);

// ─── Helper: group items by month from created_at ───
function groupByMonth(items, dateKey = 'created_at') {
  const months = {};
  const labels = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
  items.forEach(item => {
    const d = new Date(item[dateKey]);
    if (isNaN(d)) return;
    const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;
    if (!months[key]) months[key] = { key, year: d.getFullYear(), monthIdx: d.getMonth(), label: labels[d.getMonth()], count: 0, revenue: 0 };
    months[key].count += 1;
    months[key].revenue += parseFloat(item.price || item.f_price || 0);
  });
  return Object.values(months).sort((a, b) => a.key.localeCompare(b.key)).slice(-12);
}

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

// ─── Custom Tooltip for charts ───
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

// ═══════════════════════════════════════════════
// ─── MAIN DASHBOARD ───
// ═══════════════════════════════════════════════

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [properties, setProperties] = useState([]);
  const [clients, setClients] = useState([]);
  const [partners, setPartners] = useState([]);
  const [partnerRequests, setPartnerRequests] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [reservations, setReservations] = useState([]);

  // ─── Fetch all ───
  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      setError(null);
      const h = { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' };
      const [sRes, cRes, pRes, rRes, mRes, resRes] = await Promise.all([
        fetch(`${apiUrl}services`, { headers: h }),
        fetch(`${apiUrl}getClients`, { headers: h }),
        fetch(`${apiUrl}getPartners`, { headers: h }),
        fetch(`${apiUrl}admin/partner-requests`, { headers: h }),
        fetch(`${apiUrl}admin/contact-messages`, { headers: h }),
        fetch(`${apiUrl}admin/reservations`, { headers: h }),
      ]);
      if (sRes.ok) { const d = await sRes.json(); setProperties(toArr(d.data ?? d)); }
      if (cRes.ok) { const d = await cRes.json(); setClients(toArr(d.data ?? d)); }
      if (pRes.ok) { const d = await pRes.json(); setPartners(toArr(d.data ?? d)); }
      if (rRes.ok) { const d = await rRes.json(); setPartnerRequests(toArr(d.data ?? d)); }
      if (mRes.ok) { const d = await mRes.json(); setContactMessages(toArr(d.data ?? d)); }
      if (resRes.ok) { const d = await resRes.json(); setReservations(toArr(d.data ?? d)); }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ─── Derived stats ───
  const stats = useMemo(() => {
    const now = new Date();
    const sevenDays = new Date(now - 7 * 864e5);
    const total = properties.length;
    const available = properties.filter(s => s.status === 'available' || !s.status).length;
    const reserved = total - available;
    const revenue = properties.reduce((s, p) => s + (parseFloat(p.price) || 0), 0);
    const totalClients = clients.length;
    const newClients = clients.filter(c => new Date(c.created_at) >= sevenDays).length;
    const totalPartners = partners.length;
    const newPartners = partners.filter(p => new Date(p.created_at) >= sevenDays).length;
    const pending = partnerRequests.filter(r => r.status === 'pending').length;
    const approved = partnerRequests.filter(r => r.status === 'approved').length;
    const rejected = partnerRequests.filter(r => r.status === 'rejected').length;
    const unread = contactMessages.filter(m => m.status === 'new' || !m.status).length;
    return { total, available, reserved, revenue, totalClients, newClients, totalPartners, newPartners, pending, approved, rejected, totalMessages: contactMessages.length, unread };
  }, [properties, clients, partners, partnerRequests, contactMessages]);

  // ─── Chart data ───
  const reservationsByMonth = useMemo(() => groupByMonth(reservations), [reservations]);
  const revenueByMonth = useMemo(() => groupByMonth(properties), [properties]);

  const growthData = useMemo(() => {
    const cMap = groupByMonth(clients);
    const pMap = groupByMonth(partners);
    const allLabels = [...new Set([...cMap.map(m => m.key), ...pMap.map(m => m.key)])].sort();
    let cAcc = 0, pAcc = 0;
    return allLabels.map(key => {
      const cm = cMap.find(m => m.key === key);
      const pm = pMap.find(m => m.key === key);
      cAcc += cm?.count || 0;
      pAcc += pm?.count || 0;
      return { label: cm?.label || pm?.label || key, clients: cAcc, partners: pAcc };
    });
  }, [clients, partners]);

  const typeData = useMemo(() => {
    const map = {};
    properties.forEach(p => { const t = p.type || 'Autre'; map[t] = (map[t] || 0) + 1; });
    const colors = [C.blue, C.green, C.amber, C.purple, C.cyan, C.red];
    return Object.entries(map).map(([name, value], i) => ({ name, value, color: colors[i % colors.length] }));
  }, [properties]);

  const requestPieData = useMemo(() => [
    { name: 'En attente', value: stats.pending, color: C.amber },
    { name: 'Approuvées', value: stats.approved, color: C.green },
    { name: 'Refusées', value: stats.rejected, color: C.red },
  ].filter(d => d.value > 0), [stats]);

  const heatmapGrid = useMemo(() => {
    const all = [
      ...properties.map(p => ({ created_at: p.created_at })),
      ...clients.map(c => ({ created_at: c.created_at })),
      ...partners.map(p => ({ created_at: p.created_at })),
      ...contactMessages.map(m => ({ created_at: m.created_at })),
    ];
    return buildHeatmap(all);
  }, [properties, clients, partners, contactMessages]);

  // ─── Loading ───
  if (loading) {
    return (
      <div style={S.loadingWrap}>
        <div style={S.spinner} />
        <p style={{ color: C.slate500, fontSize: 15 }}>Chargement du dashboard...</p>
      </div>
    );
  }

  // ─── Error ───
  if (error) {
    return (
      <div style={S.loadingWrap}>
        <AlertCircle size={48} color={C.red} />
        <h2 style={{ color: C.slate800, margin: '12px 0 4px' }}>Erreur de chargement</h2>
        <p style={{ color: C.slate500 }}>{error}</p>
        <button onClick={fetchAll} style={S.btnPrimary}>Réessayer</button>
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

      {/* ═══ WELCOME BANNER ═══ */}
      <div style={S.banner} className="dash-card">
        <div>
          <h1 style={S.bannerTitle}>Dashboard TuniLoc</h1>
          <p style={S.bannerSub}>Vue d'ensemble — {new Date().toLocaleDateString('fr-TN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <button onClick={fetchAll} style={S.btnRefresh} title="Actualiser">
          <RefreshCw size={18} /> Actualiser
        </button>
      </div>

      {/* ═══ KPI ROW ═══ */}
      <div style={S.kpiGrid} className="kpi-grid">
        <KpiCard icon={<Building2 size={22}/>} label="Logements" value={stats.total} sub={`${stats.available} disponibles · ${stats.reserved} réservés`} color={C.blue} bg={C.blueLt} delay={0} />
        <KpiCard icon={<Users size={22}/>} label="Clients" value={stats.totalClients} sub={`+${stats.newClients} cette semaine`} color={C.green} bg={C.greenLt} trend={stats.newClients} delay={1} />
        <KpiCard icon={<Handshake size={22}/>} label="Partenaires" value={stats.totalPartners} sub={`+${stats.newPartners} cette semaine`} color={C.purple} bg={C.purpleLt} trend={stats.newPartners} delay={2} />
        <KpiCard icon={<DollarSign size={22}/>} label="Revenus" value={`${Math.round(stats.revenue).toLocaleString('fr-TN')} TND`} sub="Valeur totale portefeuille" color={C.amber} bg={C.amberLt} delay={3} />
      </div>

      {/* ═══ QUICK ALERTS ═══ */}
      <div style={S.alertRow} className="alert-row">
        <AlertBadge icon={<Clock size={16}/>} text={`${stats.pending} demandes en attente`} color={C.amber} bg={C.amberLt} onClick={() => navigate('/admin/partners-requests')} />
        <AlertBadge icon={<Mail size={16}/>} text={`${stats.unread} messages non lus`} color={C.blue} bg={C.blueLt} onClick={() => navigate('/admin/contact')} />
        <AlertBadge icon={<UserCheck size={16}/>} text={`${stats.newClients} nouveaux clients (7j)`} color={C.green} bg={C.greenLt} onClick={() => navigate('/admin/clients')} />
        <AlertBadge icon={<TrendingUp size={16}/>} text={`${stats.total > 0 ? ((stats.reserved / stats.total) * 100).toFixed(0) : 0}% taux d'occupation`} color={C.purple} bg={C.purpleLt} />
      </div>

      {/* ═══ CHARTS ROW 1: Bar + Line ═══ */}
      <div style={S.chartsGrid2} className="charts-grid-2">
        <ChartCard title="Réservations par mois" delay={0}>
          {reservationsByMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={reservationsByMonth} barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={12} />
                <YAxis stroke={C.slate400} fontSize={12} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name="Réservations" fill={C.blue} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>

        <ChartCard title="Revenus mensuels (TND)" delay={1}>
          {revenueByMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={12} />
                <YAxis stroke={C.slate400} fontSize={12} />
                <Tooltip content={<ChartTooltip suffix=" TND" />} />
                <Line type="monotone" dataKey="revenue" name="Revenus" stroke={C.green} strokeWidth={3} dot={{ fill: C.green, r: 5 }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>
      </div>

      {/* ═══ CHARTS ROW 2: Area + Donut ═══ */}
      <div style={S.chartsGrid2} className="charts-grid-2">
        <ChartCard title="Croissance Clients / Partenaires" delay={2}>
          {growthData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="gClients" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.blue} stopOpacity={0.15} />
                    <stop offset="95%" stopColor={C.blue} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gPartners" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.purple} stopOpacity={0.15} />
                    <stop offset="95%" stopColor={C.purple} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={C.slate200} />
                <XAxis dataKey="label" stroke={C.slate400} fontSize={12} />
                <YAxis stroke={C.slate400} fontSize={12} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend />
                <Area type="monotone" dataKey="clients" name="Clients" stroke={C.blue} fillOpacity={1} fill="url(#gClients)" strokeWidth={2} />
                <Area type="monotone" dataKey="partners" name="Partenaires" stroke={C.purple} fillOpacity={1} fill="url(#gPartners)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>

        <ChartCard title="Types de logements" delay={3}>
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
      </div>

      {/* ═══ CHARTS ROW 3: Pie + Heatmap ═══ */}
      <div style={S.chartsGrid2} className="charts-grid-2">
        <ChartCard title="Demandes de partenariat" delay={4}>
          {requestPieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={requestPieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label>
                  {requestPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>

        <ChartCard title="Activité par jour / heure" delay={5}>
          <HeatmapChart grid={heatmapGrid} />
        </ChartCard>
      </div>

      {/* ═══ MINI TABLES ═══ */}
      <div style={S.tablesGrid} className="tables-grid">
        <MiniTable
          title="Clients récents"
          icon={<Users size={18} color={C.blue} />}
          color={C.blue}
          headers={['Nom', 'Email', 'Inscrit']}
          rows={clients.slice(-5).reverse().map(c => [
            c.name || c.first_name || '—',
            c.email || '—',
            new Date(c.created_at).toLocaleDateString('fr-TN'),
          ])}
          onViewAll={() => navigate('/admin/clients')}
          total={stats.totalClients}
        />
        <MiniTable
          title="Partenaires récents"
          icon={<Handshake size={18} color={C.purple} />}
          color={C.purple}
          headers={['Nom', 'Email', 'Inscrit']}
          rows={partners.slice(-5).reverse().map(p => [
            p.name || p.first_name || '—',
            p.email || '—',
            new Date(p.created_at).toLocaleDateString('fr-TN'),
          ])}
          onViewAll={() => navigate('/admin/partners')}
          total={stats.totalPartners}
        />
        <MiniTable
          title="Réservations récentes"
          icon={<Calendar size={18} color={C.green} />}
          color={C.green}
          headers={['Logement', 'Client', 'Début', 'Fin']}
          rows={reservations.slice(-5).reverse().map(r => {
            const svc = properties.find(p => p.id === (r.service_id ?? r.service?.id));
            const fmt = (d) => d ? new Date(d).toLocaleDateString('fr-TN', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '—';
            return [
              svc?.title || r.service?.title || `#${r.service_id ?? '?'}`,
              r.nom || r.user?.name || r.client?.name || '—',
              fmt(r.start_date),
              fmt(r.end_date),
            ];
          })}
          onViewAll={() => navigate('/admin/listings')}
          total={reservations.length}
        />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// ─── SUB-COMPONENTS ───
// ═══════════════════════════════════════════════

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
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, color: C.slate400, fontSize: 14 }}>
      Pas de données disponibles
    </div>
  );
}

function HeatmapChart({ grid }) {
  const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const max = Math.max(1, ...grid.flat());

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '40px repeat(24, 1fr)', gap: 2, minWidth: 500 }}>
        {/* hour headers */}
        <div />
        {Array.from({ length: 24 }, (_, h) => (
          <div key={h} style={{ fontSize: 10, color: C.slate400, textAlign: 'center' }}>{h}h</div>
        ))}
        {/* rows */}
        {grid.map((row, d) => (
          <React.Fragment key={d}>
            <div style={{ fontSize: 11, color: C.slate500, display: 'flex', alignItems: 'center', fontWeight: 600 }}>{days[d]}</div>
            {row.map((val, h) => {
              const intensity = val / max;
              return (
                <div
                  key={h}
                  title={`${days[d]} ${h}h: ${val} activités`}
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
        <span style={{ fontSize: 11, color: C.slate400 }}>Moins</span>
        {[0, 0.25, 0.5, 0.75, 1].map((v, i) => (
          <div key={i} style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: v === 0 ? C.slate100 : `rgba(59, 130, 246, ${0.15 + v * 0.85})` }} />
        ))}
        <span style={{ fontSize: 11, color: C.slate400 }}>Plus</span>
      </div>
    </div>
  );
}

function MiniTable({ title, icon, color, headers, rows, onViewAll, total }) {
  return (
    <div className="dash-card" style={S.miniTableCard}>
      <div style={S.miniTableHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {icon}
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.slate800 }}>{title}</h3>
        </div>
        <button onClick={onViewAll} style={{ ...S.linkBtn, color }}>
          Voir tout ({total}) →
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
            <tr><td colSpan={headers.length} style={{ ...S.tblTd, textAlign: 'center', color: C.slate400 }}>Aucune donnée</td></tr>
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

// ═══════════════════════════════════════════════
// ─── STYLES ───
// ═══════════════════════════════════════════════

const S = {
  page: {
    padding: 24,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    maxWidth: 1440,
    margin: '0 auto',
  },
  loadingWrap: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 16,
  },
  spinner: {
    width: 44, height: 44, border: `4px solid ${C.slate200}`, borderTop: `4px solid ${C.blue}`, borderRadius: '50%', animation: 'spin 1s linear infinite',
  },

  // ─── Banner ───
  banner: {
    background: color.white,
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
    margin: 0, fontSize: 26, fontWeight: 800, color: C.blue, letterSpacing: '-0.5px',
  },
  bannerSub: {
    margin: '6px 0 0', fontSize: 14, color: 'rgba(16, 16, 34, 0.8)', fontWeight: 500,
  },
  btnRefresh: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px',
    background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)',
    borderRadius: 10, color: C.white, fontSize: 14, fontWeight: 600, cursor: 'pointer',
    transition: 'all .2s', backdropFilter: 'blur(6px)',
  },
  btnPrimary: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px',
    backgroundColor: C.blue, color: C.white, border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 600, cursor: 'pointer',
  },

  // ─── KPI ───
  kpiGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 20,
  },
  kpiCard: {
    backgroundColor: C.white, padding: '22px 24px', borderRadius: 14,
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 16,
    transition: 'transform .2s, box-shadow .2s', cursor: 'default',
  },
  kpiIcon: {
    width: 52, height: 52, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  kpiLabel: {
    margin: 0, fontSize: 13, color: C.slate500, fontWeight: 500,
  },
  kpiValue: {
    margin: '4px 0 2px', fontSize: 26, fontWeight: 800, color: C.slate800, letterSpacing: '-0.5px',
  },
  kpiSub: {
    margin: 0, fontSize: 12, color: C.slate400, fontWeight: 500, display: 'flex', alignItems: 'center',
  },

  // ─── Alerts ───
  alertRow: {
    display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap',
  },
  alertBadge: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px',
    borderRadius: 10, fontWeight: 600, border: 'none', transition: 'all .2s',
  },

  // ─── Charts ───
  chartsGrid2: {
    display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20, marginBottom: 20,
  },
  chartCard: {
    backgroundColor: C.white, padding: 24, borderRadius: 14,
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)', transition: 'transform .2s, box-shadow .2s',
  },
  chartTitle: {
    margin: '0 0 18px', fontSize: 16, fontWeight: 700, color: C.slate700,
  },

  // ─── Mini Tables ───
  tablesGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginTop: 4,
  },
  miniTableCard: {
    backgroundColor: C.white, borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    overflow: 'hidden', transition: 'transform .2s, box-shadow .2s',
  },
  miniTableHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '18px 20px 14px', borderBottom: `1px solid ${C.slate200}`,
  },
  linkBtn: {
    background: 'none', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0,
  },
  tbl: {
    width: '100%', borderCollapse: 'collapse',
  },
  tblTh: {
    textAlign: 'left', padding: '10px 16px', fontSize: 12, fontWeight: 600,
    color: C.slate500, borderBottom: `1px solid ${C.slate200}`, backgroundColor: C.slate50,
  },
  tblTd: {
    padding: '10px 16px', fontSize: 13, color: C.slate600, borderBottom: `1px solid ${C.slate100}`,
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 160,
  },
};
