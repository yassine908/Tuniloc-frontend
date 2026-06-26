import React, { useEffect, useState } from 'react';
import './Clientlist.css';
import { apiUrl, token } from '../../../common/http';
import { toast } from '@toast';
import { Users, Search, RefreshCw, Eye, Trash2, UserCheck, UserPlus } from 'lucide-react';
import { useLanguage } from '../../../common/Language/LanguageContext';
import { resolveAvatarUrl } from '../../../common/Avatar/profileUtils';

const UserAvatar = ({ user, fallbackText }) => {
  const [imageError, setImageError] = useState(false);

  const profileImage = user.profileImageUrl || user.profile_image_url || '';
  const avatarUrl = !imageError
    ? (profileImage || resolveAvatarUrl(user))
    : '';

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
  if (!email) return t('Non defini', 'Not set', 'غير محدد');
  if (email.includes('@facebook.placeholder')) {
    return { isFacebook: true, display: t('Connecte via Facebook', 'Connected via Facebook', 'متصل عبر فيسبوك') };
  }
  return { isFacebook: false, display: email };
};

const ClientList = () => {
  const { language, t } = useLanguage();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchClients = async () => {
    try {
      setLoading(true);
      const res = await fetch(apiUrl + "getClients", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": "Bearer " + token(),
        }
      });

      const result = await res.json();

      if (result.status === true && result.data) {
        setClients(result.data);
      } else {
        toast.error(t("Erreur lors de la recuperation des clients", "Error while fetching clients", "حدث خطا اثناء جلب العملاء"));
      }
    } catch (error) {
      console.error("Erreur lors du fetch des clients:", error);
      toast.error(t("Erreur de connexion au serveur", "Server connection error", "خطا في الاتصال بالخادم"));
    } finally {
      setLoading(false);
    }
  };

  const deleteClient = async (id) => {
    if (window.confirm(t("Etes-vous sur de vouloir supprimer ce client ?", "Are you sure you want to delete this client?", "هل انت متاكد من حذف هذا العميل؟"))) {
      try {
        const res = await fetch(apiUrl + "users/" + id, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": "Bearer " + token(),
          }
        });

        const result = await res.json();

        if (result.status === true) {
          const updatedClients = clients.filter(client => client.id !== id);
          setClients(updatedClients);
          toast.success(t("Client supprime avec succes !", "Client deleted successfully!", "تم حذف العميل بنجاح!"));
        } else {
          toast.error(result.message || t("Erreur lors de la suppression", "Error while deleting", "حدث خطا اثناء الحذف"));
        }
      } catch (error) {
        console.error("Erreur:", error);
        toast.error(t("Erreur lors de la suppression du client", "Error while deleting client", "حدث خطا اثناء حذف العميل"));
      }
    }
  };

  useEffect(() => { fetchClients(); // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: fetch on mount only
  }, []);

  const filteredClients = clients.filter(client =>
    client.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>{t('Chargement des clients...', 'Loading clients...', 'جار تحميل العملاء...')}</p>
      </div>
    );
  }

  return (
    <div className="client-list-container">
      {/* ── Header ── */}
      <div className="client-header">
        <div className="header-left">
          <div className="header-icon"><Users size={22} /></div>
          <div className="header-title-group">
            <h2>{t('Liste des Clients', 'Clients List', 'قائمة العملاء')}</h2>
            <p className="header-sub">{t('Gestion et suivi des comptes clients', 'Manage and monitor client accounts', 'ادارة ومتابعة حسابات العملاء')}</p>
          </div>
          <span className="client-count">
            {filteredClients.length} {filteredClients.length > 1 ? t('clients', 'clients', 'عملاء') : t('client', 'client', 'عميل')}
          </span>
        </div>
        <div className="header-right">
          <div className="search-box">
            <input
              type="text"
              placeholder={t('Rechercher par nom ou email...', 'Search by name or email...', 'ابحث بالاسم او البريد...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search size={16} className="search-icon" />
          </div>
          <button className="btn-refresh" onClick={fetchClients}>
            <RefreshCw size={15} />
            {t('Actualiser', 'Refresh', 'تحديث')}
          </button>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="stats-cards">
        <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(90deg,#1d4ed8,#3b82f6)' }}>
          <div className="stat-icon-box" style={{ background: 'rgba(37,99,235,.1)', color: '#2563eb' }}>
            <Users size={24} />
          </div>
          <div className="stat-content">
            <h3>{clients.length}</h3>
            <p>{t('Total Clients', 'Total Clients', 'اجمالي العملاء')}</p>
          </div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(90deg,#059669,#10b981)' }}>
          <div className="stat-icon-box" style={{ background: 'rgba(16,185,129,.1)', color: '#10b981' }}>
            <UserCheck size={24} />
          </div>
          <div className="stat-content">
            <h3>{clients.length}</h3>
            <p>{t('Clients Actifs', 'Active Clients', 'العملاء النشطون')}</p>
          </div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(90deg,#d97706,#f59e0b)' }}>
          <div className="stat-icon-box" style={{ background: 'rgba(245,158,11,.1)', color: '#f59e0b' }}>
            <UserPlus size={24} />
          </div>
          <div className="stat-content">
            <h3>
              {clients.filter(c => {
                const diffDays = Math.ceil(Math.abs(new Date() - new Date(c.created_at)) / (1000 * 60 * 60 * 24));
                return diffDays <= 7;
              }).length}
            </h3>
            <p>{t('Nouveaux (7 jours)', 'New (7 days)', 'جدد (7 ايام)')}</p>
          </div>
        </div>
      </div>

      {/* ── Tableau ── */}
      {filteredClients.length > 0 ? (
        <div className="table-wrapper">
          <div className="table-wrapper-header">
            <div>
              <p className="table-wrapper-title">{t('Registre des clients', 'Client registry', 'سجل العملاء')}</p>
              <p className="table-wrapper-sub">
                {filteredClients.length} {t('enregistrement', 'record', 'سجل')}{filteredClients.length > 1 ? 's' : ''} {t('trouve', 'found', 'تم العثور عليه')}{filteredClients.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <table className="client-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>{t('Nom', 'Name', 'الاسم')}</th>
                <th>Email</th>
                <th>{t("Date d'inscription", 'Registration date', 'تاريخ التسجيل')}</th>
                <th>{t('Actions', 'Actions', 'الاجراءات')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client, index) => (
                <tr key={client.id} style={{ animationDelay: `${index * 0.04}s` }}>
                  <td><span className="client-id">#{client.id}</span></td>
                  <td>
                    <div className="client-info">
                      <div className="client-avatar">
                        <UserAvatar
                          user={client}
                          fallbackText={client.name ? client.name.charAt(0).toUpperCase() : 'U'}
                        />
                      </div>
                      <span className="client-name">{client.name || t('Non defini', 'Not set', 'غير محدد')}</span>
                    </div>
                  </td>
                  <td>
                    {(() => {
                      const emailInfo = formatEmail(client.email, t);
                      if (emailInfo.isFacebook) {
                        return <span className="client-email facebook-email" title="Facebook"><i className="bi bi-facebook" style={{ marginRight: 6, color: '#1877F2' }}></i>{emailInfo.display}</span>;
                      }
                      return <a href={`mailto:${client.email}`} className="client-email">{emailInfo.display}</a>;
                    })()}
                  </td>
                  <td>
                    <span className="client-date">
                      {client.created_at
                        ? new Date(client.created_at).toLocaleDateString(language === 'ar' ? 'ar-TN' : language === 'en' ? 'en-US' : 'fr-FR', { year: 'numeric', month: 'short', day: 'numeric' })
                        : 'N/A'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-action btn-view"
                        title={t('Voir', 'View', 'عرض')}
                        onClick={() => toast.info(`${t('Client', 'Client', 'عميل')} : ${client.name} · ${client.email}`)}
                      >
                        <Eye size={13} /> {t('Voir', 'View', 'عرض')}
                      </button>
                      <button
                        className="btn-action btn-delete"
                        title={t('Supprimer', 'Delete', 'حذف')}
                        onClick={() => deleteClient(client.id)}
                      >
                        <Trash2 size={13} /> {t('Supprimer', 'Delete', 'حذف')}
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
          <div className="empty-icon-box"><Users size={32} /></div>
          <h3>{t('Aucun client trouve', 'No client found', 'لم يتم العثور على عميل')}</h3>
          <p>
            {searchTerm
              ? `${t('Aucun resultat pour', 'No result for', 'لا نتائج لـ')} "${searchTerm}"`
              : t('Aucun client enregistre pour le moment', 'No client registered yet', 'لا يوجد عميل مسجل حاليا')}
          </p>
        </div>
      )}
    </div>
  );
};

export default ClientList;