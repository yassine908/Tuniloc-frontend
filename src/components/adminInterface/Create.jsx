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
  const [isDisabled, setIsDisable] = useState(false);

  // Chaque entrée : { tempId: number, previewUrl: string, name: string }
  const [uploadedImages, setUploadedImages] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const config = useMemo(
    () => ({ readonly: false, placeholder: placeholder || "content" }),
    [placeholder]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const navigate = useNavigate();

  // ─── Upload d'une ou plusieurs images vers /temp-images ───────────────────
  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    // Vérifier qu'on ne dépasse pas MAX_IMAGES
    const remaining = MAX_IMAGES - uploadedImages.length;
    if (files.length > remaining) {
      toast.warning(
        `Vous pouvez encore ajouter ${remaining} image(s). Seules les ${remaining} premières seront prises en compte.`
      );
    }
    const filesToUpload = files.slice(0, remaining);

    // Validation rapide côté client
    for (const file of filesToUpload) {
      if (!file.type.startsWith("image/")) {
        toast.error(`"${file.name}" n'est pas une image valide`);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`"${file.name}" dépasse la taille maximale de 5MB`);
        return;
      }
    }

    setIsUploading(true);
    setIsDisable(true);

    try {
      // Envoyer TOUTES les images en une seule requête
      // Laravel attend : image[] → validé comme 'image' => 'required|array'
      const formData = new FormData();
      filesToUpload.forEach((file, i) => {
        formData.append(`image[${i}]`, file);
      });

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
            Object.values(result.errors || {})?.[0]?.[0] ||
            "Erreur lors de l'upload";
          toast.error(firstErr);
        } else {
          // data: [{id, name}, ...]
          const savedList = Array.isArray(result.data) ? result.data : [result.data];

          const newImages = filesToUpload
            .map((file, i) => {
              const saved = savedList[i];
              if (!saved?.id) return null;
              return {
                tempId: saved.id,
                previewUrl: URL.createObjectURL(file),
                name: file.name,
              };
            })
            .filter(Boolean);

          setUploadedImages((prev) => [...prev, ...newImages]);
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

  // ─── Supprimer une image de la liste locale (pas de DELETE back) ───────────
  const removeImage = (index) => {
    setUploadedImages((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].previewUrl);
      updated.splice(index, 1);
      return updated;
    });
  };

  // ─── Soumission du formulaire ─────────────────────────────────────────────
  const onSubmit = async (data) => {
    if (!content || content.trim() === "" || content === "<p><br></p>") {
      toast.error("La description complète est requise");
      return;
    }

    if (uploadedImages.length < MIN_IMAGES) {
      toast.error(`Vous devez ajouter au minimum ${MIN_IMAGES} images`);
      return;
    }

    setIsDisable(true);

    try {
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

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const result = await res.json();

      if (result.status === true) {
        toast.success("Annonce créée avec succès !");
        navigate("/admin/listings");
      } else {
        const errorMsg =
          result.message || result.errors || "Erreur lors de la création";
        toast.error(typeof errorMsg === "string" ? errorMsg : "Erreur lors de la création");
      }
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
              })}
              type="text"
              className={`form-control ${errors.title ? "is-invalid" : ""}`}
              placeholder="Titre de l'annonce"
            />
            {errors.title && <p className="text-danger">{errors.title.message}</p>}
          </div>

          {/* Availability */}
          <div className="mb-3">
            <label className="form-label">Disponibilité *</label>
            <select
              className={`form-control ${errors.availability ? "is-invalid" : ""}`}
              {...register("availability", { required: "La disponibilité est requise" })}
            >
              <option value="available">Disponible</option>
              <option value="reserved">Réservé</option>
            </select>
            {errors.availability && <p className="text-danger">{errors.availability.message}</p>}
          </div>

          {/* Slug */}
          <div className="mb-3">
            <label className="form-label">Slug *</label>
            <input
              {...register("slug", {
                required: "Le slug est requis",
                pattern: {
                  value: /^[a-z0-9-]+$/,
                  message: "Le slug ne peut contenir que des lettres minuscules, chiffres et tirets",
                },
              })}
              type="text"
              className={`form-control ${errors.slug ? "is-invalid" : ""}`}
              placeholder="exemple-de-slug"
            />
            {errors.slug && <p className="text-danger">{errors.slug.message}</p>}
          </div>

          {/* Short Description */}
          <div className="mb-3">
            <label className="form-label">Description courte *</label>
            <textarea
              {...register("content", {
                required: "La description courte est requise",
                minLength: { value: 10, message: "La description doit contenir au moins 10 caractères" },
              })}
              className={`form-control ${errors.content ? "is-invalid" : ""}`}
              placeholder="Description courte de l'annonce"
              rows="3"
            />
            {errors.content && <p className="text-danger">{errors.content.message}</p>}
          </div>

          {/* Description longue */}
          <div className="mb-3">
            <label className="form-label">Description complète *</label>
            <JoditEditor
              ref={editor}
              value={content}
              config={config}
              onBlur={(newContent) => setContent(newContent)}
            />
            <small className="form-text text-muted">Cette description complète est obligatoire</small>
          </div>

          {/* Type */}
          <div className="mb-3">
            <label className="form-label">Type *</label>
            <select
              className={`form-control ${errors.type ? "is-invalid" : ""}`}
              {...register("type", { required: "Le type est requis" })}
            >
              <option value="">-- Sélectionner un type --</option>
              <option value="apartment">Appartement</option>
              <option value="house">Maison</option>
              <option value="villa">Villa</option>
            </select>
            {errors.type && <p className="text-danger">{errors.type.message}</p>}
          </div>

          {/* Status */}
          <div className="mb-3">
            <label className="form-label">Statut *</label>
            <select
              className={`form-control ${errors.status ? "is-invalid" : ""}`}
              {...register("status", { required: "Le statut est requis" })}
            >
              <option value="">-- Sélectionner un statut --</option>
              <option value="1">Actif</option>
              <option value="0">Inactif</option>
            </select>
            {errors.status && <p className="text-danger">{errors.status.message}</p>}
          </div>

          {/* Price */}
          <div className="mb-3">
            <label className="form-label">Prix (DT) *</label>
            <input
              {...register("price", {
                required: "Le prix est requis",
                min: { value: 0, message: "Le prix doit être positif" },
              })}
              type="number"
              step="0.01"
              className={`form-control ${errors.price ? "is-invalid" : ""}`}
              placeholder="Prix en dinars"
            />
            {errors.price && <p className="text-danger">{errors.price.message}</p>}
          </div>

          {/* Localisation */}
          <div className="mb-3">
            <label className="form-label">Localisation *</label>
            <input
              {...register("localisation", {
                required: "L'adresse est requise",
                minLength: { value: 5, message: "L'adresse doit contenir au moins 5 caractères" },
              })}
              type="text"
              className={`form-control ${errors.localisation ? "is-invalid" : ""}`}
              placeholder="Adresse complète"
            />
            {errors.localisation && <p className="text-danger">{errors.localisation.message}</p>}
          </div>

          {/* ─── Images Upload ─────────────────────────────────────── */}
          <div className="mb-3">
            <label className="form-label">
              Images *{" "}
              <span className={uploadedImages.length < MIN_IMAGES ? "text-danger" : "text-success"}>
                ({uploadedImages.length}/{MAX_IMAGES} — minimum {MIN_IMAGES} requises)
              </span>
            </label>

            {/* Zone de sélection */}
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
                  Formats: JPG, PNG, GIF. Taille max: 5MB par image.
                  {isUploading && <span className="text-info"> Upload en cours...</span>}
                </small>
              </div>
            )}

            {uploadedImages.length >= MAX_IMAGES && (
              <p className="text-warning mt-1">
                Nombre maximum d'images atteint ({MAX_IMAGES}).
              </p>
            )}

            {/* Grille de prévisualisation */}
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
                    style={{ position: "relative", border: "1px solid #ddd", borderRadius: "6px", overflow: "hidden" }}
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
          {/* ─────────────────────────────────────────────────────── */}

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