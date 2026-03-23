import React, { useEffect, useState, useMemo } from 'react';
import { useController } from 'react-hook-form';
import { apiUrl, token } from './http';
import { Loader2, AlertCircle, CheckCircle2, ChevronDown, ChevronUp, Grid3X3, List } from 'lucide-react';
import '../../css/AmenitiesSelector.css';

/**
 * AmenitiesSelector - Composant de sélection des équipements
 * Avec catégories collapsibles et layout en grille
 *
 * @param {Object} props
 * @param {Object} props.control - Control object from react-hook-form
 * @param {string} [props.name='amenity_ids'] - Nom du champ dans le formulaire
 * @param {number[]} [props.defaultValue=[]] - Valeurs par défaut (IDs des amenities)
 */
const AmenitiesSelector = ({ control, name = 'amenity_ids', defaultValue = [] }) => {
  const [groupedAmenities, setGroupedAmenities] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [collapsedCategories, setCollapsedCategories] = useState({});
  const [useGridLayout, setUseGridLayout] = useState(false);

  // Intégration avec react-hook-form via useController
  const {
    field: { value, onChange },
  } = useController({
    name,
    control,
    defaultValue,
  });

  // Assurer que value est un tableau
  const selectedIds = Array.isArray(value) ? value : [];

  // Calculer les catégories
  const categories = useMemo(() => Object.keys(groupedAmenities), [groupedAmenities]);
  const categoryCount = categories.length;

  // Auto-activer le grid layout si beaucoup de catégories
  useEffect(() => {
    if (categoryCount >= 4) {
      setUseGridLayout(true);
    }
  }, [categoryCount]);

  // Charger les amenities au montage
  const loadAmenities = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${apiUrl}amenities`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token()}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur serveur (${response.status})`);
      }

      const result = await response.json();

      if (result.status && result.data) {
        setGroupedAmenities(result.data);
      } else if (typeof result === 'object' && !Array.isArray(result)) {
        setGroupedAmenities(result);
      } else {
        setGroupedAmenities({});
      }
    } catch (err) {
      console.error('Erreur chargement amenities:', err);
      setError(err.message || 'Erreur lors du chargement des équipements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAmenities();
  }, []);

  // Gérer le changement d'une checkbox
  const handleToggle = (amenityId) => {
    const id = Number(amenityId);
    const newValue = selectedIds.includes(id)
      ? selectedIds.filter((i) => i !== id)
      : [...selectedIds, id];
    onChange(newValue);
  };

  // Toggle une catégorie
  const toggleCategory = (category) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  // Tout ouvrir / Tout fermer
  const toggleAllCategories = (collapse) => {
    const newState = {};
    categories.forEach((cat) => {
      newState[cat] = collapse;
    });
    setCollapsedCategories(newState);
  };

  // Compter les sélectionnés par catégorie
  const getSelectedCountInCategory = (amenities) => {
    if (!Array.isArray(amenities)) return 0;
    return amenities.filter((a) => selectedIds.includes(Number(a.id))).length;
  };

  // Compter le total des amenities disponibles
  const totalAmenities = Object.values(groupedAmenities).reduce(
    (acc, items) => acc + (Array.isArray(items) ? items.length : 0),
    0
  );

  // Vérifier si toutes les catégories sont fermées
  const allCollapsed = categories.every((cat) => collapsedCategories[cat]);

  // État de chargement
  if (loading) {
    return (
      <div className="amenities-selector">
        <div className="amenities-selector__loading">
          <Loader2 size={20} />
          <span>Chargement des équipements...</span>
        </div>
      </div>
    );
  }

  // État d'erreur
  if (error) {
    return (
      <div className="amenities-selector">
        <div className="amenities-selector__error">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button
            type="button"
            className="amenities-selector__retry-btn"
            onClick={loadAmenities}
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  // État vide
  if (totalAmenities === 0) {
    return (
      <div className="amenities-selector">
        <div className="amenities-selector__empty">
          <AlertCircle size={20} />
          <span>Aucun équipement disponible</span>
        </div>
      </div>
    );
  }

  return (
    <div className="amenities-selector">
      {/* Toolbar avec contrôles */}
      {categoryCount > 1 && (
        <div className="amenities-selector__toolbar">
          <div className="amenities-selector__toolbar-left">
            <span className="amenities-selector__category-count">
              {categoryCount} catégories • {totalAmenities} équipements
            </span>
          </div>
          <div className="amenities-selector__toolbar-right">
            {/* Toggle grid/list layout pour beaucoup de catégories */}
            {categoryCount >= 3 && (
              <button
                type="button"
                className={`amenities-selector__layout-btn ${useGridLayout ? 'active' : ''}`}
                onClick={() => setUseGridLayout(!useGridLayout)}
                title={useGridLayout ? 'Vue liste' : 'Vue grille'}
              >
                {useGridLayout ? <List size={16} /> : <Grid3X3 size={16} />}
              </button>
            )}
            {/* Tout ouvrir/fermer */}
            <button
              type="button"
              className="amenities-selector__toggle-all-btn"
              onClick={() => toggleAllCategories(!allCollapsed)}
            >
              {allCollapsed ? (
                <>
                  <ChevronDown size={16} />
                  Tout ouvrir
                </>
              ) : (
                <>
                  <ChevronUp size={16} />
                  Tout fermer
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Conteneur des catégories */}
      <div
        className={`amenities-selector__categories ${
          useGridLayout && categoryCount >= 3 ? 'amenities-selector__categories--grid' : ''
        }`}
      >
        {categories.map((category) => {
          const amenities = groupedAmenities[category];
          if (!Array.isArray(amenities) || amenities.length === 0) return null;

          const isCollapsed = collapsedCategories[category];
          const selectedInCategory = getSelectedCountInCategory(amenities);

          return (
            <div
              key={category}
              className={`amenity-category ${isCollapsed ? 'amenity-category--collapsed' : ''}`}
            >
              {/* Header de catégorie cliquable */}
              <button
                type="button"
                className="amenity-category__header"
                onClick={() => toggleCategory(category)}
                aria-expanded={!isCollapsed}
              >
                <div className="amenity-category__header-left">
                  <h6>{category || 'Autres'}</h6>
                  <span className="amenity-category__badge">
                    {amenities.length} équipement{amenities.length > 1 ? 's' : ''}
                  </span>
                  {selectedInCategory > 0 && (
                    <span className="amenity-category__selected-badge">
                      <CheckCircle2 size={12} />
                      {selectedInCategory} sélectionné{selectedInCategory > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <div className="amenity-category__header-right">
                  {isCollapsed ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                </div>
              </button>

              {/* Contenu collapsible */}
              <div
                className={`amenity-category__content ${
                  isCollapsed ? 'amenity-category__content--hidden' : ''
                }`}
              >
                <div className="amenity-grid">
                  {amenities.map((amenity) => {
                    const isChecked = selectedIds.includes(Number(amenity.id));

                    return (
                      <label key={amenity.id} className={isChecked ? 'checked' : ''}>
                        <input
                          type="checkbox"
                          value={amenity.id}
                          checked={isChecked}
                          onChange={() => handleToggle(amenity.id)}
                        />
                        <i className={amenity.icon || 'bi bi-check-circle'}></i>
                        <span>{amenity.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Compteur de sélection */}
      <div
        className={`amenities-selector__counter ${
          selectedIds.length === 0 ? 'empty' : ''
        }`}
      >
        <CheckCircle2 size={16} />
        <span>
          {selectedIds.length === 0
            ? 'Aucun équipement sélectionné'
            : `${selectedIds.length} équipement${selectedIds.length > 1 ? 's' : ''} sélectionné${selectedIds.length > 1 ? 's' : ''}`}
        </span>
      </div>
    </div>
  );
};

export default AmenitiesSelector;
