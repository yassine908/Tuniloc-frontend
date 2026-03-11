import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar, ChevronLeft, ChevronRight, RefreshCw,
  Home, User, MapPin, DollarSign, Clock, AlertCircle, X,
  CheckCircle, XCircle, Hourglass, Check,
} from 'lucide-react';
import { apiUrl, token } from '../common/http';

// ─── Palette ───────────────────────────────────────────────
const C = {
  blue: '#3b82f6', blueDk: '#1d4ed8', blueLt: '#eff6ff',
  green: '#10b981', greenLt: '#f0fdf4',
  amber: '#f59e0b', amberLt: '#fffbeb',
  red: '#ef4444', redLt: '#fef2f2',
  slate50: '#f8fafc', slate100: '#f1f5f9', slate200: '#e2e8f0',
  slate400: '#94a3b8', slate500: '#64748b', slate600: '#475569',
  slate700: '#334155', slate800: '#1e293b', white: '#ffffff',
};

// ─── Status config ─────────────────────────────────────────
const STATUS = {
  confirmed: { label: 'Confirmé',   color: C.blue,  bg: C.blueLt,  icon: <CheckCircle size={13} /> },
  pending:   { label: 'En attente', color: C.amber, bg: C.amberLt, icon: <Hourglass size={13} /> },
  completed: { label: 'Complété',   color: C.green, bg: C.greenLt, icon: <Check size={13} /> },
  cancelled: { label: 'Annulé',     color: C.red,   bg: C.redLt,   icon: <XCircle size={13} /> },
};
const getCfg = (s) => STATUS[s?.toLowerCase()] || STATUS.pending;

