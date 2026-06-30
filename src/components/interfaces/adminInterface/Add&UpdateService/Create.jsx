import React, { useState, useRef, useMemo } from "react";
import { useForm } from "react-hook-form";
import { httpPost, httpPostFormData } from "../../../common/http";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "@toast";
import JoditEditor from "jodit-react";
import CloudinaryUpload from "../../../common/CloudinaryUpload";
import {
  ArrowLeft,
  Home,
  Building2,
  Castle,
  MapPin,
  ImagePlus,
  Images,
  Calendar,
  CalendarDays,
  BadgeCheck,
  AlertCircle,
  Loader2,
  Save,
  X,
  FileText,
  DollarSign,
  Sparkles,
  Star,
  Video,
} from "lucide-react";
import "./create.css";
import AmenitiesSelector from "../../../common/Amenities/AmenitiesSelector";
import LocationPicker from "../../../common/Services/LocationPicker";
import PropertyMap from "../../../common/Services/PropertyMap";

const MIN_IMAGES = 4;
const MAX_IMAGES = 10;

const typeIcons = {
  apartment: Building2,
  house: Home,
  villa: Castle,
};

const typeLabels = {
  apartment: "Appartement",
  house: "Maison",
  villa: "Villa",
};

const Create = ({ placeholder }) => {
  const editor = useRef(null);
  const [content, setContent] = useState("");
  const [contentError, setContentError] = useState("");
  const [isDisabled, setIsDisable] = useState(false);

  // Toggles pour la tarification
  const [allowDaily, setAllowDaily] = useState(true);
  const [allowMonthly, setAllowMonthly] = useState(false);

  // Image principale séparée
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);

  // Galerie
  const [uploadedImages, setUploadedImages] = useState([]);
  const [imagesError, setImagesError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // Vidéos (visite/présentation) — upload signé direct vers Cloudinary
  const [uploadedVideos, setUploadedVideos] = useState([]);
  const MAX_VIDEOS = 3;

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: placeholder || "Description complète du logement...",
      height: 280,
      toolbarButtonSize: "small",
      buttons: [
        "bold",
        "italic",
        "underline",
        "|",
        "ul",
        "ol",
        "|",
        "paragraph",
        "fontsize",
        "|",
        "link",
        "|",
        "align",
        "|",
        "undo",
        "redo",
      ],
    }),
    [placeholder],
  );

  const {
    register,
    handleSubmit,
    watch,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      type: "",
      availability: "available",
      amenity_ids: [],
      latitude: null,
      longitude: null,
    },
  });

  const watchType = watch("type");
  const watchLocalisation = watch("localisation");
  const watchLatitude = watch("latitude");
  const watchLongitude = watch("longitude");
  const navigate = useNavigate();

  // ─── Image principale ─────────────────────────────────────────────────────
  const handleMainImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(`"${file.name}" n'est pas une image valide`);
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(`"${file.name}" dépasse la taille maximale de 5 MB`);
      e.target.value = "";
      return;
    }
    if (mainImagePreview) URL.revokeObjectURL(mainImagePreview);
    setMainImageFile(file);
    setMainImagePreview(URL.createObjectURL(file));
  };

  const removeMainImage = () => {
    if (mainImagePreview) URL.revokeObjectURL(mainImagePreview);
    setMainImageFile(null);
    setMainImagePreview(null);
  };

  // ─── Upload galerie (Cloudinary signé) ────────────────────────────────────
  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remaining = MAX_IMAGES - uploadedImages.length;
    if (files.length > remaining) {
      toast.warning(`Vous pouvez encore ajouter ${remaining} image(s).`);
    }
    const filesToUpload = files.slice(0, remaining);

    for (const file of filesToUpload) {
      if (!file.type.startsWith("image/")) {
        toast.error(`"${file.name}" n'est pas une image valide`);
        e.target.value = "";
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`"${file.name}" dépasse 10 MB`);
        e.target.value = "";
        return;
      }
    }

    setIsUploading(true);
    setIsDisable(true);

    try {
      const { signedUpload } = await import("../../../common/cloudinary");
      const newImages = [];
      for (const file of filesToUpload) {
        try {
          const asset = await signedUpload(file, "service_photo");
          newImages.push({
            tempId: asset.tempId,
            previewUrl: asset.secure_url,
            name: file.name,
            public_id: asset.public_id,
          });
        } catch (err) {
          toast.error(`"${file.name}": ${err.message}`);
        }
      }
      if (newImages.length) {
        setUploadedImages((prev) => {
          const next = [...prev, ...newImages];
          if (next.length >= MIN_IMAGES) setImagesError("");
          return next;
        });
        toast.success(`${newImages.length} image(s) uploadée(s)`);
      }
    } catch (err) {
      console.error("Upload error:", err);
      toast.error("Erreur de connexion");
    }

    setIsUploading(false);
    setIsDisable(false);
    e.target.value = "";
  };

  const handleVideoUploaded = (asset) => {
    setUploadedVideos((prev) => {
      if (prev.length >= MAX_VIDEOS) return prev;
      return [...prev, { tempId: asset.tempId, public_id: asset.public_id, secure_url: asset.secure_url }];
    });
  };

  const removeVideo = (index) => {
    setUploadedVideos((prev) => {
      const updated = [...prev];
      updated.splice(index, 1);
      return updated;
    });
  };

  const removeImage = (index) => {
    setUploadedImages((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].previewUrl);
      updated.splice(index, 1);
      return updated;
    });
  };

  // ─── Soumission ───────────────────────────────────────────────────────────
  const onSubmit = async (data) => {
    const contentInvalid =
      !content || content.trim() === "" || content === "<p><br></p>";
    if (contentInvalid) {
      setContentError("La description complète est requise");
      toast.error("La description complète est requise");
      return;
    }
    setContentError("");

    if (uploadedImages.length < MIN_IMAGES) {
      setImagesError(
        `Minimum ${MIN_IMAGES} images requises (${uploadedImages.length} actuellement)`,
      );
      toast.error(`Minimum ${MIN_IMAGES} images requises`);
      return;
    }
    setImagesError("");

    if (allowDaily && (!data.price_per_day || data.price_per_day <= 0)) {
      toast.error("Veuillez saisir un prix par jour valide");
      return;
    }
    if (allowMonthly && (!data.price_per_month || data.price_per_month <= 0)) {
      toast.error("Veuillez saisir un prix par mois valide");
      return;
    }

    setIsDisable(true);

    try {
      // Determine rental_type based on toggles
      let rental_type = "daily";
      if (allowDaily && allowMonthly) {
        rental_type = "both";
      } else if (allowMonthly) {
        rental_type = "monthly";
      }

      const payload = {
        ...data,
        temp_image_ids: uploadedImages.map((img) => img.tempId),
        temp_video_ids: uploadedVideos.map((v) => v.tempId),
        full_description: content,
        rental_type: rental_type,
        price_per_day: allowDaily ? data.price_per_day : null,
        price_per_month: allowMonthly ? data.price_per_month : null,
        amenity_ids: getValues("amenity_ids") || [],
      };

      const res = await httpPost("services", payload);

      if (!res.ok) {
        const errBody = await res.json();

        console.log("STATUS:", res.status);
        console.log("BODY:", errBody);

        toast.error(JSON.stringify(errBody));
        setIsDisable(false);
        return;
      }

      const result = await res.json();
      if (result.status !== true) {
        toast.error(result.message || "Erreur lors de la création");
        setIsDisable(false);
        return;
      }

      const newId = result.data?.id;

      if (mainImageFile && newId) {
        try {
          const fd = new FormData();
          fd.append("image", mainImageFile);
          await httpPostFormData(`services/${newId}/main-image`, fd);
        } catch {
          toast.warning("Image principale non uploadée");
        }
      }

      toast.success("Annonce créée avec succès !");
      navigate("/admin/listings");
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Erreur de connexion au serveur");
    } finally {
      setIsDisable(false);
    }
  };

  const TypeIcon = watchType ? typeIcons[watchType] : Home;

  return (
    <div className="listing-form-page">
      <div className="listing-form-container">
        {/* Back Link */}
        <Link to="/admin/listings" className="back-link">
          <ArrowLeft size={18} />
          Retour aux annonces
        </Link>

        {/* Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-icon">
              <Sparkles />
            </div>
            <div className="header-text">
              <h1 style={{ fontStyle: "normal", fontWeight: 700 }}>
                Créer une annonce
              </h1>
              <p>Ajoutez un nouveau bien à la plateforme</p>
            </div>
          </div>
          {watchType && (
            <span className="type-badge">
              <TypeIcon size={16} />
              {typeLabels[watchType]}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Section A: Informations principales */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-icon primary">
                <FileText />
              </div>
              <div className="section-title">
                <h2 style={{ fontStyle: "normal", fontWeight: 700 }}>
                  Informations principales
                </h2>
                <p>Détails essentiels de l'annonce</p>
              </div>
            </div>
            <div className="section-content">
              {/* Titre */}
              <div className="form-group">
                <label>
                  Titre de l'annonce <span className="required">*</span>
                </label>
                <input
                  {...register("title", {
                    required: "Le titre est requis",
                    minLength: { value: 3, message: "Minimum 3 caractères" },
                    maxLength: {
                      value: 100,
                      message: "Maximum 100 caractères",
                    },
                  })}
                  type="text"
                  className={`form-input ${errors.title ? "error" : ""}`}
                  placeholder="Ex: Magnifique villa avec vue sur mer"
                />
                {errors.title && (
                  <div className="error-message">
                    <AlertCircle size={14} />
                    {errors.title.message}
                  </div>
                )}
              </div>

              {/* Type + Statut + Disponibilité */}
              <div className="form-row cols-3">
                <div className="form-group">
                  <label>
                    Type de bien <span className="required">*</span>
                  </label>
                  <select
                    {...register("type", { required: "Sélectionnez un type" })}
                    className={`form-select ${errors.type ? "error" : ""}`}
                  >
                    <option value="">Sélectionner...</option>
                    <option value="apartment">Appartement</option>
                    <option value="house">Maison</option>
                    <option value="villa">Villa</option>
                  </select>
                  {errors.type && (
                    <div className="error-message">
                      <AlertCircle size={14} />
                      {errors.type.message}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label>
                    Disponibilité <span className="required">*</span>
                  </label>
                  <select {...register("availability")} className="form-select">
                    <option value="available">Disponible</option>
                    <option value="reserved">Réservé</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Section B: Tarification */}
          <div className="form-section pricing">
            <div className="section-header">
              <div className="section-icon">
                <DollarSign />
              </div>
              <div className="section-title">
                <h2 style={{ fontStyle: "normal", fontWeight: 700 }}>
                  Tarification & Modalités
                </h2>
                <p>Définissez vos options de location et tarifs</p>
              </div>
            </div>
            <div className="section-content">
              {/* Toggles */}
              <div className="toggle-grid">
                <div
                  className={`toggle-card ${allowDaily ? "active" : ""}`}
                  onClick={() => setAllowDaily(!allowDaily)}
                >
                  <div className="toggle-info">
                    <h4>Location journalière</h4>
                    <p>Permettre la location à la journée</p>
                  </div>
                  <div className="toggle-switch"></div>
                </div>

                <div
                  className={`toggle-card ${allowMonthly ? "active" : ""}`}
                  onClick={() => setAllowMonthly(!allowMonthly)}
                >
                  <div className="toggle-info">
                    <h4>Location mensuelle</h4>
                    <p>Permettre la location au mois</p>
                  </div>
                  <div className="toggle-switch"></div>
                </div>
              </div>

              {/* Warning si aucun toggle */}
              {!allowDaily && !allowMonthly && (
                <div className="warning-alert">
                  <AlertCircle />
                  <p>
                    Veuillez activer au moins un type de location pour définir
                    les tarifs.
                  </p>
                </div>
              )}

              {/* Prix */}
              <div className="price-cards">
                {allowDaily && (
                  <div className="price-card">
                    <label>
                      <CalendarDays size={16} />
                      Prix par jour <span className="required">*</span>
                    </label>
                    <div className="input-with-suffix">
                      <input
                        {...register("price_per_day", { valueAsNumber: true })}
                        type="number"
                        step="0.01"
                        className="form-input"
                        placeholder="0.00"
                      />
                      <span className="input-suffix">DT</span>
                    </div>
                    <p className="help-text">Tarif pour les séjours courts</p>
                  </div>
                )}

                {allowMonthly && (
                  <div className="price-card">
                    <label>
                      <Calendar size={16} />
                      Prix par mois <span className="required">*</span>
                    </label>
                    <div className="input-with-suffix">
                      <input
                        {...register("price_per_month", {
                          valueAsNumber: true,
                        })}
                        type="number"
                        step="0.01"
                        className="form-input"
                        placeholder="0.00"
                      />
                      <span className="input-suffix">DT</span>
                    </div>
                    <p className="help-text">Tarif préférentiel longue durée</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section C: Descriptions */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-icon success">
                <FileText />
              </div>
              <div className="section-title">
                <h2 style={{ fontStyle: "normal", fontWeight: 700 }}>
                  Descriptions
                </h2>
                <p>Décrivez votre bien de manière attractive</p>
              </div>
            </div>
            <div className="section-content">
              {/* Description courte */}
              <div className="form-group">
                <label>
                  Description courte <span className="required">*</span>
                </label>
                <textarea
                  {...register("short_description", {
                    required: "Description requise",
                    minLength: { value: 10, message: "Minimum 10 caractères" },
                    maxLength: {
                      value: 500,
                      message: "Maximum 500 caractères",
                    },
                  })}
                  className={`form-textarea ${errors.short_description ? "error" : ""}`}
                  rows={3}
                  placeholder="Résumé accrocheur (10-500 caractères)"
                />
                {errors.short_description && (
                  <div className="error-message">
                    <AlertCircle size={14} />
                    {errors.short_description.message}
                  </div>
                )}
              </div>

              {/* Description complète */}
              <div className="form-group">
                <label>
                  Description complète <span className="required">*</span>
                </label>
                <div
                  className={`editor-wrapper ${contentError ? "error" : ""}`}
                >
                  <JoditEditor
                    ref={editor}
                    value={content}
                    config={config}
                    onBlur={(newContent) => {
                      setContent(newContent);
                      if (
                        newContent &&
                        newContent.trim() !== "" &&
                        newContent !== "<p><br></p>"
                      ) {
                        setContentError("");
                      }
                    }}
                  />
                </div>
                {contentError ? (
                  <div className="error-message">
                    <AlertCircle size={14} />
                    {contentError}
                  </div>
                ) : (
                  <p className="help-text">
                    Décrivez en détail les caractéristiques et atouts
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section D: Emplacement */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-icon warning">
                <MapPin />
              </div>
              <div className="section-title">
                <h2 style={{ fontStyle: "normal", fontWeight: 700 }}>
                  Emplacement
                </h2>
                <p>Localisation et position exacte du bien</p>
              </div>
            </div>
            <div className="section-content">
              {/* Champ adresse textuelle */}
              <div className="form-group">
                <label>
                  Adresse / Localisation <span className="required">*</span>
                </label>
                <input
                  {...register("localisation", {
                    required: "L'adresse est requise",
                    minLength: { value: 5, message: "Minimum 5 caractères" },
                  })}
                  type="text"
                  className={`form-input ${errors.localisation ? "error" : ""}`}
                  placeholder="Ex: Hammamet, Cap Bon, Tunisie"
                />
                {errors.localisation && (
                  <div className="error-message">
                    <AlertCircle size={14} />
                    {errors.localisation.message}
                  </div>
                )}
              </div>

              {/* Champs cachés lat/lng — envoyés avec le formulaire */}
              <input type="hidden" {...register("latitude")} />
              <input type="hidden" {...register("longitude")} />

              {/* Picker interactif */}
              <LocationPicker
                address={watchLocalisation}
                value={
                  watch("latitude") && watch("longitude")
                    ? {
                        lat: Number(watch("latitude")),
                        lng: Number(watch("longitude")),
                      }
                    : null
                }
                onChange={(coords) => {
                  if (coords) {
                    setValue("latitude", coords.lat, { shouldDirty: true });
                    setValue("longitude", coords.lng, { shouldDirty: true });
                  } else {
                    setValue("latitude", null);
                    setValue("longitude", null);
                  }
                }}
              />

              {/* ── Aperçu carte du bien ── */}
              {watchLatitude && watchLongitude && (
                <div style={{ marginTop: "1.25rem" }}>
                  <p
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      color: "#6b7280",
                      marginBottom: "0.5rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.35rem",
                    }}
                  >
                    <i className="bi bi-map" /> Aperçu de la position sur la
                    carte publique
                  </p>
                  <PropertyMap
                    latitude={Number(watchLatitude)}
                    longitude={Number(watchLongitude)}
                    localisation={watchLocalisation}
                    serviceTitle={watch("title")}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Section E: Équipements */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-icon success">
                <Star />
              </div>
              <div className="section-title">
                <h2 style={{ fontStyle: "normal", fontWeight: 700 }}>
                  Équipements
                </h2>
                <p>Sélectionnez les équipements disponibles</p>
              </div>
            </div>
            <div className="section-content">
              <AmenitiesSelector control={control} name="amenity_ids" />
            </div>
          </div>

          {/* Section F: Médias */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-icon purple">
                <Images />
              </div>
              <div className="section-title">
                <h2 style={{ fontStyle: "normal", fontWeight: 700 }}>Médias</h2>
                <p>Photos de votre bien</p>
              </div>
            </div>
            <div className="section-content">
              {/* Image principale */}
              <div className="image-section">
                <div className="image-section-header">
                  <label>Image principale</label>
                </div>
                <p className="image-help-text">
                  Image de couverture. Formats JPG, PNG, GIF - Max 5 MB
                </p>

                {mainImagePreview ? (
                  <div className="main-image-preview">
                    <img src={mainImagePreview} alt="Aperçu" />
                    <button
                      type="button"
                      className="remove-image-btn"
                      onClick={removeMainImage}
                    >
                      <X size={14} />
                    </button>
                    <p className="image-filename">{mainImageFile?.name}</p>
                  </div>
                ) : (
                  <label className="upload-zone">
                    <ImagePlus />
                    <span>Ajouter une image</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/jpg,image/gif"
                      onChange={handleMainImage}
                    />
                  </label>
                )}
              </div>

              {/* Galerie */}
              <div className="image-section">
                <div className="image-section-header">
                  <label>
                    Galerie d'images <span className="required">*</span>
                  </label>
                  <span
                    className={`image-count ${uploadedImages.length >= MIN_IMAGES ? "success" : "warning"}`}
                  >
                    {uploadedImages.length}/{MAX_IMAGES} (min. {MIN_IMAGES})
                  </span>
                </div>
                <p className="image-help-text">
                  Formats JPG, PNG, WebP — Max 10 MB par image (optimisé automatiquement par Cloudinary)
                </p>

                {imagesError && (
                  <div className="warning-alert">
                    <AlertCircle />
                    <p>{imagesError}</p>
                  </div>
                )}

                <div className="gallery-grid">
                  {uploadedImages.map((img, index) => (
                    <div key={img.tempId} className="gallery-item">
                      <img src={img.previewUrl} alt={img.name} />
                      <button
                        type="button"
                        className="remove-image-btn"
                        onClick={() => removeImage(index)}
                      >
                        <X size={12} />
                      </button>
                      <div className="gallery-item-name">{img.name}</div>
                    </div>
                  ))}

                  {uploadedImages.length < MAX_IMAGES && (
                    <label
                      className={`upload-zone-inline ${isUploading ? "disabled" : ""}`}
                    >
                      {isUploading ? (
                        <Loader2 className="loading-spinner" />
                      ) : (
                        <ImagePlus />
                      )}
                      <span>{isUploading ? "..." : "Ajouter"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/jpg,image/gif"
                        multiple
                        onChange={handleFiles}
                        disabled={isUploading}
                        style={{ display: "none" }}
                      />
                    </label>
                  )}
                </div>

                {uploadedImages.length >= MAX_IMAGES && (
                  <p
                    className="help-text"
                    style={{ color: "var(--form-warning)" }}
                  >
                    <BadgeCheck
                      size={14}
                      style={{ marginRight: "4px", verticalAlign: "middle" }}
                    />
                    Nombre maximum d'images atteint
                  </p>
                )}
              </div>

              {/* Vidéos de visite (Cloudinary) */}
              <div className="image-section">
                <div className="image-section-header">
                  <label>
                    <Video size={16} style={{ marginRight: "6px", verticalAlign: "middle" }} />
                    Vidéos de visite <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(optionnel)</span>
                  </label>
                  <span className={`image-count ${uploadedVideos.length > 0 ? "success" : "warning"}`}>
                    {uploadedVideos.length}/{MAX_VIDEOS}
                  </span>
                </div>
                <p className="image-help-text">
                  MP4 / WebM — Max 100 MB, 2 min par vidéo. Miniature extraite automatiquement.
                </p>

                {uploadedVideos.map((v, index) => (
                  <div key={v.tempId} className="gallery-item" style={{ width: "100%" }}>
                    <video src={v.secure_url} controls style={{ width: "100%", borderRadius: "8px" }} />
                    <button
                      type="button"
                      className="remove-image-btn"
                      onClick={() => removeVideo(index)}
                    >
                      <X size={12} />
                    </button>
                    <div className="gallery-item-name">{v.public_id}</div>
                  </div>
                ))}

                {uploadedVideos.length < MAX_VIDEOS && (
                  <CloudinaryUpload
                    type="service_video"
                    multiple
                    onUploaded={handleVideoUploaded}
                    label="Ajouter une vidéo"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary"
              disabled={isDisabled || isUploading}
            >
              {isDisabled ? (
                <>
                  <Loader2
                    className="loading-spinner"
                    style={{ width: 20, height: 20 }}
                  />
                  Création en cours..
                </>
              ) : (
                <>
                  <Save />
                  Créer l'annonce
                </>
              )}
            </button>
            <Link to="/admin/listings" className="btn-secondary">
              <X />
              Annuler
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Create;
