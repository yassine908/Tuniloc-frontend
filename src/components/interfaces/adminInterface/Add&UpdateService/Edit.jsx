import React, { useState, useRef, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { httpGet, httpPut, httpPostFormData } from "../../../common/http";
import { serviceImageUrl } from "../../../common/cloudinaryUrl";
import { useNavigate, Link, useParams } from "react-router-dom";
import { toast } from "@toast";
import JoditEditor from "jodit-react";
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
  Pencil,
  RefreshCw,
  Star,
} from "lucide-react";
import "./create.css";
import AmenitiesSelector from "../../../common/Amenities/AmenitiesSelector";
import LocationPicker from "../../../common/Services/LocationPicker";
import PropertyMap from "../../../common/Services/PropertyMap";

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

const Edit = ({ placeholder }) => {
  const editor = useRef(null);
  const [content, setContent]           = useState("");
  const [contentError, setContentError] = useState("");
  const [, setService]           = useState(null);
  const [isDisabled, setIsDisable]      = useState(false);

  // Tarification
  const [allowDaily, setAllowDaily]     = useState(true);
  const [allowMonthly, setAllowMonthly] = useState(false);

  // Image principale
  const [mainImage, setMainImage]             = useState(null);
  const [mainImageFile, setMainImageFile]     = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);

  // Galerie
  const [existingImages, setExistingImages] = useState([]);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [isUploading, setIsUploading]       = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const params   = useParams();
  const navigate = useNavigate();

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: placeholder || "Description complète du logement...",
      height: 280,
      toolbarButtonSize: "small",
      buttons: [
        "bold", "italic", "underline", "|",
        "ul", "ol", "|",
        "paragraph", "fontsize", "|",
        "link", "|",
        "align", "|",
        "undo", "redo",
      ],
    }),
    [placeholder]
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    getValues,
    setValue,                   // ← nécessaire pour LocationPicker
    formState: { errors },
  } = useForm({
    defaultValues: {
      latitude:  null,
      longitude: null,
    },
  });

  const watchType         = watch("type");
  const watchLocalisation = watch("localisation");
  const watchLatitude     = watch("latitude");
  const watchLongitude    = watch("longitude");

  // ─── Fetch service ────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchService = async () => {
      try {
        const res = await httpGet("services/" + params.id);

        if (!res.ok) throw new Error("Service non trouvé");

        const result = await res.json();

        if (result.status === true) {
          setService(result.data);
          setContent(result.data.full_description || "");
          setExistingImages(result.data.images ?? []);
          // backend exposes `image` (legacy column = Cloudinary secure_url or
          // local path). Some responses may also include `main_image`. Fall
          // back to the first gallery image when neither is set.
          setMainImage(
            result.data.main_image
              ?? result.data.image
              ?? (result.data.images?.[0] ?? null)
          );

          const rentalType = result.data.rental_type || "daily";
          setAllowDaily(rentalType === "daily"   || rentalType === "both");
          setAllowMonthly(rentalType === "monthly" || rentalType === "both");

          reset({
            title:             result.data.title,
            short_description: result.data.short_description || "",
            type:              result.data.type,
            price_per_day:     result.data.price_per_day    || "",
            price_per_month:   result.data.price_per_month  || "",
            localisation:      result.data.localisation,
            availability:      result.data.availability     || "available",
            amenity_ids:       result.data.amenities?.map((a) => a.id) || [],
            // ← coordonnées existantes pré-remplies
            latitude:          result.data.latitude  ?? null,
            longitude:         result.data.longitude ?? null,
          });
        } else {
          toast.error("Service non trouvé");
          navigate("/admin/listings");
        }
      } catch (error) {
        console.error("Fetch error:", error);
        toast.error("Erreur lors du chargement");
        navigate("/admin/listings");
      } finally {
        setIsLoading(false);
      }
    };

    fetchService();
  }, [params.id, reset, navigate]);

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
      toast.error(`"${file.name}" dépasse 5 MB`);
      e.target.value = "";
      return;
    }
    if (mainImagePreview) URL.revokeObjectURL(mainImagePreview);
    setMainImageFile(file);
    setMainImagePreview(URL.createObjectURL(file));
  };

  const removeNewMainImage = () => {
    if (mainImagePreview) URL.revokeObjectURL(mainImagePreview);
    setMainImageFile(null);
    setMainImagePreview(null);
  };

  // ─── Upload galerie ───────────────────────────────────────────────────────
  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const totalExisting = existingImages.length + uploadedImages.length;
    const remaining     = MAX_IMAGES - totalExisting;
    if (remaining <= 0) {
      toast.warning(`Nombre maximum d'images atteint (${MAX_IMAGES}).`);
      e.target.value = "";
      return;
    }
    if (files.length > remaining) {
      toast.warning(`Seules les ${remaining} première(s) image(s) seront ajoutées.`);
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
      const newImgs = [];
      for (const file of filesToUpload) {
        try {
          const asset = await signedUpload(file, "service_photo");
          newImgs.push({
            tempId: asset.tempId,
            previewUrl: asset.secure_url,
            name: file.name,
            public_id: asset.public_id,
          });
        } catch (err) {
          toast.error(`"${file.name}": ${err.message}`);
        }
      }
      if (newImgs.length) {
        setUploadedImages((prev) => [...prev, ...newImgs]);
        toast.success(`${newImgs.length} image(s) uploadée(s)`);
      }
    } catch (err) {
      console.error("Upload error:", err);
      toast.error("Erreur de connexion");
    }

    setIsUploading(false);
    setIsDisable(false);
    e.target.value = "";
  };

  const removeExistingImage = (id) =>
    setExistingImages((prev) => prev.filter((img) => img.id !== id));

  const removeUploadedImage = (index) => {
    setUploadedImages((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].previewUrl);
      updated.splice(index, 1);
      return updated;
    });
  };

  // ─── Soumission ───────────────────────────────────────────────────────────
  const onSubmit = async (data) => {
    const contentInvalid = !content || content.trim() === "" || content === "<p><br></p>";
    if (contentInvalid) {
      setContentError("La description complète est requise");
      toast.error("La description complète est requise");
      return;
    }
    setContentError("");

    if (allowDaily  && (!data.price_per_day   || data.price_per_day   <= 0)) {
      toast.error("Veuillez saisir un prix par jour valide");
      return;
    }
    if (allowMonthly && (!data.price_per_month || data.price_per_month <= 0)) {
      toast.error("Veuillez saisir un prix par mois valide");
      return;
    }

    setIsDisable(true);

    try {
      let rental_type = "daily";
      if (allowDaily && allowMonthly) rental_type = "both";
      else if (allowMonthly)          rental_type = "monthly";

      const payload = {
        ...data,                                              // ← latitude + longitude inclus automatiquement
        existing_image_ids: existingImages.map((img) => img.id),
        temp_image_ids:     uploadedImages.map((img) => img.tempId),
        full_description:   content,
        rental_type,
        price_per_day:   allowDaily   ? data.price_per_day   : null,
        price_per_month: allowMonthly ? data.price_per_month : null,
        amenity_ids:     getValues("amenity_ids") || [],
      };

      const res = await httpPut("services/" + params.id, payload);

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        toast.error(errBody?.message || `Erreur serveur (${res.status})`);
        setIsDisable(false);
        return;
      }

      const result = await res.json();
      if (result.status !== true) {
        toast.error(result.message || "Erreur lors de la modification");
        setIsDisable(false);
        return;
      }

      if (mainImageFile) {
        try {
          const fd = new FormData();
          fd.append("image", mainImageFile);
          await httpPostFormData(`services/${params.id}/main-image`, fd);
        } catch {
          toast.warning("Image principale non mise à jour");
        }
      }

      toast.success("Annonce modifiée avec succès !");
      navigate("/admin/listings");
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Erreur de connexion au serveur");
    } finally {
      setIsDisable(false);
    }
  };

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const TypeIcon    = watchType ? typeIcons[watchType] : Home;
  const totalImages = existingImages.length + uploadedImages.length;

  // ─── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="loading-page">
        <div className="loading-content">
          <Loader2 className="loading-spinner" />
          <p className="loading-text">Chargement de l'annonce...</p>
        </div>
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="listing-form-page">
      <div className="listing-form-container">

        {/* Back */}
        <Link to="/admin/listings" className="back-link">
          <ArrowLeft size={18} />
          Retour aux annonces
        </Link>

        {/* Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-icon"><Pencil /></div>
            <div className="header-text">
              <h1 style={{ fontStyle: "normal", fontWeight: 700 }}>Modifier l'annonce</h1>
              <p>Mettez à jour les informations du bien</p>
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

          {/* ── Section A: Informations principales ── */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-icon primary"><FileText /></div>
              <div className="section-title">
                <h2 style={{ fontStyle: "normal", fontWeight: 700 }}>Informations principales</h2>
                <p>Détails essentiels de l'annonce</p>
              </div>
            </div>
            <div className="section-content">

              <div className="form-group">
                <label>Titre de l'annonce <span className="required">*</span></label>
                <input
                  {...register("title", {
                    required:  "Le titre est requis",
                    minLength: { value: 3,   message: "Minimum 3 caractères" },
                    maxLength: { value: 100, message: "Maximum 100 caractères" },
                  })}
                  type="text"
                  className={`form-input ${errors.title ? "error" : ""}`}
                  placeholder="Ex: Magnifique villa avec vue sur mer"
                />
                {errors.title && (
                  <div className="error-message"><AlertCircle size={14} />{errors.title.message}</div>
                )}
              </div>

              <div className="form-row cols-3">
                <div className="form-group">
                  <label>Type de bien <span className="required">*</span></label>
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
                    <div className="error-message"><AlertCircle size={14} />{errors.type.message}</div>
                  )}
                </div>
                <div className="form-group">
                  <label>Disponibilité <span className="required">*</span></label>
                  <select {...register("availability")} className="form-select">
                    <option value="available">Disponible</option>
                    <option value="reserved">Réservé</option>
                  </select>
                </div>
              </div>

            </div>
          </div>

          {/* ── Section B: Tarification ── */}
          <div className="form-section pricing">
            <div className="section-header">
              <div className="section-icon"><DollarSign /></div>
              <div className="section-title">
                <h2 style={{ fontStyle: "normal", fontWeight: 700 }}>Tarification & Modalités</h2>
                <p>Définissez vos options de location et tarifs</p>
              </div>
            </div>
            <div className="section-content">

              <div className="toggle-grid">
                <div className={`toggle-card ${allowDaily ? "active" : ""}`} onClick={() => setAllowDaily(!allowDaily)}>
                  <div className="toggle-info">
                    <h4>Location journalière</h4>
                    <p>Permettre la location à la journée</p>
                  </div>
                  <div className="toggle-switch"></div>
                </div>
                <div className={`toggle-card ${allowMonthly ? "active" : ""}`} onClick={() => setAllowMonthly(!allowMonthly)}>
                  <div className="toggle-info">
                    <h4>Location mensuelle</h4>
                    <p>Permettre la location au mois</p>
                  </div>
                  <div className="toggle-switch"></div>
                </div>
              </div>

              {!allowDaily && !allowMonthly && (
                <div className="warning-alert">
                  <AlertCircle />
                  <p>Veuillez activer au moins un type de location pour définir les tarifs.</p>
                </div>
              )}

              <div className="price-cards">
                {allowDaily && (
                  <div className="price-card">
                    <label><CalendarDays size={16} />Prix par jour <span className="required">*</span></label>
                    <div className="input-with-suffix">
                      <input {...register("price_per_day", { valueAsNumber: true })} type="number" step="0.01" className="form-input" placeholder="0.00" />
                      <span className="input-suffix">DT</span>
                    </div>
                    <p className="help-text">Tarif pour les séjours courts</p>
                  </div>
                )}
                {allowMonthly && (
                  <div className="price-card">
                    <label><Calendar size={16} />Prix par mois <span className="required">*</span></label>
                    <div className="input-with-suffix">
                      <input {...register("price_per_month", { valueAsNumber: true })} type="number" step="0.01" className="form-input" placeholder="0.00" />
                      <span className="input-suffix">DT</span>
                    </div>
                    <p className="help-text">Tarif préférentiel longue durée</p>
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* ── Section C: Descriptions ── */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-icon success"><FileText /></div>
              <div className="section-title">
                <h2 style={{ fontStyle: "normal", fontWeight: 700 }}>Descriptions</h2>
                <p>Décrivez votre bien de manière attractive</p>
              </div>
            </div>
            <div className="section-content">

              <div className="form-group">
                <label>Description courte <span className="required">*</span></label>
                <textarea
                  {...register("short_description", {
                    required:  "Description requise",
                    minLength: { value: 10,  message: "Minimum 10 caractères" },
                    maxLength: { value: 500, message: "Maximum 500 caractères" },
                  })}
                  className={`form-textarea ${errors.short_description ? "error" : ""}`}
                  rows={3}
                  placeholder="Résumé accrocheur (10-500 caractères)"
                />
                {errors.short_description && (
                  <div className="error-message"><AlertCircle size={14} />{errors.short_description.message}</div>
                )}
              </div>

              <div className="form-group">
                <label>Description complète <span className="required">*</span></label>
                <div className={`editor-wrapper ${contentError ? "error" : ""}`}>
                  <JoditEditor
                    ref={editor}
                    value={content}
                    config={config}
                    onBlur={(newContent) => {
                      setContent(newContent);
                      if (newContent && newContent.trim() !== "" && newContent !== "<p><br></p>") {
                        setContentError("");
                      }
                    }}
                  />
                </div>
                {contentError
                  ? <div className="error-message"><AlertCircle size={14} />{contentError}</div>
                  : <p className="help-text">Décrivez en détail les caractéristiques et atouts</p>
                }
              </div>

            </div>
          </div>

          {/* ── Section D: Emplacement ── */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-icon warning"><MapPin /></div>
              <div className="section-title">
                <h2 style={{ fontStyle: "normal", fontWeight: 700 }}>Emplacement</h2>
                <p>Localisation et position exacte du bien</p>
              </div>
            </div>
            <div className="section-content">

              {/* Adresse textuelle */}
              <div className="form-group">
                <label>Adresse / Localisation <span className="required">*</span></label>
                <input
                  {...register("localisation", {
                    required:  "L'adresse est requise",
                    minLength: { value: 5, message: "Minimum 5 caractères" },
                  })}
                  type="text"
                  className={`form-input ${errors.localisation ? "error" : ""}`}
                  placeholder="Ex: Hammamet, Cap Bon, Tunisie"
                />
                {errors.localisation && (
                  <div className="error-message"><AlertCircle size={14} />{errors.localisation.message}</div>
                )}
              </div>

              {/* Champs cachés — envoyés avec le payload */}
              <input type="hidden" {...register("latitude")} />
              <input type="hidden" {...register("longitude")} />

              {/*
                LocationPicker reçoit les coordonnées existantes via value={}
                → le pin s'affiche immédiatement sur la carte en mode Edit
                → le propriétaire peut le déplacer pour corriger la position
              */}
              <LocationPicker
                address={watchLocalisation}
                value={
                  watch("latitude") && watch("longitude")
                    ? { lat: Number(watch("latitude")), lng: Number(watch("longitude")) }
                    : null
                }
                onChange={(coords) => {
                  if (coords) {
                    setValue("latitude",  coords.lat, { shouldDirty: true });
                    setValue("longitude", coords.lng, { shouldDirty: true });
                  } else {
                    setValue("latitude",  null);
                    setValue("longitude", null);
                  }
                }}
              />

              {/* ── Aperçu carte du bien ── */}
              {watchLatitude && watchLongitude && (
                <div style={{ marginTop: "1.25rem" }}>
                  <p style={{ fontSize: "0.82rem", fontWeight: 600, color: "#6b7280", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                    <i className="bi bi-map" /> Aperçu de la position sur la carte publique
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

          {/* ── Section E: Équipements ── */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-icon success"><Star /></div>
              <div className="section-title">
                <h2 style={{ fontStyle: "normal", fontWeight: 700 }}>Équipements</h2>
                <p>Sélectionnez les équipements disponibles</p>
              </div>
            </div>
            <div className="section-content">
              <AmenitiesSelector
                control={control}
                name="amenity_ids"
                defaultValue={getValues("amenity_ids") || []}
              />
            </div>
          </div>

          {/* ── Section F: Médias ── */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-icon purple"><Images /></div>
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
                <p className="image-help-text">Image de couverture. Formats JPG, PNG, GIF - Max 5 MB</p>

                {/* Image existante */}
                {mainImage && !mainImagePreview && (
                  <div className="main-image-preview">
                    <img
                      src={serviceImageUrl(mainImage, "small")
                        || "https://placehold.co/400x300/0A3D62/ffffff?text=Image"}
                      alt="Image actuelle"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://placehold.co/400x300/0A3D62/ffffff?text=Image";
                      }}
                    />
                    <span className="image-badge">Actuelle</span>
                  </div>
                )}

                {/* Nouvelle image */}
                {mainImagePreview && (
                  <div className="main-image-preview new">
                    <img src={mainImagePreview} alt="Nouvelle image" />
                    <button type="button" className="remove-image-btn" onClick={removeNewMainImage}>
                      <X size={14} />
                    </button>
                    <span className="image-badge new">Nouvelle</span>
                    <p className="image-filename new">{mainImageFile?.name}</p>
                  </div>
                )}

                {!mainImagePreview && (
                  <label className="upload-zone" style={{ marginTop: mainImage ? "1rem" : 0 }}>
                    <RefreshCw />
                    <span>{mainImage ? "Changer l'image" : "Ajouter une image"}</span>
                    <input type="file" accept="image/jpeg,image/png,image/jpg,image/gif" onChange={handleMainImage} />
                  </label>
                )}
              </div>

              {/* Galerie */}
              <div className="image-section">
                <div className="image-section-header">
                  <label>Galerie d'images</label>
                  <span className={`image-count ${totalImages >= 4 ? "success" : "warning"}`}>
                    {totalImages}/{MAX_IMAGES}
                  </span>
                </div>
                <p className="image-help-text">Formats JPG, PNG, GIF - Max 5 MB par image</p>

                {existingImages.length > 0 && (
                  <>
                    <p className="gallery-label">Images actuelles :</p>
                    <div className="gallery-grid">
                      {existingImages.map((img) => (
                        <div key={img.id} className="gallery-item">
                          <img
                            src={serviceImageUrl(img, "thumb")
                              || "https://placehold.co/120x90/0A3D62/ffffff?text=Photo"}
                            alt={img.name || img.public_id || "Image galerie"}
                            loading="lazy"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://placehold.co/120x90/0A3D62/ffffff?text=Photo";
                            }}
                          />
                          <button type="button" className="remove-image-btn" onClick={() => removeExistingImage(img.id)}>
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {uploadedImages.length > 0 && (
                  <>
                    <p className="gallery-label new">Nouvelles images :</p>
                    <div className="gallery-grid">
                      {uploadedImages.map((img, index) => (
                        <div key={img.tempId} className="gallery-item new">
                          <img src={img.previewUrl} alt={img.name} />
                          <button type="button" className="remove-image-btn" onClick={() => removeUploadedImage(index)}>
                            <X size={12} />
                          </button>
                          <div className="gallery-item-name">{img.name}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {totalImages < MAX_IMAGES && (
                  <label
                    className={`upload-zone-inline ${isUploading ? "disabled" : ""}`}
                    style={{ width: "120px", marginTop: "0.75rem" }}
                  >
                    {isUploading ? <Loader2 className="loading-spinner" /> : <ImagePlus />}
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

                {totalImages >= MAX_IMAGES && (
                  <p className="help-text" style={{ color: "var(--form-warning)", marginTop: "0.75rem" }}>
                    <BadgeCheck size={14} style={{ marginRight: "4px", verticalAlign: "middle" }} />
                    Nombre maximum d'images atteint
                  </p>
                )}
              </div>

            </div>
          </div>

          {/* ── Actions ── */}
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={isDisabled || isUploading}>
              {isDisabled ? (
                <><Loader2 className="loading-spinner" style={{ width: 20, height: 20 }} />Modification en cours...</>
              ) : (
                <><Save />Enregistrer les modifications</>
              )}
            </button>
            <Link to="/admin/listings" className="btn-secondary">
              <X />Annuler
            </Link>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Edit;