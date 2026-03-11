import React, { useState, useRef, useMemo } from "react";
import { useForm } from "react-hook-form";
import { apiUrl, token } from "../common/http";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import JoditEditor from "jodit-react";
import "../../css/adminInetrface/create.css";

const MIN_IMAGES = 4;
const MAX_IMAGES = 10;

const Create = ({ placeholder }) => {
  const editor = useRef(null);
  const [content, setContent] = useState("");
  const [contentError, setContentError] = useState("");
  const [isDisabled, setIsDisable] = useState(false);

  // Image principale séparée
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);

  // Galerie : { tempId, previewUrl, name }
  const [uploadedImages, setUploadedImages] = useState([]);
  const [imagesError, setImagesError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const config = useMemo(
    () => ({ readonly: false, placeholder: placeholder || "Description complète du service..." }),
    [placeholder]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const navigate = useNavigate();

  // ─── Image principale (sélection locale, uploadée après création) ─────────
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

  // ─── Upload galerie vers /temp-images ─────────────────────────────────────
  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remaining = MAX_IMAGES - uploadedImages.length;
    if (files.length > remaining) {
      toast.warning(
        `Vous pouvez encore ajouter ${remaining} image(s). Seules les ${remaining} premières seront prises en compte.`
      );
    }
    const filesToUpload = files.slice(0, remaining);

    for (const file of filesToUpload) {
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
    }

    setIsUploading(true);
    setIsDisable(true);

    try {
      const formData = new FormData();
      filesToUpload.forEach((file, i) => formData.append(`image[${i}]`, file));

      const res = await fetch(apiUrl + "temp-images", {
        method: "POST",
        headers: {
          accept: "application/json",
          Authorization: "Bearer " + token(),
        },
        body: formData,
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        const msg =
          errBody?.message ||
          errBody?.errors?.["image"]?.[0] ||
          `Erreur serveur (${res.status})`;
        toast.error(msg);
      } else {
        const result = await res.json();
        if (result.status === false) {
          const firstErr =
            Object.values(result.errors || {})?.[0]?.[0] || "Erreur lors de l'upload";
          toast.error(firstErr);
        } else {
          const savedList = Array.isArray(result.data) ? result.data : [result.data];
          const newImages = filesToUpload
            .map((file, i) => {
              const saved = savedList[i];
              if (!saved?.id) return null;
              return { tempId: saved.id, previewUrl: URL.createObjectURL(file), name: file.name };
            })
            .filter(Boolean);
          setUploadedImages((prev) => {
            const next = [...prev, ...newImages];
            if (next.length >= MIN_IMAGES) setImagesError("");
            return next;
          });
          toast.success(`${newImages.length} image(s) uploadée(s) avec succès ✓`);
        }
      }
    } catch (err) {
      console.error("Upload error:", err);
      toast.error("Erreur de connexion lors de l'upload");
    }

    setIsUploading(false);
    setIsDisable(false);
    e.target.value = "";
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
    // Validation inline de la description complète
    const contentInvalid = !content || content.trim() === "" || content === "<p><br></p>";
    if (contentInvalid) {
      setContentError("La description complète est requise");
      toast.error("La description complète est requise");
      return;
    }
    setContentError("");

    // Validation inline du nombre d'images galerie
    if (uploadedImages.length < MIN_IMAGES) {
      setImagesError(
        `Veuillez ajouter au minimum ${MIN_IMAGES} images (actuellement ${uploadedImages.length})`
      );
      toast.error(`Veuillez ajouter au minimum ${MIN_IMAGES} images`);
      return;
    }
    setImagesError("");

    setIsDisable(true);

    try {
      // Étape 1 — Créer le service
      const payload = {
        ...data,
        temp_image_ids: uploadedImages.map((img) => img.tempId),
        full_description: content,
      };

      const res = await fetch(apiUrl + "services", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
          Authorization: "Bearer " + token(),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        const msg = errBody?.message || `Erreur serveur (${res.status})`;
        toast.error(msg);
        setIsDisable(false);
        return;
      }

      const result = await res.json();

      if (result.status !== true) {
        const errorMsg = result.message || result.errors || "Erreur lors de la création";
        toast.error(typeof errorMsg === "string" ? errorMsg : "Erreur lors de la création");
        setIsDisable(false);
        return;
      }

      const newId = result.data?.id;

      // Étape 2 — Uploader l'image principale si fournie
      if (mainImageFile && newId) {
        try {
          const fd = new FormData();
          fd.append("image", mainImageFile);
          const mainRes = await fetch(apiUrl + `services/${newId}/main-image`, {
            method: "POST",
            headers: {
              accept: "application/json",
              Authorization: "Bearer " + token(),
            },
            body: fd,
          });
          if (!mainRes.ok) {
            const errBody = await mainRes.json().catch(() => ({}));
            toast.warning(
              `Annonce créée, mais l'upload de l'image principale a échoué : ${errBody?.message || mainRes.status}`
            );
          } else {
            const mainResult = await mainRes.json();
            if (mainResult.status === false) {
              toast.warning("Annonce créée, mais l'image principale n'a pas pu être enregistrée");
            }
          }
        } catch {
          toast.warning("Annonce créée, mais erreur lors de l'upload de l'image principale");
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

  return (
    <div className="main-content">
      <Link to="/admin/listings" className="btn-create">
        <span className="icon">←</span> Back
      </Link>

      <div className="create-page">
        <h1>Créer une nouvelle annonce</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="create-form">

          {/* Titre */}
          <div className="mb-3">
            <label className="form-label">Titre *</label>
            <input
              {...register("title", {
                required: "Le titre est requis",
                minLength: { value: 3, message: "Le titre doit contenir au moins 3 caractères" },
                maxLength: { value: 100, message: "Le titre ne peut pas dépasser 100 caractères" },
              })}
              type="text"
              className={`form-control ${errors.title ? "is-invalid" : ""}`}
              placeholder="Titre de l'annonce"
            />
            {errors.title && (
              <div className="invalid-feedback d-block">{errors.title.message}</div>
            )}
          </div>

          {/* Disponibilité */}
          <div className="mb-3">
            <label className="form-label">Disponibilité *</label>
            <select
              className={`form-control ${errors.availability ? "is-invalid" : ""}`}
              {...register("availability", { required: "Veuillez sélectionner la disponibilité" })}
            >
              <option value="">-- Sélectionner --</option>
              <option value="available">Disponible</option>
              <option value="reserved">Réservé</option>
            </select>
            {errors.availability && (
              <div className="invalid-feedback d-block">{errors.availability.message}</div>
            )}
          </div>

          {/* Description courte */}
          <div className="mb-3">
            <label className="form-label">Description courte *</label>
            <textarea
              {...register("short_description", {
                required: "La description courte est requise",
                minLength: { value: 10, message: "La description doit contenir au moins 10 caractères" },
                maxLength: { value: 500, message: "La description courte ne peut pas dépasser 500 caractères" },
              })}
              className={`form-control ${errors.short_description ? "is-invalid" : ""}`}
              placeholder="Description courte de l'annonce (10–500 caractères)"
              rows="3"
            />
            {errors.short_description && (
              <div className="invalid-feedback d-block">{errors.short_description.message}</div>
            )}
          </div>

          {/* Description complète */}
          <div className="mb-3">
            <label className="form-label">Description complète *</label>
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
            {contentError ? (
              <div className="text-danger mt-1" style={{ fontSize: "0.875rem" }}>
                {contentError}
              </div>
            ) : (
              <small className="form-text text-muted">Contenu riche obligatoire</small>
            )}
          </div>

          {/* Type */}
          <div className="mb-3">
            <label className="form-label">Type *</label>
            <select
              className={`form-control ${errors.type ? "is-invalid" : ""}`}
              {...register("type", { required: "Veuillez sélectionner un type" })}
            >
              <option value="">-- Sélectionner un type --</option>
              <option value="apartment">Appartement</option>
              <option value="house">Maison</option>
              <option value="villa">Villa</option>
            </select>
            {errors.type && (
              <div className="invalid-feedback d-block">{errors.type.message}</div>
            )}
          </div>

          {/* Statut */}
          <div className="mb-3">
            <label className="form-label">Statut *</label>
            <select
              className={`form-control ${errors.status ? "is-invalid" : ""}`}
              {...register("status", { required: "Veuillez sélectionner un statut" })}
            >
              <option value="">-- Sélectionner un statut --</option>
              <option value="1">Actif</option>
              <option value="0">Inactif</option>
            </select>
            {errors.status && (
              <div className="invalid-feedback d-block">{errors.status.message}</div>
            )}
          </div>

          {/* Prix */}
          <div className="mb-3">
            <label className="form-label">Prix (DT) *</label>
            <input
              {...register("price", {
                required: "Le prix est requis",
                valueAsNumber: true,
                min: { value: 1, message: "Le prix doit être supérieur à 0" },
                max: { value: 9999999, message: "Le prix semble incorrect" },
              })}
              type="number"
              step="0.01"
              className={`form-control ${errors.price ? "is-invalid" : ""}`}
              placeholder="Prix en dinars"
            />
            {errors.price && (
              <div className="invalid-feedback d-block">{errors.price.message}</div>
            )}
          </div>

          {/* Localisation */}
          <div className="mb-3">
            <label className="form-label">Localisation *</label>
            <input
              {...register("localisation", {
                required: "L'adresse est requise",
                minLength: { value: 5, message: "L'adresse doit contenir au moins 5 caractères" },
                maxLength: { value: 200, message: "L'adresse ne peut pas dépasser 200 caractères" },
              })}
              type="text"
              className={`form-control ${errors.localisation ? "is-invalid" : ""}`}
              placeholder="Adresse complète"
            />
            {errors.localisation && (
              <div className="invalid-feedback d-block">{errors.localisation.message}</div>
            )}
          </div>

          {/* ─── Image principale ─────────────────────────────────────── */}
          <div className="mb-3">
            <label className="form-label">Image principale</label>
            <small className="form-text text-muted d-block mb-2">
              Image de couverture affichée dans les listings. Optionnelle — formats JPG, PNG, GIF, max 5 MB.
            </small>

            {mainImagePreview ? (
              <div>
                <div style={{ display: "inline-block", position: "relative", marginBottom: "6px" }}>
                  <img
                    src={mainImagePreview}
                    alt="Aperçu image principale"
                    style={{
                      width: "200px",
                      height: "130px",
                      objectFit: "cover",
                      borderRadius: "6px",
                      border: "2px solid #0A3D62",
                      display: "block",
                    }}
                  />
                  <button
                    type="button"
                    onClick={removeMainImage}
                    title="Supprimer l'image principale"
                    style={{
                      position: "absolute",
                      top: "4px",
                      right: "4px",
                      background: "rgba(220,53,69,0.9)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "50%",
                      width: "24px",
                      height: "24px",
                      cursor: "pointer",
                      fontSize: "14px",
                      lineHeight: "1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    ×
                  </button>
                </div>
                <div style={{ fontSize: "11px", color: "#6c757d", marginBottom: "4px" }}>
                  {mainImageFile?.name}
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={removeMainImage}
                >
                  Changer l'image principale
                </button>
              </div>
            ) : (
              <input
                type="file"
                className="form-control"
                accept="image/jpeg,image/png,image/jpg,image/gif"
                onChange={handleMainImage}
              />
            )}
          </div>

          {/* ─── Images galerie ───────────────────────────────────────── */}
          <div className="mb-3">
            <label className="form-label">
              Images galerie *{" "}
              <span className={uploadedImages.length < MIN_IMAGES ? "text-danger" : "text-success"}>
                ({uploadedImages.length}/{MAX_IMAGES} — minimum {MIN_IMAGES} requises)
              </span>
            </label>

            {uploadedImages.length < MAX_IMAGES && (
              <div>
                <input
                  type="file"
                  className="form-control"
                  accept="image/jpeg,image/png,image/jpg,image/gif"
                  multiple
                  onChange={handleFiles}
                  disabled={isUploading}
                />
                <small className="form-text text-muted">
                  Formats : JPG, PNG, GIF. Taille max : 5 MB par image.
                  {isUploading && <span className="text-info"> Upload en cours...</span>}
                </small>
              </div>
            )}

            {uploadedImages.length >= MAX_IMAGES && (
              <p className="text-warning mt-1">Nombre maximum d'images atteint ({MAX_IMAGES}).</p>
            )}

            {imagesError && (
              <div className="text-danger mt-1" style={{ fontSize: "0.875rem" }}>
                {imagesError}
              </div>
            )}

            {uploadedImages.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
                  gap: "10px",
                  marginTop: "12px",
                }}
              >
                {uploadedImages.map((img, index) => (
                  <div
                    key={img.tempId}
                    style={{
                      position: "relative",
                      border: "1px solid #ddd",
                      borderRadius: "6px",
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={img.previewUrl}
                      alt={img.name}
                      style={{ width: "100%", height: "90px", objectFit: "cover", display: "block" }}
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      title="Supprimer"
                      style={{
                        position: "absolute",
                        top: "4px",
                        right: "4px",
                        background: "rgba(220,53,69,0.85)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "50%",
                        width: "22px",
                        height: "22px",
                        cursor: "pointer",
                        fontSize: "13px",
                        lineHeight: "1",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      ×
                    </button>
                    <div
                      style={{
                        fontSize: "11px",
                        padding: "2px 4px",
                        backgroundColor: "#f8f9fa",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {img.name}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="d-flex gap-2">
            <button
              disabled={isDisabled || isUploading}
              type="submit"
              className="btn btn-primary"
            >
              {isDisabled ? "Création en cours..." : "Créer l'annonce"}
            </button>
            <Link to="/admin/listings" className="btn btn-secondary">
              Annuler
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Create;