import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { apiUrl, token } from '../../common/http';
import { toast } from 'react-toastify';
import {
  Star, Plus, Edit2, Power, PowerOff, RefreshCw, Search, X, Grid3x3, Tag, Trash2
} from 'lucide-react';
import '../../../css/adminInetrface/AmenitiesAdmin.css';

/* ─── Inline Styles ─────────────────────────────────────────────────────── */
const S = {
  wrap: {
    padding: '2rem',
    background: '#f0f4ff',
    minHeight: '100vh',
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
  },

  /* Header */
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
    padding: '1.25rem 1.75rem',
    background: '#fff',
    borderRadius: 20,
    boxShadow: '0 2px 20px rgba(30,60,180,.07)',
    border: '1px solid #e8eeff',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '1rem' },
  headerIcon: {
    width: 46,
    height: 46,
    background: 'linear-gradient(135deg,#1a3fc4 0%,#4f7dff 100%)',
    borderRadius: 14,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    boxShadow: '0 6px 18px rgba(26,63,196,.30)',
    flexShrink: 0,
  },
  headerTitle: {
    margin: 0,
    fontSize: '1.4rem',
    fontWeight: 800,
    color: '#0d1b6e',
    letterSpacing: '-.5px'
  },
  headerSub: {
    margin: 0,
    fontSize: '.85rem',
    color: '#7b8ab8',
    fontWeight: 500,
    marginTop: '0.25rem'
  },
  countBadge: {
    background: 'linear-gradient(135deg,#1a3fc4,#4f7dff)',
    color: '#fff',
    padding: '.3rem 1rem',
    borderRadius: 99,
    fontSize: '.72rem',
    fontWeight: 800,
    boxShadow: '0 3px 12px rgba(79,125,255,.25)',
    whiteSpace: 'nowrap',
  },
  headerRight: { display: 'flex', gap: '.75rem', flexWrap: 'wrap' },
  btnRefresh: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '.4rem',
    padding: '.6rem 1rem',
    border: '1.5px solid #d8e0ff',
    borderRadius: 12,
    background: '#fff',
    color: '#4f7dff',
    fontSize: '.82rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all .2s',
    fontFamily: 'inherit',
  },
  btnCreate: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '.5rem',
    padding: '.6rem 1.2rem',
    background: 'linear-gradient(135deg,#1a3fc4,#4f7dff)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontWeight: 700,
    fontSize: '.82rem',
    boxShadow: '0 4px 14px rgba(79,125,255,.30)',
    transition: 'all .2s',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },

  /* Search */
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    padding: '.75rem 1.25rem',
    background: '#eef2ff',
    border: '1px solid #c7d2fe',
    borderRadius: 12,
    marginBottom: '1.25rem',
    gap: '.875rem',
  },
  searchInput: {
    flex: 1,
    border: 'none',
    background: 'transparent',
    outline: 'none',
    fontSize: '.88rem',
    color: '#1e293b',
    fontWeight: 500,
  },
  clearBtn: {
    background: 'none',
    border: 'none',
    color: '#64748b',
    cursor: 'pointer',
    padding: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    transition: 'color .2s',
  },

  /* Table */
  tableCard: {
    background: '#fff',
    borderRadius: 20,
    boxShadow: '0 2px 20px rgba(30,60,180,.07)',
    border: '1px solid #e8eeff',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  thead: {
    background: 'linear-gradient(135deg,#1a3fc4 0%,#4f7dff 100%)',
    color: '#fff',
  },
  th: {
    padding: '1rem 1.25rem',
    textAlign: 'left',
    fontSize: '.82rem',
    fontWeight: 700,
    letterSpacing: '.5px',
    textTransform: 'uppercase',
  },
  td: {
    padding: '1rem 1.25rem',
    fontSize: '.9rem',
    color: '#334155',
    borderBottom: '1px solid #f1f5f9',
  },
  tr: {
    transition: 'background .15s',
  },
  iconCell: {
    fontSize: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  iconPreview: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
    color: '#1d4ed8',
    fontSize: '1.25rem',
  },
  badge: {
    padding: '.3rem .75rem',
    borderRadius: 8,
    fontSize: '.75rem',
    fontWeight: 700,
    display: 'inline-block',
  },
  badgeActive: {
    background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
    color: '#065f46',
  },
  badgeInactive: {
    background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
    color: '#991b1b',
  },
  actionBtns: {
    display: 'flex',
    gap: '.5rem',
  },
  btnEdit: {
    padding: '.5rem .85rem',
    background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
    color: '#1d4ed8',
    border: 'none',
    borderRadius: 10,
    fontSize: '.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '.35rem',
    transition: 'all .2s',
  },
  btnToggle: {
    padding: '.5rem .85rem',
    background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    color: '#15803d',
    border: 'none',
    borderRadius: 10,
    fontSize: '.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '.35rem',
    transition: 'all .2s',
  },
  btnDeactivate: {
    padding: '.5rem .85rem',
    background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
    color: '#dc2626',
    border: 'none',
    borderRadius: 10,
    fontSize: '.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '.35rem',
    transition: 'all .2s',
  },
  btnDelete: {
    padding: '.5rem .85rem',
    background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    fontSize: '.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '.35rem',
    transition: 'all .2s',
    boxShadow: '0 2px 8px rgba(220,38,38,.25)',
  },

  /* Modal */
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(15, 23, 42, 0.7)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: '1rem',
  },
  modal: {
    background: '#fff',
    borderRadius: 20,
    width: '100%',
    maxWidth: '600px',
    maxHeight: '90vh',
    overflow: 'hidden',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    display: 'flex',
    flexDirection: 'column',
  },
  modalHeader: {
    padding: '1.5rem 2rem',
    borderBottom: '1px solid #f1f5f9',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
  },
  modalTitle: {
    margin: 0,
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#0d1b6e',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  modalClose: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#64748b',
    padding: '0.5rem',
    display: 'flex',
    alignItems: 'center',
    borderRadius: '8px',
    transition: 'all .2s',
  },
  modalBody: {
    padding: '2rem',
    overflowY: 'auto',
  },
  formGroup: {
    marginBottom: '1.5rem',
  },
  label: {
    display: 'block',
    fontSize: '.875rem',
    fontWeight: 700,
    color: '#475569',
    marginBottom: '.5rem',
    letterSpacing: '.3px',
  },
  input: {
    width: '100%',
    padding: '.75rem 1rem',
    border: '1.5px solid #e2e8f0',
    borderRadius: 12,
    fontSize: '.9rem',
    color: '#1e293b',
    background: '#f8fafc',
    transition: 'all .2s',
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  select: {
    width: '100%',
    padding: '.75rem 1rem',
    border: '1.5px solid #e2e8f0',
    borderRadius: 12,
    fontSize: '.9rem',
    color: '#1e293b',
    background: '#f8fafc',
    transition: 'all .2s',
    outline: 'none',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  iconPreviewBox: {
    marginTop: '1rem',
    padding: '1.5rem',
    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
    borderRadius: 12,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.75rem',
    border: '1px solid #e2e8f0',
  },
  iconPreviewLarge: {
    fontSize: '3rem',
    color: '#1d4ed8',
  },
  iconPreviewLabel: {
    fontSize: '.8rem',
    color: '#64748b',
    fontWeight: 600,
  },
  toggleContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  toggleSwitch: {
    position: 'relative',
    width: '52px',
    height: '28px',
    background: '#cbd5e1',
    borderRadius: '14px',
    cursor: 'pointer',
    transition: 'background .3s',
  },
  toggleSwitchActive: {
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  },
  toggleKnob: {
    position: 'absolute',
    top: '3px',
    left: '3px',
    width: '22px',
    height: '22px',
    background: '#fff',
    borderRadius: '50%',
    transition: 'transform .3s',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
  },
  toggleKnobActive: {
    transform: 'translateX(24px)',
  },
  toggleLabel: {
    fontSize: '.9rem',
    fontWeight: 600,
    color: '#475569',
  },
  modalFooter: {
    padding: '1.25rem 2rem',
    borderTop: '1px solid #f1f5f9',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '.75rem',
    background: '#f8fafc',
  },
  btnCancel: {
    padding: '.75rem 1.5rem',
    background: '#f1f5f9',
    color: '#475569',
    border: 'none',
    borderRadius: 12,
    fontSize: '.9rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all .2s',
    fontFamily: 'inherit',
  },
  btnSave: {
    padding: '.75rem 1.5rem',
    background: 'linear-gradient(135deg,#1a3fc4,#4f7dff)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontSize: '.9rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all .2s',
    boxShadow: '0 4px 14px rgba(79,125,255,.30)',
    fontFamily: 'inherit',
  },
  emptyState: {
    padding: '4rem 2rem',
    textAlign: 'center',
    color: '#94a3b8',
  },
  emptyIcon: {
    fontSize: '4rem',
    marginBottom: '1rem',
    opacity: 0.5,
  },
  emptyText: {
    fontSize: '1rem',
    fontWeight: 600,
  },
  categoryBadge: {
    padding: '.25rem .65rem',
    borderRadius: 6,
    fontSize: '.75rem',
    fontWeight: 600,
    background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
    color: '#92400e',
    display: 'inline-block',
  },
  newCategoryInput: {
    marginTop: '0.75rem',
    padding: '.65rem .9rem',
    border: '1.5px solid #e2e8f0',
    borderRadius: 10,
    fontSize: '.85rem',
    width: '100%',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  hint: {
    fontSize: '.8rem',
    color: '#94a3b8',
    marginTop: '.5rem',
    fontStyle: 'italic',
  },
  loader: {
    textAlign: 'center',
    padding: '2rem',
    color: '#64748b',
  },
};

const AmenitiesAdmin = () => {
  const [amenities, setAmenities] = useState([]);
  const [filteredAmenities, setFilteredAmenities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentAmenity, setCurrentAmenity] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    icon: '',
    category: '',
    is_active: true,
  });
  const [newCategory, setNewCategory] = useState('');

  // Load amenities
const loadAmenities = async () => {
  try {
    setLoading(true);
    const response = await axios.get(`${apiUrl}admin/amenities`, {
      headers: { Authorization: `Bearer ${token()}` },
    });

    // Ton controller retourne { status, data: { current_page, data: [...], total } }
    const paginator = response.data.data;          // objet paginator Laravel
    const amenitiesArray = paginator?.data ?? [];  // le vrai tableau

    setAmenities(amenitiesArray);
    setFilteredAmenities(amenitiesArray);

    const uniqueCategories = [
      ...new Set(amenitiesArray.map(a => a.category).filter(Boolean))
    ];
    setCategories(uniqueCategories);

  } catch (error) {
    toast.error('Erreur lors du chargement des équipements');
  } finally {
    setLoading(false);
  }
};
  useEffect(() => {
    loadAmenities();
  }, []);

  // Search filter
  useEffect(() => {
    // Ensure amenities is an array before filtering
    const amenitiesArray = Array.isArray(amenities) ? amenities : [];

    if (!searchQuery.trim()) {
      setFilteredAmenities(amenitiesArray);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = amenitiesArray.filter(
        a =>
          a.name.toLowerCase().includes(query) ||
          (a.category && a.category.toLowerCase().includes(query))
      );
      setFilteredAmenities(filtered);
    }
  }, [searchQuery, amenities]);

  // Open modal for create
  const handleCreate = () => {
    setIsEditing(false);
    setCurrentAmenity(null);
    setFormData({
      name: '',
      icon: '',
      category: '',
      is_active: true,
    });
    setNewCategory('');
    setShowModal(true);
  };

  // Open modal for edit
  const handleEdit = (amenity) => {
    setIsEditing(true);
    setCurrentAmenity(amenity);
    setFormData({
      name: amenity.name,
      icon: amenity.icon,
      category: amenity.category || '',
      is_active: amenity.is_active,
    });
    setNewCategory('');
    setShowModal(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setCurrentAmenity(null);
    setFormData({
      name: '',
      icon: '',
      category: '',
      is_active: true,
    });
    setNewCategory('');
  };

  // Handle form change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Toggle active status
  const handleToggleActive = async (amenity) => {
    try {
      await axios.put(
        `${apiUrl}admin/amenities/${amenity.id}`,
        {
          name: amenity.name,
          icon: amenity.icon,
          category: amenity.category,
          is_active: !amenity.is_active
        },
        { headers: { Authorization: `Bearer ${token()}` } }
      );

      toast.success(
        amenity.is_active
          ? 'Équipement désactivé avec succès'
          : 'Équipement activé avec succès'
      );
      loadAmenities();
    } catch (error) {
      console.error('Error toggling amenity status:', error);
      console.error('Error details:', error.response);
      toast.error('Erreur lors de la modification du statut');
    }
  };

  // Delete amenity permanently
  const handleDelete = async (amenity) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer définitivement "${amenity.name}" ?\n\nCette action est irréversible et supprimera également l'équipement de toutes les annonces associées.`)) {
      return;
    }

    try {
      await axios.delete(
        `${apiUrl}admin/amenities/${amenity.id}/force`,
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      toast.success('Équipement supprimé définitivement');
      loadAmenities();
    } catch (error) {
      console.error('Error deleting amenity:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      toast.error('Le nom est requis');
      return;
    }
    if (!formData.icon.trim()) {
      toast.error('L\'icône est requise');
      return;
    }

    // Use new category if provided
    const finalCategory = newCategory.trim() || formData.category;

    const payload = {
      name: formData.name.trim(),
      icon: formData.icon.trim(),
      category: finalCategory,
      is_active: formData.is_active,
    };

    try {
      if (isEditing && currentAmenity) {
        // Update
        await axios.put(
          `${apiUrl}admin/amenities/${currentAmenity.id}`,
          payload,
          { headers: { Authorization: `Bearer ${token()}` } }
        );
        toast.success('Équipement modifié avec succès');
      } else {
        // Create
        await axios.post(
          `${apiUrl}admin/amenities`,
          payload,
          { headers: { Authorization: `Bearer ${token()}` } }
        );
        toast.success('Équipement créé avec succès');
      }

      handleCloseModal();
      loadAmenities();
    } catch (error) {
      console.error('Error saving amenity:', error);
      toast.error(
        isEditing
          ? 'Erreur lors de la modification'
          : 'Erreur lors de la création'
      );
    }
  };

  return (
    <div style={S.wrap} className="amenities-wrap">
      {/* Header */}
      <header style={S.header} className="amenities-header">
        <div style={S.headerLeft} className="amenities-header-left">
          <div style={S.headerIcon} className="amenities-header-icon">
            <Star size={22} />
          </div>
          <div>
            <h1 style={S.headerTitle} className="amenities-header-title">Gestion des Équipements</h1>
            <p style={S.headerSub} className="amenities-header-sub">Gérer les amenities disponibles pour les annonces</p>
          </div>
          <div style={S.countBadge} className="amenities-count-badge">{amenities.length} équipements</div>
        </div>
        <div style={S.headerRight} className="amenities-header-right">
          <button style={S.btnRefresh} className="amenities-btn-refresh" onClick={loadAmenities}>
            <RefreshCw size={16} />
            <span>Actualiser</span>
          </button>
          <button style={S.btnCreate} className="amenities-btn-create" onClick={handleCreate}>
            <Plus size={18} />
            <span>Ajouter un équipement</span>
          </button>
        </div>
      </header>

      {/* Search */}
      <div style={S.searchBox} className="amenities-search-box">
        <Search size={20} color="#64748b" />
        <input
          type="text"
          placeholder="Rechercher par nom ou catégorie..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={S.searchInput}
          className="amenities-search-input"
        />
        {searchQuery && (
          <button style={S.clearBtn} className="amenities-clear-btn" onClick={() => setSearchQuery('')}>
            <X size={18} />
          </button>
        )}
      </div>

      {/* Table */}
      <div style={S.tableCard} className="amenities-table-card">
        {loading ? (
          <div style={S.loader} className="amenities-loader">Chargement</div>
        ) : !Array.isArray(filteredAmenities) || filteredAmenities.length === 0 ? (
          <div style={S.emptyState}>
            <div style={S.emptyIcon}>
              <Star size={64} />
            </div>
            <p style={S.emptyText}>
              {searchQuery
                ? 'Aucun équipement trouvé pour cette recherche'
                : 'Aucun équipement disponible'}
            </p>
          </div>
        ) : (
          <table style={S.table} className="amenities-table">
            <thead style={S.thead}>
              <tr>
                <th style={S.th} className="amenities-th">Icône</th>
                <th style={S.th} className="amenities-th">Nom</th>
                <th style={S.th} className="amenities-th">Catégorie</th>
                <th style={S.th} className="amenities-th">Statut</th>
                <th style={S.th} className="amenities-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(filteredAmenities) && filteredAmenities.map((amenity) => (
                <tr key={amenity.id} style={S.tr}>
                  <td style={S.td} className="amenities-td">
                    <div style={S.iconCell}>
                      <div style={S.iconPreview}>
                        <i className={amenity.icon}></i>
                      </div>
                      <span style={{ fontSize: '.8rem', color: '#94a3b8' }}>
                        {amenity.icon}
                      </span>
                    </div>
                  </td>
                  <td style={S.td} className="amenities-td">
                    <strong>{amenity.name}</strong>
                  </td>
                  <td style={S.td} className="amenities-td">
                    {amenity.category ? (
                      <span style={S.categoryBadge}>
                        {amenity.category}
                      </span>
                    ) : (
                      <span style={{ color: '#cbd5e1', fontSize: '.85rem' }}>
                        Non catégorisé
                      </span>
                    )}
                  </td>
                  <td style={S.td} className="amenities-td">
                    <span
                      style={{
                        ...S.badge,
                        ...(amenity.is_active ? S.badgeActive : S.badgeInactive),
                      }}
                    >
                      {amenity.is_active ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td style={S.td} className="amenities-td">
                    <div style={S.actionBtns} className="amenities-action-btns">
                      <button style={S.btnEdit} className="amenities-btn-edit" onClick={() => handleEdit(amenity)}>
                        <Edit2 size={14} />
                        Modifier
                      </button>
                      {amenity.is_active ? (
                        <button
                          style={S.btnDeactivate}
                          className="amenities-btn-deactivate"
                          onClick={() => handleToggleActive(amenity)}
                        >
                          <PowerOff size={14} />
                          Désactiver
                        </button>
                      ) : (
                        <button
                          style={S.btnToggle}
                          className="amenities-btn-toggle"
                          onClick={() => handleToggleActive(amenity)}
                        >
                          <Power size={14} />
                          Activer
                        </button>
                      )}
                      <button
                        style={S.btnDelete}
                        className="amenities-btn-delete"
                        onClick={() => handleDelete(amenity)}
                        title="Supprimer définitivement"
                      >
                        <Trash2 size={14} />
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={S.modalOverlay} className="amenities-modal-overlay" onClick={handleCloseModal}>
          <div style={S.modal} className="amenities-modal" onClick={(e) => e.stopPropagation()}>
            <div style={S.modalHeader} className="amenities-modal-header">
              <h2 style={S.modalTitle} className="amenities-modal-title">
                {isEditing ? (
                  <>
                    <Edit2 size={22} />
                    Modifier l'équipement
                  </>
                ) : (
                  <>
                    <Plus size={22} />
                    Ajouter un équipement
                  </>
                )}
              </h2>
              <button style={S.modalClose} className="amenities-modal-close" onClick={handleCloseModal}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={S.modalBody} className="amenities-modal-body">
                {/* Name */}
                <div style={S.formGroup}>
                  <label style={S.label}>Nom de l'équipement *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="ex: Wi-Fi, Piscine, Parking..."
                    style={S.input}
                    className="amenities-input"
                    required
                  />
                </div>

                {/* Icon with live preview */}
                <div style={S.formGroup}>
                  <label style={S.label}>Icône Bootstrap Icons *</label>
                  <input
                    type="text"
                    name="icon"
                    value={formData.icon}
                    onChange={handleFormChange}
                    placeholder="ex: bi bi-wifi, bi bi-p-circle, bi bi-tree..."
                    style={S.input}
                    className="amenities-input"
                    required
                  />
                  <p style={S.hint}>
                    Entrez le nom de classe Bootstrap Icons (ex: bi bi-wifi)
                    <br />
                    Voir la liste sur{' '}
                    <a
                      href="https://icons.getbootstrap.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#1d4ed8', fontWeight: 600 }}
                    >
                      icons.getbootstrap.com
                    </a>
                  </p>

                  {/* Live Preview */}
                  {formData.icon && (
                    <div style={S.iconPreviewBox}>
                      <div style={S.iconPreviewLarge}>
                        <i className={formData.icon}></i>
                      </div>
                      <span style={S.iconPreviewLabel}>Aperçu en direct</span>
                    </div>
                  )}
                </div>

                {/* Category */}
                <div style={S.formGroup}>
                  <label style={S.label}>Catégorie</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    style={S.select}
                    className="amenities-select"
                  >
                    <option value="">-- Sélectionnez une catégorie --</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="__new__">➕ Nouvelle catégorie</option>
                  </select>

                  {formData.category === '__new__' && (
                    <input
                      type="text"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Entrez le nom de la nouvelle catégorie"
                      style={S.newCategoryInput}
                    />
                  )}
                </div>

                {/* Is Active Toggle */}
                <div style={S.formGroup}>
                  <label style={S.label}>Statut</label>
                  <div style={S.toggleContainer}>
                    <div
                      style={{
                        ...S.toggleSwitch,
                        ...(formData.is_active && S.toggleSwitchActive),
                      }}
                      onClick={() =>
                        setFormData(prev => ({ ...prev, is_active: !prev.is_active }))
                      }
                    >
                      <div
                        style={{
                          ...S.toggleKnob,
                          ...(formData.is_active && S.toggleKnobActive),
                        }}
                      />
                    </div>
                    <span style={S.toggleLabel}>
                      {formData.is_active ? 'Actif' : 'Inactif'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={S.modalFooter} className="amenities-modal-footer">
                <button type="button" style={S.btnCancel} className="amenities-btn-cancel" onClick={handleCloseModal}>
                  Annuler
                </button>
                <button type="submit" style={S.btnSave} className="amenities-btn-save">
                  {isEditing ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AmenitiesAdmin;
