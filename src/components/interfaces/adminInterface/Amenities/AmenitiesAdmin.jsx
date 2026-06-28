import React, { useEffect, useState, useMemo, useCallback } from "react";
import axios from "axios";
import { apiUrl, token } from "../../../common/http";
import { toast } from "@toast";
import {
  Star,
  Plus,
  Edit2,
  Power,
  PowerOff,
  RefreshCw,
  Search,
  X,
  Grid3x3,
  Tag,
} from "lucide-react";
import "./AmenitiesAdmin.css";

const AmenitiesAdmin = () => {
  const [amenities, setAmenities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentAmenity, setCurrentAmenity] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    icon: "",
    category: "",
    is_active: true,
  });
  const [newCategory, setNewCategory] = useState("");

  /* ── Filtre dérivé via useMemo (plus de setState dans un effect) ── */
  const filteredAmenities = useMemo(() => {
    if (!searchQuery.trim()) return amenities;
    const query = searchQuery.toLowerCase();
    return amenities.filter(
      (a) =>
        a.name.toLowerCase().includes(query) ||
        (a.category && a.category.toLowerCase().includes(query)),
    );
  }, [searchQuery, amenities]);

  /* ── Helper: parse API response ── */
  const parseAmenitiesResponse = (responseData) => {
    if (Array.isArray(responseData)) return responseData;
    if (Array.isArray(responseData.data)) return responseData.data;
    if (Array.isArray(responseData.data?.data)) return responseData.data.data;
    console.error("Unexpected API format:", responseData);
    return [];
  };

  /* ── Refresh manuel (bouton) ── */
  const loadAmenities = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${apiUrl}admin/amenities`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = parseAmenitiesResponse(response.data);
      setAmenities(data);
      const uniqueCategories = [
        ...new Set(data.map((a) => a.category).filter(Boolean)),
      ];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error("Error loading amenities:", error);
      toast.error("Erreur lors du chargement des équipements");
    } finally {
      setLoading(false);
    }
  }, []);

  /* ── Chargement initial (IIFE async dans useEffect) ── */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await axios.get(`${apiUrl}admin/amenities`, {
          headers: { Authorization: `Bearer ${token()}` },
        });
        const data = parseAmenitiesResponse(response.data);
        if (!cancelled) {
          setAmenities(data);
          const uniqueCategories = [
            ...new Set(data.map((a) => a.category).filter(Boolean)),
          ];
          setCategories(uniqueCategories);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Error loading amenities:", error);
          toast.error("Erreur lors du chargement des équipements");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreate = () => {
    setIsEditing(false);
    setCurrentAmenity(null);
    setFormData({ name: "", icon: "", category: "", is_active: true });
    setNewCategory("");
    setShowModal(true);
  };

  const handleEdit = (amenity) => {
    setIsEditing(true);
    setCurrentAmenity(amenity);
    setFormData({
      name: amenity.name,
      icon: amenity.icon,
      category: amenity.category || "",
      is_active: amenity.is_active,
    });
    setNewCategory("");
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setCurrentAmenity(null);
    setFormData({ name: "", icon: "", category: "", is_active: true });
    setNewCategory("");
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleActive = async (amenity) => {
    try {
      await axios.patch(
        `${apiUrl}admin/amenities/${amenity.id}`,
        { is_active: !amenity.is_active },
        { headers: { Authorization: `Bearer ${token()}` } },
      );
      toast.success(
        amenity.is_active
          ? "Équipement désactivé avec succès"
          : "Équipement activé avec succès",
      );
      loadAmenities();
    } catch (error) {
      console.error("Error toggling amenity status:", error);
      toast.error("Erreur lors de la modification du statut");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Le nom est requis");
      return;
    }
    if (!formData.icon.trim()) {
      toast.error("L'icône est requise");
      return;
    }

    const finalCategory = newCategory.trim() || formData.category;
    const payload = {
      name: formData.name.trim(),
      icon: formData.icon.trim(),
      category: finalCategory,
      is_active: formData.is_active,
    };

    try {
      if (isEditing && currentAmenity) {
        await axios.put(
          `${apiUrl}admin/amenities/${currentAmenity.id}`,
          payload,
          { headers: { Authorization: `Bearer ${token()}` } },
        );
        toast.success("Équipement modifié avec succès");
      } else {
        await axios.post(`${apiUrl}admin/amenities`, payload, {
          headers: { Authorization: `Bearer ${token()}` },
        });
        toast.success("Équipement créé avec succès");
      }
      handleCloseModal();
      loadAmenities();
    } catch (error) {
      console.error("Error saving amenity:", error);
      toast.error(
        isEditing
          ? "Erreur lors de la modification"
          : "Erreur lors de la création",
      );
    }
  };

  return (
    <div className="amenities-wrap">
      <header className="amenities-header">
        <div className="amenities-header__left">
          <div className="amenities-header__icon">
            <Star size={22} />
          </div>
          <div>
            <h1 className="amenities-header__title">Gestion des Équipements</h1>
            <p className="amenities-header__subtitle">
              Gérer les amenities disponibles pour les annonces
            </p>
          </div>
          <div className="amenities-header__count">
            {amenities.length} équipements
          </div>
        </div>
        <div className="amenities-header__right">
          <button className="btn-refresh" onClick={loadAmenities}>
            <RefreshCw size={16} />
            <span>Actualiser</span>
          </button>
          <button className="btn-create" onClick={handleCreate}>
            <Plus size={18} />
            <span>Ajouter un équipement</span>
          </button>
        </div>
      </header>

      <div className="amenities-search">
        <Search size={20} color="#64748b" />
        <input
          type="text"
          placeholder="Rechercher par nom ou catégorie..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="amenities-search__input"
        />
        {searchQuery && (
          <button
            className="amenities-search__clear"
            onClick={() => setSearchQuery("")}
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="amenities-table-card">
        {loading ? (
          <div className="loader">Chargement...</div>
        ) : filteredAmenities.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">
              <Star size={64} />
            </div>
            <p className="empty-state__text">
              {searchQuery
                ? "Aucun équipement trouvé pour cette recherche"
                : "Aucun équipement disponible"}
            </p>
          </div>
        ) : (
          <table className="amenities-table">
            <thead>
              <tr>
                <th>Icône</th>
                <th>Nom</th>
                <th>Catégorie</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAmenities.map((amenity) => (
                <tr key={amenity.id}>
                  <td>
                    <div className="icon-cell">
                      <div className="icon-preview">
                        <i className={amenity.icon}></i>
                      </div>
                      <span style={{ fontSize: ".8rem", color: "#94a3b8" }}>
                        {amenity.icon}
                      </span>
                    </div>
                  </td>
                  <td>
                    <strong>{amenity.name}</strong>
                  </td>
                  <td>
                    {amenity.category ? (
                      <span className="badge--category">
                        {amenity.category}
                      </span>
                    ) : (
                      <span style={{ color: "#cbd5e1", fontSize: ".85rem" }}>
                        Non catégorisé
                      </span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`badge ${amenity.is_active ? "badge--active" : "badge--inactive"}`}
                    >
                      {amenity.is_active ? "Actif" : "Inactif"}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button
                        className="btn-action btn-edit"
                        onClick={() => handleEdit(amenity)}
                      >
                        <Edit2 size={14} /> Modifier
                      </button>
                      {amenity.is_active ? (
                        <button
                          className="btn-action btn-deactivate"
                          onClick={() => handleToggleActive(amenity)}
                        >
                          <PowerOff size={14} /> Désactiver
                        </button>
                      ) : (
                        <button
                          className="btn-action btn-toggle"
                          onClick={() => handleToggleActive(amenity)}
                        >
                          <Power size={14} /> Activer
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <h2 className="modal__title">
                {isEditing ? (
                  <>
                    <Edit2 size={22} /> Modifier l'équipement
                  </>
                ) : (
                  <>
                    <Plus size={22} /> Ajouter un équipement
                  </>
                )}
              </h2>
              <button className="modal__close" onClick={handleCloseModal}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal__body">
                <div className="form-group">
                  <label className="form-group__label">
                    Nom de l'équipement *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="ex: Wi-Fi, Piscine, Parking..."
                    className="form-group__input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-group__label">
                    Icône Bootstrap Icons *
                  </label>
                  <input
                    type="text"
                    name="icon"
                    value={formData.icon}
                    onChange={handleFormChange}
                    placeholder="ex: bi bi-wifi, bi bi-p-circle, bi bi-tree..."
                    className="form-group__input"
                    required
                  />
                  <p className="form-group__hint">
                    Entrez le nom de classe Bootstrap Icons (ex: bi bi-wifi)
                    <br />
                    Voir la liste sur{" "}
                    <a
                      href="https://icons.getbootstrap.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "#1d4ed8", fontWeight: 600 }}
                    >
                      icons.getbootstrap.com
                    </a>
                  </p>
                  {formData.icon && (
                    <div className="icon-preview-box">
                      <div className="icon-preview-box__large">
                        <i className={formData.icon}></i>
                      </div>
                      <span className="icon-preview-box__label">
                        Aperçu en direct
                      </span>
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-group__label">Catégorie</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    className="form-group__select"
                  >
                    <option value="">-- Sélectionnez une catégorie --</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="__new__">➕ Nouvelle catégorie</option>
                  </select>
                  {formData.category === "__new__" && (
                    <input
                      type="text"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Entrez le nom de la nouvelle catégorie"
                      className="new-category-input"
                    />
                  )}
                </div>
                <div className="form-group">
                  <label className="form-group__label">Statut</label>
                  <div className="toggle-container">
                    <div
                      className={`toggle-switch ${formData.is_active ? "active" : ""}`}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          is_active: !prev.is_active,
                        }))
                      }
                    >
                      <div className="toggle-switch__knob" />
                    </div>
                    <span className="toggle-switch__label">
                      {formData.is_active ? "Actif" : "Inactif"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="modal__footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleCloseModal}
                >
                  Annuler
                </button>
                <button type="submit" className="btn-primary">
                  {isEditing ? "Enregistrer" : "Créer"}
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
