import React, { useEffect, useState, useMemo } from "react";
import "../ListeClients/Clientlist.css";
import { httpGet, httpDelete } from "../../../common/http";
import { toast } from "@toast";
import {
  Building2,
  Search,
  RefreshCw,
  Eye,
  Trash2,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { useLanguage } from "../../../common/Language/LanguageContext";
import { resolveAvatarUrl } from "../../../common/Avatar/profileUtils";

const UserAvatar = ({ user, fallbackText }) => {
  const [imageError, setImageError] = useState(false);
  const profileImage = user.profileImageUrl || user.profile_image_url || "";
  const avatarUrl = !imageError ? profileImage || resolveAvatarUrl(user) : "";
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={user.name || fallbackText}
        className="client-avatar-image"
        onError={() => setImageError(true)}
      />
    );
  }
  return <span>{fallbackText}</span>;
};

const formatEmail = (email, t) => {
  if (!email)
    return {
      isFacebook: false,
      display: t("Non defini", "Not set", "غير محدد"),
    };
  if (email.includes("@facebook.placeholder")) {
    return {
      isFacebook: true,
      display: t(
        "Connecte via Facebook",
        "Connected via Facebook",
        "متصل عبر فيسبوك",
      ),
    };
  }
  return { isFacebook: false, display: email };
};

