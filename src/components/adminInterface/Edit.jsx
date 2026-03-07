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
  const [service, setService] = useState(null);
  const [isDisabled, setIsDisable] = useState(false);
  // existing images from the API: [{id, name}]
  const [existingImages, setExistingImages] = useState([]);
  // newly uploaded temp images: [{tempId, previewUrl, name}]
  const [uploadedImages, setUploadedImages] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const MAX_IMAGES = 10;
  const [isLoading, setIsLoading] = useState(true);
  const params = useParams();
  const navigate = useNavigate();

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: placeholder || "Description complète",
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

        if (!res.ok) {
          throw new Error("Service non trouvé");
        }

        const result = await res.json();

        if (result.status === true) {
          setService(result.data);
          setContent(result.data.full_description || result.data.content || "");
          setExistingImages(result.data.images ?? []);

          reset({
            title: result.data.title,
            slug: result.data.slug,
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

  // ── Upload de nouvelles images (multi) ──────────────────────────────────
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
        toast.error(`"${file.name}" dépasse la taille maximale de 5MB`);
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
          const firstErr = Object.values(result.errors || {})?.[0]?.[0] || "Erreur lors de l'upload";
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

  // ── Supprimer une image existante (locale uniquement) ────────────────────
  const removeExistingImage = (id) => {
    setExistingImages((prev) => prev.filter((img) => img.id !== id));
  };

  // ── Supprimer une nouvelle image uploadée ────────────────────────────────
  const removeUploadedImage = (index) => {
    setUploadedImages((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].previewUrl);
      updated.splice(index, 1);
      return updated;
    });
  };

  const onSubmit = async (data) => {
    if (!content || content.trim() === "" || content === "<p><br></p>") {
      toast.error("La description complète est requise");
      return;
    }

    setIsDisable(true);

    try {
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
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const result = await res.json();

      if (result.status === true) {
        toast.success("Annonce modifiée avec succès !");
        navigate("/admin/listings");
      } else {
        const errorMsg = result.message || result.errors || "Erreur lors de la modification";
        toast.error(typeof errorMsg === "string" ? errorMsg : "Erreur lors de la modification");
      }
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
              {...register("short_description", {
                required: "La description courte est requise",
                minLength: { value: 10, message: "La description doit contenir au moins 10 caractères" },
              })}
              className={`form-control ${errors.short_description ? "is-invalid" : ""}`}
              placeholder="Description courte de l'annonce"
              rows="3"
            />
            {errors.short_description && <p className="text-danger">{errors.short_description.message}</p>}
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

          {/* Adresse */}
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

          {/* ── Images ──────────────────────────────────────────── */}
          <div className="mb-3">
            <label className="form-label">
              Images ({existingImages.length + uploadedImages.length}/{MAX_IMAGES})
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
                      style={{ position: "relative", border: "1px solid #ddd", borderRadius: "6px", overflow: "hidden" }}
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
                          position: "absolute", top: "4px", right: "4px",
                          background: "rgba(220,53,69,0.85)", color: "#fff",
                          border: "none", borderRadius: "50%",
                          width: "22px", height: "22px", cursor: "pointer",
                          fontSize: "13px", lineHeight: "1",
                          display: "flex", alignItems: "center", justifyContent: "center",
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
                      style={{ position: "relative", border: "1px solid #ddd", borderRadius: "6px", overflow: "hidden" }}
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
                          position: "absolute", top: "4px", right: "4px",
                          background: "rgba(220,53,69,0.85)", color: "#fff",
                          border: "none", borderRadius: "50%",
                          width: "22px", height: "22px", cursor: "pointer",
                          fontSize: "13px", lineHeight: "1",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}
                      >
                        ×
                      </button>
                      <div style={{ fontSize: "11px", padding: "2px 4px", backgroundColor: "#f8f9fa", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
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
                  Formats: JPG, PNG, GIF. Taille max: 5MB par image.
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