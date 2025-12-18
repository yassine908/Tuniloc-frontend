import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Users, Briefcase } from "lucide-react";

const Signup = () => {
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState("client"); // ✅ État pour le rôle
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch("password");

  const onSubmit = async (data) => {
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.fullname,
          email: data.email,
          password: data.password,
          password_confirmation: data.confirmPassword,
          role: selectedRole, // ✅ Envoi du rôle sélectionné
        }),
      });

      const result = await res.json();

      if (result.status === "success") {
        toast.success("Compte créé avec succès ! Redirection...");
        
        setTimeout(() => {
          navigate("/auth/signin");
        }, 1500);

      } else {
        const errorMessage = result.errors 
          ? Object.values(result.errors).flat().join(", ")
          : "Erreur inconnue";
        toast.error(errorMessage);
      }
    } catch (error) {
      toast.error("Erreur serveur");
    }

    setLoading(false);
  };

  return (
    <div className="register-container">
      <div className="register-wrapper">
        <div className="register-form">
          <div className="form-header">
            <h2>Créer un compte</h2>
            <p>Rejoignez-nous aujourd'hui</p>
          </div>

          <ToastContainer />

          {/* ✅ SECTION SÉLECTION DE RÔLE */}
          <div className="role-selection">
            <p className="role-label">Je m'inscris en tant que :</p>
            <div className="role-buttons">
              <button
                type="button"
                onClick={() => setSelectedRole("client")}
                className={`role-button ${selectedRole === "client" ? "active-client" : ""}`}
              >
                <Users size={24} />
                <div className="role-content">
                  <span className="role-title">Client</span>
                  <span className="role-description">Je cherche à louer</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole("partner")}
                className={`role-button ${selectedRole === "partner" ? "active-partner" : ""}`}
              >
                <Briefcase size={24} />
                <div className="role-content">
                  <span className="role-title">Partenaire</span>
                  <span className="role-description">Je propose des biens</span>
                </div>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="form-body">
              {/* FULL NAME */}
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Nom complet"
                  {...register("fullname", {
                    required: "Le nom complet est requis",
                    minLength: {
                      value: 2,
                      message: "Le nom doit contenir au moins 2 caractères",
                    },
                  })}
                />
                {errors.fullname && (
                  <span className="error-message">
                    {errors.fullname.message}
                  </span>
                )}
              </div>

              {/* EMAIL */}
              <div className="input-group">
                <input
                  type="email"
                  placeholder="Adresse email"
                  {...register("email", { required: "L'email est requis" })}
                />
                {errors.email && (
                  <span className="error-message">{errors.email.message}</span>
                )}
              </div>

              {/* PASSWORD */}
              <div className="input-group">
                <input
                  type="password"
                  placeholder="Mot de passe"
                  {...register("password", {
                    required: "Le mot de passe est requis",
                    minLength: {
                      value: 6,
                      message: "Le mot de passe doit contenir au moins 6 caractères",
                    },
                  })}
                />
                {errors.password && (
                  <span className="error-message">
                    {errors.password.message}
                  </span>
                )}
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="input-group">
                <input
                  type="password"
                  placeholder="Confirmer le mot de passe"
                  {...register("confirmPassword", {
                    required: "Veuillez confirmer votre mot de passe",
                    validate: (value) =>
                      value === password || "Les mots de passe ne correspondent pas",
                  })}
                />
                {errors.confirmPassword && (
                  <span className="error-message">
                    {errors.confirmPassword.message}
                  </span>
                )}
              </div>

              {/* BUTTON WITH LOADER */}
              <button 
                type="submit" 
                className={`signup-btn ${selectedRole === "partner" ? "partner-btn" : ""}`}
                disabled={loading}
              >
                {loading ? (
                  <div className="loader"></div>
                ) : (
                  "Créer mon compte"
                )}
              </button>

              <p className="login-link">
                Vous avez déjà un compte ? <Link to="/auth/signin">Se connecter</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signup;