const PartnerList = () => {
  const { language, t } = useLanguage();
  const [Partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  /* ── Refresh manuel (bouton) ── */
  const fetchPartners = async () => {
    setLoading(true);
    try {
      const res = await httpGet("getPartners");
      const result = await res.json();
      if (result.status === true && result.data) {
        setPartners(result.data);
      } else {
        toast.error(
          t(
            "Erreur lors de la recuperation des partenaires",
            "Error while fetching partners",
            "حدث خطا اثناء جلب الشركاء",
          ),
        );
      }
    } catch (error) {
      console.error("Erreur lors du fetch des Partners:", error);
      toast.error(
        t(
          "Erreur de connexion au serveur",
          "Server connection error",
          "خطا في الاتصال بالخادم",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  /* ── Chargement initial (IIFE async dans useEffect) ── */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await httpGet("getPartners");
        const result = await res.json();
        if (!cancelled) {
          if (result.status === true && result.data) {
            setPartners(result.data);
          } else {
            toast.error(
              t(
                "Erreur lors de la recuperation des partenaires",
                "Error while fetching partners",
                "حدث خطا اثناء جلب الشركاء",
              ),
            );
          }
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Erreur lors du fetch des Partners:", error);
          toast.error(
            t(
              "Erreur de connexion au serveur",
              "Server connection error",
              "خطا في الاتصال بالخادم",
            ),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const deletePartner = async (id) => {
    if (
      window.confirm(
        t(
          "Etes-vous sur de vouloir supprimer ce partenaire ?",
          "Are you sure you want to delete this partner?",
          "هل انت متاكد من حذف هذا الشريك؟",
        ),
      )
    ) {
      try {
        const res = await httpDelete("users/" + id);
        const result = await res.json();
        if (result.status === true) {
          setPartners((prev) => prev.filter((Partner) => Partner.id !== id));
          toast.success(
            t(
              "Partenaire supprime avec succes !",
              "Partner deleted successfully!",
              "تم حذف الشريك بنجاح!",
            ),
          );
        } else {
          toast.error(
            result.message ||
              t(
                "Erreur lors de la suppression",
                "Error while deleting",
                "حدث خطا اثناء الحذف",
              ),
          );
        }
      } catch (error) {
        console.error("Erreur:", error);
        toast.error(
          t(
            "Erreur lors de la suppression du partenaire",
            "Error while deleting partner",
            "حدث خطا اثناء حذف الشريك",
          ),
        );
      }
    }
  };

  const filteredPartners = useMemo(() => {
    if (!searchTerm.trim()) return Partners;
    const term = searchTerm.toLowerCase();
    return Partners.filter(
      (Partner) =>
        Partner.name?.toLowerCase().includes(term) ||
        Partner.email?.toLowerCase().includes(term),
    );
  }, [searchTerm, Partners]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>
          {t(
            "Chargement des partenaires...",
            "Loading partners...",
            "جار تحميل الشركاء...",
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="client-list-container">
      <div className="client-header">
        <div className="header-left">
          <div className="header-icon">
            <Building2 size={22} />
          </div>
          <div className="header-title-group">
            <h2>
              {t("Liste des Partenaires", "Partners List", "قائمة الشركاء")}
            </h2>
            <p className="header-sub">
              {t(
                "Gestion et suivi des comptes partenaires",
                "Manage and monitor partner accounts",
                "ادارة ومتابعة حسابات الشركاء",
              )}
            </p>
          </div>
          <span className="client-count">
            {filteredPartners.length}{" "}
            {filteredPartners.length > 1
              ? t("partenaires", "partners", "شركاء")
              : t("partenaire", "partner", "شريك")}
          </span>
        </div>
        <div className="header-right">
          <div className="search-box">
            <input
              type="text"
              placeholder={t(
                "Rechercher par nom ou email...",
                "Search by name or email...",
                "ابحث بالاسم او البريد...",
              )}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search size={16} className="search-icon" />
          </div>
          <button className="btn-refresh" onClick={fetchPartners}>
            <RefreshCw size={15} />
            {t("Actualiser", "Refresh", "تحديث")}
          </button>
        </div>
      </div>

      <div className="stats-cards">
        <div
          className="stat-card"
          style={{ "--stat-accent": "linear-gradient(90deg,#0e7490,#06b6d4)" }}
        >
          <div
            className="stat-icon-box"
            style={{ background: "rgba(6,182,212,.1)", color: "#0e7490" }}
          >
            <Building2 size={24} />
          </div>
          <div className="stat-content">
            <h3>{Partners.length}</h3>
            <p>{t("Total Partenaires", "Total Partners", "اجمالي الشركاء")}</p>
          </div>
        </div>
        <div
          className="stat-card"
          style={{ "--stat-accent": "linear-gradient(90deg,#059669,#10b981)" }}
        >
          <div
            className="stat-icon-box"
            style={{ background: "rgba(16,185,129,.1)", color: "#10b981" }}
          >
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-content">
            <h3>{Partners.length}</h3>
            <p>
              {t("Partenaires Actifs", "Active Partners", "الشركاء النشطون")}
            </p>
          </div>
        </div>
        <div
          className="stat-card"
          style={{ "--stat-accent": "linear-gradient(90deg,#d97706,#f59e0b)" }}
        >
          <div
            className="stat-icon-box"
            style={{ background: "rgba(245,158,11,.1)", color: "#f59e0b" }}
          >
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <h3>
              {
                Partners.filter(
                  (c) =>
                    Math.ceil(
                      Math.abs(new Date() - new Date(c.created_at)) /
                        (1000 * 60 * 60 * 24),
                    ) <= 7,
                ).length
              }
            </h3>
            <p>{t("Nouveaux (7 jours)", "New (7 days)", "جدد (7 ايام)")}</p>
          </div>
        </div>
      </div>

      {filteredPartners.length > 0 ? (
        <div className="table-wrapper">
          <div className="table-wrapper-header">
            <div>
              <p className="table-wrapper-title">
                {t(
                  "Registre des partenaires",
                  "Partner registry",
                  "سجل الشركاء",
                )}
              </p>
              <p className="table-wrapper-sub">
                {filteredPartners.length} {t("enregistrement", "record", "سجل")}
                {filteredPartners.length > 1 ? "s" : ""}{" "}
                {t("trouve", "found", "تم العثور عليه")}
                {filteredPartners.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <table className="client-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>{t("Nom", "Name", "الاسم")}</th>
                <th>Email</th>
                <th>
                  {t(
                    "Date d'inscription",
                    "Registration date",
                    "تاريخ التسجيل",
                  )}
                </th>
                <th>{t("Actions", "Actions", "الاجراءات")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredPartners.map((partner, index) => (
                <tr
                  key={partner.id}
                  style={{ animationDelay: `${index * 0.04}s` }}
                >
                  <td>
                    <span className="client-id">#{partner.id}</span>
                  </td>
                  <td>
                    <div className="client-info">
                      <div className="client-avatar partner-avatar">
                        <UserAvatar
                          user={partner}
                          fallbackText={
                            partner.name
                              ? partner.name.charAt(0).toUpperCase()
                              : "P"
                          }
                        />
                      </div>
                      <span className="client-name">
                        {partner.name || t("Non defini", "Not set", "غير محدد")}
                      </span>
                    </div>
                  </td>
                  <td>
                    {(() => {
                      const emailInfo = formatEmail(partner.email, t);
                      if (emailInfo.isFacebook) {
                        return (
                          <span
                            className="client-email facebook-email"
                            title="Facebook"
                          >
                            <i
                              className="bi bi-facebook"
                              style={{ marginRight: 6, color: "#1877F2" }}
                            ></i>
                            {emailInfo.display}
                          </span>
                        );
                      }
                      return (
                        <a
                          href={`mailto:${partner.email}`}
                          className="client-email"
                        >
                          {emailInfo.display}
                        </a>
                      );
                    })()}
                  </td>
                  <td>
                    <span className="client-date">
                      {partner.created_at
                        ? new Date(partner.created_at).toLocaleDateString(
                            language === "ar"
                              ? "ar-TN"
                              : language === "en"
                                ? "en-US"
                                : "fr-FR",
                            { year: "numeric", month: "short", day: "numeric" },
                          )
                        : "N/A"}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-action btn-view"
                        title={t("Voir", "View", "عرض")}
                        onClick={() =>
                          toast.info(
                            `${t("Partenaire", "Partner", "شريك")} : ${partner.name} · ${partner.email}`,
                          )
                        }
                      >
                        <Eye size={13} /> {t("Voir", "View", "عرض")}
                      </button>
                      <button
                        className="btn-action btn-delete"
                        title={t("Supprimer", "Delete", "حذف")}
                        onClick={() => deletePartner(partner.id)}
                      >
                        <Trash2 size={13} /> {t("Supprimer", "Delete", "حذف")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon-box">
            <Building2 size={32} />
          </div>
          <h3>
            {t(
              "Aucun partenaire trouve",
              "No partner found",
              "لم يتم العثور على شريك",
            )}
          </h3>
          <p>
            {searchTerm
              ? `${t("Aucun resultat pour", "No result for", "لا نتائج لـ")} "${searchTerm}"`
              : t(
                  "Aucun partenaire enregistre pour le moment",
                  "No partner registered yet",
                  "لا يوجد شريك مسجل حاليا",
                )}
          </p>
        </div>
      )}
    </div>
  );
};

export default PartnerList;
