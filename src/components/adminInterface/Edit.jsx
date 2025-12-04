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
  const [isDisabled, setIsDisable] = useState(false); // ✅ false par défaut
  const [imageId, setImageId] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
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

  // ✅ Charger les données du service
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
          
          // ✅ Remplir le formulaire avec les données
          reset({
            title: result.data.title,
            slug: result.data.slug,
            short_description: result.data.short_description || "", // ✅ Ajouté
            type: result.data.type,
            status: result.data.status?.toString() || "1",
            price: result.data.price,
            localisation: result.data.localisation,
            availability: result.data.availability || "available", // ✅ Corrigé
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

  // ✅ Upload image (optionnel)
  const handleFile = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    // Validation
    if (!file.type.startsWith("image/")) {
      toast.error("Veuillez sélectionner une image valide");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("L'image ne doit pas dépasser 5MB");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(apiUrl + "temp-images", {
        method: "POST",
        headers: {
          accept: "application/json",
          Authorization: "Bearer " + token(),
        },
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const result = await res.json();

      if (result.status === false) {
        toast.error(result.errors?.image?.[0] || "Image invalide");
        setImageId(null);
      } else if (result.data?.id) {
        setImageId(result.data.id);
        toast.success("Nouvelle image uploadée !");
      } else {
        toast.error("Réponse invalide du serveur");
        setImageId(null);
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Erreur lors de l'upload de l'image");
      setImageId(null);
    } finally {
      setIsUploading(false);
    }
  };

  // ✅ Soumission du formulaire
  const onSubmit = async (data) => {
    // Validation du contenu
    if (!content || content.trim() === "" || content === "<p><br></p>") {
      toast.error("La description complète est requise");
      return;
    }

    setIsDisable(true);

    try {
      // ✅ Préparer le payload
      const payload = {
        ...data,
        imageId: imageId, // ✅ Envoyé seulement si nouvelle image uploadée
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

          {/* Image Upload */}
          <div className="mb-3">
            <label className="form-label">Image (optionnel)</label>
            <input
              onChange={handleFile}
              type="file"
              className="form-control"
              accept="image/*"
              disabled={isUploading}
            />
            <small className="form-text text-muted">
              Formats acceptés: JPG, PNG, GIF. Taille max: 5MB
              {imageId && <span className="text-success"> ✓ Nouvelle image uploadée</span>}
            </small>
            {isUploading && <p className="text-info">Upload en cours...</p>}

            {/* Image actuelle */}
            {service?.image && (
              <div className="mt-3">
                <label className="form-label">Image actuelle:</label>
                <div>
                  <img
                    src={fileUrl + "uploads/services/small/" + service.image}
                    alt={service.title}
                    style={{ maxWidth: "200px", height: "auto", border: "1px solid #ddd", borderRadius: "4px" }}
                  />
                </div>
                <small className="form-text text-muted">
                  {imageId ? "Cette image sera remplacée lors de la sauvegarde" : "Laissez vide pour conserver cette image"}
                </small>
              </div>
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