import React, { useState, useRef, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { apiUrl, token, fileUrl } from "../common/http";
import { useNavigate, Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import JoditEditor from "jodit-react";
import "../../css/adminInetrface/create.css";

const Edit = ({ placeholder }) => {
  const editor = useRef(null);
  const [content, setContent] = useState("");
  const [contentError, setContentError] = useState("");
  const [service, setService] = useState(null);
  const [isDisabled, setIsDisable] = useState(false);

  // Image principale existante : {id, name} | null
  const [mainImage, setMainImage] = useState(null);
  // Nouveau fichier image principale sélectionné localement
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);

  // Galerie : images existantes [{id, name}] + nouvelles [{tempId, previewUrl, name}]
  const [existingImages, setExistingImages] = useState([]);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const MAX_IMAGES = 10;
  const [isLoading, setIsLoading] = useState(true);
  const params = useParams();
  const navigate = useNavigate();

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: placeholder || "Description complète du service...",
    }),
    [placeholder]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    const fetchService = async () => {
      try {
        const res = await fetch(apiUrl + "services/" + params.id, {
          method: "GET",
          headers: {
            "content-type": "application/json",
            accept: "application/json",
            Authorization: "Bearer " + token(),
          },
        });

        if (!res.ok) throw new Error("Service non trouvé");

        const result = await res.json();

        if (result.status === true) {
          setService(result.data);
          setContent(result.data.full_description || "");
          setExistingImages(result.data.images ?? []);
          setMainImage(result.data.main_image ?? null);

          reset({
            title: result.data.title,
            short_description: result.data.short_description || "",
            type: result.data.type,
            status: result.data.status?.toString() || "1",
            price: result.data.price,
            localisation: result.data.localisation,
            availability: result.data.availability || "available",
          });
        } else {
          toast.error("Service non trouvé");
          navigate("/admin/listings");
        }
      } catch (error) {
        console.error("Fetch error:", error);
        toast.error("Erreur lors du chargement du service");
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
      toast.error(`"${file.name}" dépasse la taille maximale de 5 MB`);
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
    const remaining = MAX_IMAGES - totalExisting;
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
        toast.error(errBody?.message || `Erreur serveur (${res.status})`);
      } else {
        const result = await res.json();
        if (result.status === false) {
          const firstErr =
            Object.values(result.errors || {})?.[0]?.[0] || "Erreur lors de l'upload";
          toast.error(firstErr);
        } else {
          const savedList = Array.isArray(result.data) ? result.data : [result.data];
          const newImgs = filesToUpload
            .map((file, i) => {
              const saved = savedList[i];
              if (!saved?.id) return null;
              return { tempId: saved.id, previewUrl: URL.createObjectURL(file), name: file.name };
            })
            .filter(Boolean);
          setUploadedImages((prev) => [...prev, ...newImgs]);
          toast.success(`${newImgs.length} image(s) uploadée(s) ✓`);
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

  const removeExistingImage = (id) => {
    setExistingImages((prev) => prev.filter((img) => img.id !== id));
  };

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

    setIsDisable(true);

    try {
      // Étape 1 — Modifier le service
      const payload = {
        ...data,
        existing_image_ids: existingImages.map((img) => img.id),
        temp_image_ids: uploadedImages.map((img) => img.tempId),
        full_description: content,
      };

      const res = await fetch(apiUrl + "services/" + params.id, {
        method: "PUT",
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
        const errorMsg = result.message || result.errors || "Erreur lors de la modification";
        toast.error(typeof errorMsg === "string" ? errorMsg : "Erreur lors de la modification");
        setIsDisable(false);
        return;
      }

      // Étape 2 — Uploader la nouvelle image principale si fournie
      if (mainImageFile) {
        try {
          const fd = new FormData();
          fd.append("image", mainImageFile);
          const mainRes = await fetch(apiUrl + `services/${params.id}/main-image`, {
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
              `Annonce modifiée, mais l'image principale n'a pas pu être mise à jour : ${errBody?.message || mainRes.status}`
            );
          } else {
            const mainResult = await mainRes.json();
            if (mainResult.status === false) {
              toast.warning("Annonce modifiée, mais l'image principale n'a pas pu être enregistrée");
            }
          }
        } catch {
          toast.warning("Annonce modifiée, mais erreur lors de l'upload de l'image principale");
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

  if (isLoading) {
    return (
      <div className="main-content">
        <div className="create-page">
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <Link to="/admin/listings" className="btn-create">
        <span className="icon">←</span> Back
      </Link>

      <div className="create-page">
        <h1>Modifier l'annonce</h1>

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

          {/* ─── Image principale ──────────────────────────────────── */}
          <div className="mb-3">
            <label className="form-label">Image principale</label>
            <small className="form-text text-muted d-block mb-2">
              Image de couverture affichée dans les listings. Optionnelle — formats JPG, PNG, GIF, max 5 MB.
            </small>

            {/* Image existante (affiché seulement si pas de nouvelle sélection) */}
            {mainImage && !mainImagePreview && (
              <div style={{ marginBottom: "8px" }}>
                <div style={{ display: "inline-block", position: "relative" }}>
                  <img
                    src={fileUrl + "uploads/services/small/" + mainImage.name}
                    alt="Image principale actuelle"
                    style={{
                      width: "200px",
                      height: "130px",
                      objectFit: "cover",
                      borderRadius: "6px",
                      border: "2px solid #0A3D62",
                      display: "block",
                    }}
                  />
                </div>
                <div style={{ fontSize: "11px", marginTop: "3px", color: "#6c757d" }}>
                  Image actuelle
                </div>
              </div>
            )}

            {/* Aperçu du nouveau fichier sélectionné */}
            {mainImagePreview && (
              <div style={{ marginBottom: "8px" }}>
                <div style={{ display: "inline-block", position: "relative" }}>
                  <img
                    src={mainImagePreview}
                    alt="Aperçu nouvelle image principale"
                    style={{
                      width: "200px",
                      height: "130px",
                      objectFit: "cover",
                      borderRadius: "6px",
                      border: "2px solid #28a745",
                      display: "block",
                    }}
                  />
                  <button
                    type="button"
                    onClick={removeNewMainImage}
                    title="Annuler le changement"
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
                <div style={{ fontSize: "11px", marginTop: "3px", color: "#28a745" }}>
                  Nouvelle : {mainImageFile?.name}
                </div>
              </div>
            )}

            {/* Input fichier (caché quand un nouveau fichier est déjà sélectionné) */}
            {!mainImagePreview && (
              <div>
                <input
                  type="file"
                  className="form-control"
                  accept="image/jpeg,image/png,image/jpg,image/gif"
                  onChange={handleMainImage}
                />
                {mainImage && (
                  <small className="form-text text-muted">
                    Sélectionner un fichier pour remplacer l'image actuelle
                  </small>
                )}
              </div>
            )}

            {mainImagePreview && (
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary mt-1"
                onClick={removeNewMainImage}
              >
                Annuler le changement
              </button>
            )}
          </div>

          {/* ─── Images galerie ────────────────────────────────────── */}
          <div className="mb-3">
            <label className="form-label">
              Images galerie ({existingImages.length + uploadedImages.length}/{MAX_IMAGES})
            </label>

            {/* Images existantes */}
            {existingImages.length > 0 && (
              <div className="mb-2">
                <small className="form-text text-muted d-block mb-1">Images actuelles :</small>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
                    gap: "8px",
                  }}
                >
                  {existingImages.map((img) => (
                    <div
                      key={img.id}
                      style={{
                        position: "relative",
                        border: "1px solid #ddd",
                        borderRadius: "6px",
                        overflow: "hidden",
                      }}
                    >
                      <img
                        src={fileUrl + "uploads/services/small/" + img.name}
                        alt={img.name}
                        style={{ width: "100%", height: "90px", objectFit: "cover", display: "block" }}
                      />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(img.id)}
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
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Nouvelles images uploadées */}
            {uploadedImages.length > 0 && (
              <div className="mb-2">
                <small className="form-text text-muted d-block mb-1">Nouvelles images :</small>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
                    gap: "8px",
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
                        onClick={() => removeUploadedImage(index)}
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
              </div>
            )}

            {/* Input ajout d'images */}
            {existingImages.length + uploadedImages.length < MAX_IMAGES ? (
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
            ) : (
              <p className="text-warning mt-1">Nombre maximum d'images atteint ({MAX_IMAGES}).</p>
            )}
          </div>

          <div className="d-flex gap-2">
            <button disabled={isDisabled || isUploading} type="submit" className="btn btn-primary">
              {isDisabled ? "Modification en cours..." : "Modifier l'annonce"}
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

export default Edit;
