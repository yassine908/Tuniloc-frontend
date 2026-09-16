import React, { useState, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Authcontext } from "../../../authentication/Auth";
import {
  LayoutDashboard, Home, Calendar, Settings,
  ChevronLeft, ChevronRight, LogOut, PlusCircle, Users, Star,
} from "lucide-react";
import { useLanguage } from "../../../common/Language/LanguageContext";
import { getInitials, resolveAvatarUrl } from "../../../common/Avatar/profileUtils";

/* ── Inline styles: same dark theme as Admin sidebar ── */
const C = {
  bg:       'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
  border:   'rgba(255,255,255,0.06)',
  active:   'rgba(59,130,246,0.15)',
  activeIc: 'linear-gradient(135deg, #3b82f6, #2563eb)',
  hover:    'rgba(59,130,246,0.08)',
  muted:    '#64748b',
  sub:      '#94a3b8',
  text:     '#f1f5f9',
  blue:     '#3b82f6',
  red:      '#ef4444',
  redBg:    'rgba(239,68,68,0.12)',
};

const PartnerSidebar = () => {
  const navigate = useNavigate();
  const loc      = useLocation();
  const { user, logout } = useContext(Authcontext);
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path) =>
    loc.pathname === path || loc.pathname.startsWith(path + "/");

  const getName   = () => (user?.name || user?.username || t("Partenaire", "Partner", "شريك")).split(" ")[0];
  const initials  = getInitials(user?.name || user?.username || "P", "P");
  const avatarUrl = resolveAvatarUrl(user);

  const navGroups = [
    {
      label: t("Gestion", "Management", "الادارة"),
      items: [
        { label: t("Tableau de bord", "Dashboard",    "لوحة التحكم"), icon: LayoutDashboard, path: "/partner/partnerhomepage" },
        { label: t("Mes propriétés", "My properties", "عقاراتي"),     icon: Home,            path: "/partner/properties" },
        { label: t("Ajouter un bien","Add property",  "اضافة عقار"), icon: PlusCircle,      path: "/partner/listings/create" },
        { label: t("Réservations",   "Bookings",      "الحجوزات"),    icon: Calendar,        path: "/partner/reservations", badge: true },
        { label: t("Mes clients",    "My clients",    "عملائي"),         icon: Users,           path: "/partner/clients" },
        { label: t("Avis clients",   "Reviews",       "التقييمات"),       icon: Star,            path: "/partner/reviews" },
      ],
    },
    {
      label: t("Compte", "Account", "الحساب"),
      items: [
        { label: t("Paramètres", "Settings", "الاعدادات"), icon: Settings, path: "/partner/settings" },
      ],
    },
  ];

  const W = collapsed ? 76 : 262;

  return (
    <div style={{
      width: W, minWidth: W, background: C.bg, borderRight: `1px solid ${C.border}`,
      display: 'flex', flexDirection: 'column', position: 'sticky', top: 0,
      height: '100vh', flexShrink: 0, zIndex: 90, overflow: 'hidden',
      transition: 'width .32s cubic-bezier(.4,0,.2,1), min-width .32s cubic-bezier(.4,0,.2,1)',
      boxShadow: '4px 0 24px rgba(0,0,0,0.25)',
    }}>
      <style>{`
        .ps-item:hover { background: ${C.hover} !important; transform: translateX(3px); }
        .ps-item:hover .ps-item-ic { background: rgba(59,130,246,0.12) !important; }
        .ps-toggle:hover { background: rgba(59,130,246,0.12) !important; border-color: rgba(59,130,246,0.3) !important; color: ${C.blue} !important; transform: scale(1.05); }
        .ps-logout:hover { background: rgba(239,68,68,0.2) !important; transform: scale(1.1) rotate(5deg); }
        @keyframes ps-pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.2)} }
        @keyframes ps-slidein { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:translateX(0)} }
      `}</style>

      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '1.25rem 1rem', borderBottom: `1px solid ${C.border}`,
        minHeight: 66, position: 'relative',
      }}>
        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', cursor: 'pointer' }}
            onClick={() => navigate('/partner/partnerhomepage')}>
            {/* Partner icon */}
            <div style={{
              width: 40, height: 40, borderRadius: 11, flexShrink: 0,
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(59,130,246,0.35)',
            }}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 800, fontSize: '.95rem', background: 'linear-gradient(135deg,#3b82f6,#60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-.3px' }}>
                {t("Partenaire", "Partner", "شريك")}
              </p>
              <p style={{ margin: 0, fontSize: '.7rem', color: C.muted, fontWeight: 600, letterSpacing: '.4px' }}>TuniLoc</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div style={{
            width: 40, height: 40, borderRadius: 11, margin: '0 auto',
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(59,130,246,0.35)', cursor: 'pointer',
          }} onClick={() => navigate('/partner/partnerhomepage')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
        )}

        {/* Collapse button */}
        <button
          className="ps-toggle"
          onClick={() => setCollapsed(v => !v)}
          style={{
            position: collapsed ? 'static' : 'absolute',
            right: collapsed ? undefined : '-13px',
            width: 26, height: 26, borderRadius: '50%',
            background: '#1e293b', border: `1.5px solid ${C.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: C.sub, cursor: 'pointer', zIndex: 10,
            boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
            transition: 'all .25s', flexShrink: 0,
          }}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, padding: '.875rem 0', overflowY: 'auto', overflowX: 'hidden' }}>
        {navGroups.map((group) => (
          <div key={group.label} style={{ marginBottom: '.25rem' }}>
            {!collapsed && (
              <p style={{
                fontSize: '.6rem', fontWeight: 800, textTransform: 'uppercase',
                letterSpacing: '1.1px', color: C.muted, padding: '.5rem 1.5rem .25rem',
                margin: 0, whiteSpace: 'nowrap',
              }}>
                {group.label}
              </p>
            )}
            {group.items.map((item) => {
              const active = isActive(item.path);
              const Icon   = item.icon;
              return (
                <button
                  key={item.path}
                  className="ps-item"
                  onClick={() => navigate(item.path)}
                  title={collapsed ? item.label : undefined}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '.875rem',
                    width: `calc(100% - 1rem)`, margin: '2px .5rem',
                    padding: '.75rem .875rem', background: active ? C.active : 'none',
                    border: 'none', borderRadius: 12, cursor: 'pointer',
                    textAlign: 'left', position: 'relative', overflow: 'hidden',
                    transition: 'all .25s cubic-bezier(.4,0,.2,1)',
                    borderLeft: active ? `3px solid ${C.blue}` : '3px solid transparent',
                    animation: 'ps-slidein .35s ease-out both',
                  }}
                >
                  <div
                    className="ps-item-ic"
                    style={{
                      width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: active ? C.activeIc : 'rgba(255,255,255,0.05)',
                      boxShadow: active ? '0 4px 12px rgba(59,130,246,0.3)' : 'none',
                      transition: 'all .25s',
                    }}
                  >
                    <Icon size={18} color={active ? '#fff' : C.sub} />
                  </div>
                  {!collapsed && (
                    <>
                      <span style={{ flex: 1, fontSize: '.875rem', fontWeight: active ? 700 : 500, color: active ? C.text : C.sub, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.label}
                      </span>
                      {item.badge ? (
                        <span style={{ background: 'rgba(59,130,246,0.2)', color: C.blue, fontSize: '.63rem', fontWeight: 700, padding: '2px 8px', borderRadius: 20 }}>
                          •
                        </span>
                      ) : active ? (
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: C.blue, flexShrink: 0, animation: 'ps-pulse 2s infinite', boxShadow: `0 0 8px ${C.blue}` }} />
                      ) : null}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* ── Divider ── */}
      <div style={{ height: 1, background: C.border, margin: '0 1rem' }} />

      {/* ── Footer / User ── */}
      <div style={{ padding: '.875rem .75rem' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '.75rem',
          padding: '.75rem', background: 'rgba(255,255,255,0.03)',
          borderRadius: 12, overflow: 'hidden',
        }}>
          {/* Avatar */}
          <div style={{
            width: 40, height: 40, borderRadius: 11, flexShrink: 0,
            background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 800, fontSize: '.875rem', color: '#fff',
            boxShadow: '0 4px 12px rgba(59,130,246,0.3)',
            position: 'relative',
          }}>
            {avatarUrl
              ? <img src={avatarUrl} alt={getName()} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
              : <span>{initials}</span>}
            {/* Online dot */}
            <span style={{ position: 'absolute', bottom: -2, right: -2, width: 12, height: 12, borderRadius: '50%', background: '#10b981', border: '2.5px solid #0f172a' }} />
          </div>

          {!collapsed && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: '.84rem', color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {getName()}
              </p>
              <p style={{ margin: '1px 0 0', fontSize: '.7rem', color: C.muted, fontWeight: 600 }}>
                {t("Partenaire", "Partner", "شريك")}
              </p>
            </div>
          )}

          {/* Logout */}
          <button
            className="ps-logout"
            onClick={() => { logout(); navigate("/auth/signin"); }}
            title={t("Déconnexion", "Sign out", "تسجيل الخروج")}
            style={{
              width: 32, height: 32, flexShrink: 0, borderRadius: 9,
              background: C.redBg, border: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: C.red, cursor: 'pointer', transition: 'all .25s',
            }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PartnerSidebar;
