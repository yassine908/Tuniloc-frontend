import React, { useState, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Authcontext } from "../authentication/Auth";
import {
  LayoutDashboard,
  Home,
  Calendar,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  PlusCircle,
  FileText,
} from "lucide-react";
import "../../css/ClientInterface/Clientsidebar.css";

const PartnerSidebar = () => {
  const navigate = useNavigate();
  const loc      = useLocation();
  const { user, logout } = useContext(Authcontext);
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path) =>
    loc.pathname === path || loc.pathname.startsWith(path + "/");

  const getName    = () => (user?.name || user?.username || "Partenaire").split(" ")[0];
  const getInitials = () => (user?.name || user?.username || "P").slice(0, 2).toUpperCase();

  const navGroups = [
    {
      label: "Gestion",
      items: [
        { label: "Tableau de bord",   icon: LayoutDashboard, path: "/partner/partnerhomepage" },
        { label: "Mes Propriétés",    icon: Home,            path: "/partner/properties"       },
        { label: "Ajouter un bien",   icon: PlusCircle,      path: "/partner/listings/create"  },
        { label: "Réservations",      icon: Calendar,        path: "/partner/reservations", badge: 5 },
      ],
    },
    {
      label: "Analytics",
      items: [
        { label: "Statistiques", icon: BarChart3, path: "/partner/analytics" },
        { label: "Rapports",     icon: FileText,  path: "/partner/reports"   },
      ],
    },
    {
      label: "Compte",
      items: [
        { label: "Paramètres", icon: Settings, path: "/Partner/settings" },
      ],
    },
  ];

  return (
    <div className={`tl-sidebar${collapsed ? " tl-sidebar--collapsed" : ""}`}>

      {/* ── Toggle ── */}
      <button
        className="tl-sidebar__toggle"
        onClick={() => setCollapsed((v) => !v)}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      {/* ── Logo ── */}
      <div
        className="tl-sidebar__logo"
        onClick={() => navigate("/partner/partnerhomepage")}
      >
        <div className="tl-sidebar__logo-icon">🏠</div>
        {!collapsed && <span className="tl-sidebar__logo-text">TuniLoc</span>}
      </div>

      {/* ── Navigation ── */}
      <nav className="tl-sidebar__nav">
        {navGroups.map((group) => (
          <div key={group.label} className="tl-sidebar__group">
            {!collapsed && (
              <p className="tl-sidebar__group-label">{group.label}</p>
            )}
            {group.items.map((item) => {
              const active = isActive(item.path);
              const Icon   = item.icon;
              return (
                <button
                  key={item.path}
                  className={`tl-sidebar__item${active ? " tl-sidebar__item--active" : ""}`}
                  onClick={() => navigate(item.path)}
                  title={collapsed ? item.label : undefined}
                >
                  <span className={`tl-sidebar__item-icon${active ? " tl-sidebar__item-icon--active" : ""}`}>
                    <Icon size={18} />
                  </span>
                  {!collapsed && (
                    <>
                      <span className="tl-sidebar__item-label">{item.label}</span>
                      {item.badge ? (
                        <span
                          className="tl-badge"
                          style={{ background: "var(--c-blue-bg)", color: "var(--c-blue)", fontSize: ".63rem", padding: ".15rem .6rem" }}
                        >
                          {item.badge}
                        </span>
                      ) : active ? (
                        <span className="tl-sidebar__item-dot" />
                      ) : null}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* ── Footer ── */}
      <div className="tl-sidebar__footer">
        <div className="tl-sidebar__user">
          <div className="tl-avatar tl-avatar--sm" style={{ border: "2px solid var(--c-border2)" }}>
            {getInitials()}
          </div>
          {!collapsed && (
            <div className="tl-sidebar__user-info">
              <p className="tl-sidebar__user-name">{getName()}</p>
              <p className="tl-sidebar__user-role">Partenaire</p>
            </div>
          )}
          <button
            className="tl-sidebar__logout"
            title="Déconnexion"
            onClick={() => { logout(); navigate("/auth/signin"); }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PartnerSidebar;