const MONTHS_FR = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const DAYS_FR   = ['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];

// ─── Helpers ───────────────────────────────────────────────
const addMonths = (date, n) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + n);
  return d;
};
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function AdminSchedule() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [viewDate, setViewDate]         = useState(new Date());
  const [selected, setSelected]         = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  // ── Fetch ──────────────────────────────────────────────────
  const fetchAll = async () => {
    setLoading(true); setError(null);
    try {
      const h = { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' };
      const res = await fetch(`${apiUrl}admin/reservations`, { headers: h });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const d = await res.json();
      const arr = Array.isArray(d.data) ? d.data : [];
      setReservations(arr.map(r => ({
        ...r,
        startDate: new Date(r.created_at),
        endDate:   addMonths(new Date(r.created_at), parseInt(r.nb_mois) || 1),
      })));
    } catch (e) { setError(e.message); }
    finally     { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  // ── Calendar grid ──────────────────────────────────────────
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

  // reservations that overlap with the visible month
  const visibleReservations = useMemo(() => {
    const start = new Date(year, month, 1);
    const end   = new Date(year, month + 1, 0, 23, 59, 59);
    return reservations.filter(r =>
      r.startDate <= end && r.endDate >= start &&
      (filterStatus === 'all' || r.status === filterStatus)
    );
  }, [reservations, year, month, filterStatus]);

  // reservations that START on a given calendar day
  const getDayReservations = (day) => {
    if (!day) return [];
    return visibleReservations.filter(r =>
      r.startDate.getFullYear() === day.getFullYear() &&
      r.startDate.getMonth()    === day.getMonth() &&
      r.startDate.getDate()     === day.getDate()
    );
  };

  // ── Stats ──────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total:     reservations.length,
    confirmed: reservations.filter(r => r.status === 'confirmed').length,
    pending:   reservations.filter(r => r.status === 'pending').length,
    revenue:   reservations.reduce((s, r) => s + parseFloat(r.f_price || 0), 0),
  }), [reservations]);

  const prevMonth = () => setViewDate(d => { const n = new Date(d); n.setMonth(n.getMonth() - 1); return n; });
  const nextMonth = () => setViewDate(d => { const n = new Date(d); n.setMonth(n.getMonth() + 1); return n; });

  // ── Loading / Error ────────────────────────────────────────
  if (loading) return (
    <div style={S.center}>
      <div style={S.spinner} />
      <p style={{ color: C.slate500, marginTop: 12, fontSize: 15 }}>Chargement du planning...</p>
    </div>
  );

  if (error) return (
    <div style={S.center}>
      <AlertCircle size={40} color={C.red} />
      <p style={{ color: C.slate500, margin: '10px 0' }}>{error}</p>
      <button style={S.btnPrimary} onClick={fetchAll}>Réessayer</button>
    </div>
  );

  // ── Render ─────────────────────────────────────────────────
  return (
    <div style={S.page}>
      <style>{`
        @keyframes sc-spin { to { transform: rotate(360deg); } }
        @keyframes sc-fade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .sc-card { animation: sc-fade .35s ease-out both; }
        .sc-day:hover { background: ${C.blueLt} !important; cursor: pointer; }
        .sc-badge:hover { opacity: .8; cursor: pointer; }
        .sc-row:hover { background: ${C.slate100} !important; }
        .sc-nav-btn:hover { background: ${C.slate100} !important; border-color: ${C.blue} !important; color: ${C.blue} !important; }
        .sc-filter-btn:hover { background: ${C.blueLt} !important; color: ${C.blue} !important; }
        .sc-ghost-btn:hover { background: ${C.slate200} !important; }
        @media (max-width: 960px) { .sc-main-grid { grid-template-columns: 1fr !important; } }
        @media (max-width: 680px) { .sc-kpi-grid { grid-template-columns: repeat(2,1fr) !important; } .sc-inner { padding: 14px !important; } }
      `}</style>

      <div style={S.inner} className="sc-inner">

        {/* ── Header ── */}
        <div style={S.header} className="sc-card">
          <div style={S.headerLeft}>
            <div style={S.iconBox}><Calendar size={22} /></div>
            <div>
              <h2 style={S.title}>Planning des réservations</h2>
              <p style={S.sub}>Calendrier & durées des séjours</p>
            </div>
          </div>
          <button style={S.btnGhost} className="sc-ghost-btn" onClick={fetchAll}>
            <RefreshCw size={14} /> Actualiser
          </button>
        </div>

        {/* ── KPI row ── */}
        <div style={S.kpiGrid} className="sc-kpi-grid sc-card">
          <KpiCard label="Total réservations" value={stats.total}     color={C.blue}  bg={C.blueLt}  icon={<Calendar size={20} />} />
          <KpiCard label="Confirmées"          value={stats.confirmed} color={C.green} bg={C.greenLt} icon={<CheckCircle size={20} />} />
          <KpiCard label="En attente"           value={stats.pending}   color={C.amber} bg={C.amberLt} icon={<Hourglass size={20} />} />
          <KpiCard
            label="Revenus totaux"
            value={`${Math.round(stats.revenue).toLocaleString('fr-TN')} TND`}
            color={C.blue} bg={C.blueLt} icon={<DollarSign size={20} />}
          />
        </div>

        {/* ── Filter tabs ── */}
        <div style={S.filterRow} className="sc-card">
          {[
            { key: 'all',       label: 'Toutes',      color: C.slate600, bg: C.slate100, icon: null },
            { key: 'confirmed', ...getCfg('confirmed') },
            { key: 'pending',   ...getCfg('pending') },
            { key: 'completed', ...getCfg('completed') },
            { key: 'cancelled', ...getCfg('cancelled') },
          ].map(({ key, label, color, bg, icon }) => {
            const isActive = filterStatus === key;
            return (
              <button
                key={key}
                className="sc-filter-btn"
                style={{ ...S.filterBtn, ...(isActive ? { background: bg, color, borderColor: color } : {}) }}
                onClick={() => setFilterStatus(key)}
              >
                {icon && <span style={{ display: 'flex' }}>{icon}</span>}
                {label}
                {key !== 'all' && (
                  <span style={{ background: isActive ? color : C.slate200, color: isActive ? '#fff' : C.slate500, borderRadius: 99, padding: '0 6px', fontSize: '0.72rem', fontWeight: 700, marginLeft: 2 }}>
                    {reservations.filter(r => r.status === key).length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Main grid: Calendar + Detail Panel ── */}
        <div style={S.mainGrid} className="sc-main-grid">

          {/* ─ Calendar ─ */}
          <div style={S.calCard} className="sc-card">
            {/* Month navigation */}
            <div style={S.calHeader}>
              <button style={S.navBtn} className="sc-nav-btn" onClick={prevMonth}>
                <ChevronLeft size={18} />
              </button>
              <span style={S.calTitle}>{MONTHS_FR[month]} {year}</span>
              <button style={S.navBtn} className="sc-nav-btn" onClick={nextMonth}>
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Day-of-week headers */}
            <div style={S.dayHeaderRow}>
              {DAYS_FR.map(d => (
                <div key={d} style={S.dayHeader}>{d}</div>
              ))}
            </div>

            {/* Calendar cells */}
            <div style={S.calGrid}>
              {days.map((day, i) => {
                const dayResas = getDayReservations(day);
                const isToday  = day && day.toDateString() === new Date().toDateString();
                return (
                  <div
                    key={i}
                    className={day ? 'sc-day' : ''}
                    style={{
                      ...S.calCell,
                      ...(isToday ? { background: C.blueLt, borderColor: C.blue } : {}),
                      ...(!day ? { background: 'transparent', border: 'none', boxShadow: 'none' } : {}),
                    }}
                  >
                    {day && (
                      <>
                        <span style={{ ...S.dayNum, ...(isToday ? { color: C.blue, fontWeight: 700 } : {}) }}>
                          {day.getDate()}
                        </span>
                        {dayResas.slice(0, 2).map(r => {
                          const cfg = getCfg(r.status);
                          return (
                            <div
                              key={r.id}
                              className="sc-badge"
                              style={{ ...S.calBadge, background: cfg.bg, color: cfg.color }}
                              onClick={() => setSelected(r)}
                            >
                              {r.service?.title?.slice(0, 13) || `#${r.id}`}
                            </div>
                          );
                        })}
                        {dayResas.length > 2 && (
                          <div style={S.moreBadge}>+{dayResas.length - 2}</div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div style={S.legend}>
              {Object.entries(STATUS).map(([k, v]) => (
                <div key={k} style={S.legendItem}>
                  <span style={{ ...S.legendDot, background: v.color }} />
                  {v.label}
                </div>
              ))}
            </div>
          </div>

          {/* ─ Detail Panel ─ */}
          <div style={S.detailPanel} className="sc-card">
            {selected ? (
              <>
                <div style={S.detailHeader}>
                  <span style={S.detailHeadTitle}>Détail réservation #{selected.id}</span>
                  <button style={S.closeBtn} onClick={() => setSelected(null)}><X size={15} /></button>
                </div>
                <DetailRow icon={<Home size={14} />}       label="Logement"   value={selected.service?.title || '—'} />
                <DetailRow icon={<MapPin size={14} />}     label="Lieu"       value={selected.service?.localisation || '—'} />
                <DetailRow icon={<User size={14} />}       label="Client"     value={selected.user?.name || '—'} />
                <DetailRow icon={<Clock size={14} />}      label="Début"      value={fmtDate(selected.startDate)} />
                <DetailRow icon={<Clock size={14} />}      label="Fin prévue" value={fmtDate(selected.endDate)} />
                <DetailRow icon={<Calendar size={14} />}   label="Durée"      value={`${selected.nb_mois} mois`} />
                <DetailRow icon={<DollarSign size={14} />} label="Montant"    value={`${parseFloat(selected.f_price || 0).toLocaleString('fr-TN')} TND`} />
                <div style={{ marginTop: 14 }}>
                  {(() => {
                    const cfg = getCfg(selected.status);
                    return (
                      <span style={{ ...S.statusBadge, background: cfg.bg, color: cfg.color }}>
                        {cfg.icon} {cfg.label}
                      </span>
                    );
                  })()}
                </div>
              </>
            ) : (
              <div style={S.emptyPanel}>
                <div style={S.emptyIconBox}><Calendar size={28} color={C.slate400} /></div>
                <p style={{ color: C.slate500, margin: '10px 0 4px', fontWeight: 600, fontSize: '0.92rem' }}>Aucune sélection</p>
                <p style={{ color: C.slate400, fontSize: '0.78rem', margin: 0, textAlign: 'center' }}>
                  Cliquez sur une réservation dans le calendrier pour voir les détails
                </p>
              </div>
            )}

            {/* This-month reservation list */}
            <div style={S.monthList}>
              <p style={S.monthListTitle}>
                {MONTHS_FR[month]} — {visibleReservations.length} réservation(s)
              </p>
              {visibleReservations.length === 0 ? (
                <p style={{ color: C.slate400, fontSize: '0.82rem', margin: 0 }}>
                  Aucune réservation ce mois
                </p>
              ) : (
                visibleReservations.slice(0, 9).map(r => {
                  const cfg = getCfg(r.status);
                  return (
                    <div
                      key={r.id}
                      className="sc-row"
                      style={{
                        ...S.monthItem,
                        ...(selected?.id === r.id ? { background: C.blueLt, borderColor: C.blue } : {}),
                      }}
                      onClick={() => setSelected(r)}
                    >
                      <div style={{ ...S.monthDot, background: cfg.color }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={S.monthItemTitle}>{r.service?.title || `Réservation #${r.id}`}</p>
                        <p style={S.monthItemSub}>{fmtDate(r.startDate)} → {fmtDate(r.endDate)}</p>
                      </div>
                      <span style={{ ...S.statusBadge, background: cfg.bg, color: cfg.color, fontSize: '0.72rem', padding: '3px 8px' }}>
                        {cfg.label}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* ── Full table ── */}
        <div style={S.tableCard} className="sc-card">
          <div style={S.tableHeader}>
            <p style={{ margin: 0, fontWeight: 700, color: C.slate800, fontSize: '0.95rem' }}>
              Toutes les réservations
            </p>
            <p style={{ margin: 0, fontSize: '0.8rem', color: C.slate500 }}>
              {reservations.filter(r => filterStatus === 'all' || r.status === filterStatus).length} enregistrement(s)
            </p>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={S.table}>
              <thead>
                <tr style={{ background: C.slate50 }}>
                  {['ID', 'Client', 'Logement', 'Lieu', 'Début', 'Durée', 'Fin prévue', 'Montant', 'Statut'].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reservations
                  .filter(r => filterStatus === 'all' || r.status === filterStatus)
                  .map((r, i) => {
                    const cfg = getCfg(r.status);
                    return (
                      <tr
                        key={r.id}
                        className="sc-row"
                        style={{ background: i % 2 === 0 ? C.white : C.slate50, cursor: 'pointer' }}
                        onClick={() => {
                          setSelected(r);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        <td style={S.td}><span style={S.idBadge}>#{r.id}</span></td>
                        <td style={S.td}>{r.user?.name || '—'}</td>
                        <td style={{ ...S.td, fontWeight: 600, color: C.slate700 }}>{r.service?.title || '—'}</td>
                        <td style={{ ...S.td, color: C.slate500, fontSize: '0.82rem' }}>{r.service?.localisation || '—'}</td>
                        <td style={S.td}>{fmtDate(r.startDate)}</td>
                        <td style={{ ...S.td, fontWeight: 600 }}>{r.nb_mois} mois</td>
                        <td style={S.td}>{fmtDate(r.endDate)}</td>
                        <td style={{ ...S.td, fontWeight: 600, color: C.blue }}>
                          {parseFloat(r.f_price || 0).toLocaleString('fr-TN')} TND
                        </td>
                        <td style={S.td}>
                          <span style={{ ...S.statusBadge, background: cfg.bg, color: cfg.color }}>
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

// ── Sub-components ─────────────────────────────────────────
function KpiCard({ label, value, color, bg, icon }) {
  return (
    <div style={{
      background: '#ffffff', borderRadius: 16, padding: '18px 20px',
      boxShadow: '0 1px 4px rgba(15,23,42,.07)',
      display: 'flex', alignItems: 'center', gap: 14,
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 12, background: bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color, flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <p style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: '#1e293b' }}>{value}</p>
        <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#64748b' }}>{label}</p>
      </div>
    </div>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      padding: '9px 0', borderBottom: '1px solid #f1f5f9',
    }}>
      <span style={{ color: '#94a3b8', marginTop: 1, flexShrink: 0 }}>{icon}</span>
      <span style={{ fontSize: '0.8rem', color: '#64748b', width: 78, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: '0.87rem', color: '#334155', fontWeight: 600 }}>{value}</span>
    </div>
  );
}

// ── Style object ───────────────────────────────────────────
const S = {
  page:     { background: '#f1f5f9', minHeight: '100%' },
  inner:    { padding: 28, maxWidth: 1400, margin: '0 auto' },
  center:   { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 340 },
  spinner:  { width: 36, height: 36, border: '3px solid #e2e8f0', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'sc-spin .7s linear infinite' },

  header:    { display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff', padding: '18px 24px', borderRadius: 18, boxShadow: '0 1px 4px rgba(15,23,42,.07)', marginBottom: 20 },
  headerLeft:{ display: 'flex', alignItems: 'center', gap: 14 },
  iconBox:   { width: 46, height: 46, borderRadius: 12, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' },
  title:     { margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#1e293b' },
  sub:       { margin: '2px 0 0', fontSize: '0.82rem', color: '#64748b' },
  btnGhost:  { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10, background: '#f1f5f9', color: '#475569', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', transition: 'background .15s' },
  btnPrimary:{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 10, background: '#3b82f6', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem' },

  kpiGrid:   { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 },
  filterRow: { display: 'flex', gap: 8, flexWrap: 'wrap', background: '#fff', padding: '14px 18px', borderRadius: 14, boxShadow: '0 1px 4px rgba(15,23,42,.07)', marginBottom: 22 },
  filterBtn: { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 14px', borderRadius: 8, background: '#f1f5f9', color: '#64748b', border: '1.5px solid transparent', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem', transition: 'all .15s' },

  mainGrid:  { display: 'grid', gridTemplateColumns: '1fr 320px', gap: 22, marginBottom: 22, alignItems: 'start' },

  calCard:   { background: '#fff', borderRadius: 18, boxShadow: '0 1px 4px rgba(15,23,42,.07)', padding: 22 },
  calHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  calTitle:  { fontWeight: 700, fontSize: '1.05rem', color: '#1e293b' },
  navBtn:    { width: 34, height: 34, borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', transition: 'all .15s' },

  dayHeaderRow: { display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, marginBottom: 6 },
  dayHeader: { textAlign: 'center', fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', padding: '4px 0' },
  calGrid:   { display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 },
  calCell:   { minHeight: 76, border: '1.5px solid #f1f5f9', borderRadius: 10, padding: '5px 6px', background: '#fafbfc', display: 'flex', flexDirection: 'column', gap: 2, transition: 'background .15s' },
  dayNum:    { fontSize: '0.8rem', color: '#475569', fontWeight: 500, lineHeight: 1 },
  calBadge:  { fontSize: '0.67rem', fontWeight: 600, borderRadius: 4, padding: '2px 5px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', transition: 'opacity .15s' },
  moreBadge: { fontSize: '0.65rem', color: '#94a3b8', paddingLeft: 3 },
  legend:    { display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 14, paddingTop: 12, borderTop: '1px solid #f1f5f9' },
  legendItem:{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.76rem', color: '#64748b' },
  legendDot: { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },

  detailPanel:   { background: '#fff', borderRadius: 18, boxShadow: '0 1px 4px rgba(15,23,42,.07)', padding: 20, display: 'flex', flexDirection: 'column' },
  detailHeader:  { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, paddingBottom: 12, borderBottom: '1.5px solid #f1f5f9' },
  detailHeadTitle:{ fontWeight: 700, color: '#1e293b', fontSize: '0.93rem' },
  closeBtn:      { width: 28, height: 28, borderRadius: 7, border: '1.5px solid #e2e8f0', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' },
  emptyPanel:    { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '26px 0 20px', borderBottom: '1px solid #f1f5f9' },
  emptyIconBox:  { width: 56, height: 56, borderRadius: 14, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  statusBadge:   { display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 6, fontSize: '0.8rem', fontWeight: 600 },

  monthList:      { marginTop: 20, display: 'flex', flexDirection: 'column', gap: 6 },
  monthListTitle: { fontWeight: 700, fontSize: '0.82rem', color: '#475569', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.04em' },
  monthItem:      { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 10, border: '1.5px solid #f1f5f9', cursor: 'pointer', transition: 'background .15s' },
  monthDot:       { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },
  monthItemTitle: { margin: 0, fontSize: '0.84rem', fontWeight: 600, color: '#1e293b', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' },
  monthItemSub:   { margin: '1px 0 0', fontSize: '0.72rem', color: '#94a3b8' },

  tableCard:    { background: '#fff', borderRadius: 18, boxShadow: '0 1px 4px rgba(15,23,42,.07)', overflow: 'hidden' },
  tableHeader:  { padding: '16px 22px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  table:        { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
  th:           { padding: '11px 14px', textAlign: 'left', fontSize: '0.73rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #f1f5f9', whiteSpace: 'nowrap' },
  td:           { padding: '12px 14px', color: '#334155', borderBottom: '1px solid #f8fafc' },
  idBadge:      { background: '#f1f5f9', color: '#475569', borderRadius: 6, padding: '3px 8px', fontWeight: 700, fontSize: '0.78rem' },
};
