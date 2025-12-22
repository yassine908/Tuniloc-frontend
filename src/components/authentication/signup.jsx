import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import '../../css/signup.css';

const Signup = () => {
  const [loading, setLoading] = useState(false);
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
          // ✅ Le rôle sera déterminé côté backend (par défaut: client)
        }),
      });

      const result = await res.json();

      if (result.status === "success") {
        toast.success("Compte créé avec succès ! Redirection...", {
          position: "top-right",
          autoClose: 2000,
        });
        
        setTimeout(() => {
          navigate("/auth/signin");
        }, 2000);

      } else {
        const errorMessage = result.errors 
          ? Object.values(result.errors).flat().join(", ")
          : result.message || "Erreur lors de la création du compte";
        toast.error(errorMessage, {
          position: "top-right",
          autoClose: 4000,
        });
      }
    } catch (error) {
      toast.error("Erreur de connexion au serveur", {
        position: "top-right",
        autoClose: 3000,
      });
      console.error("Signup error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Connexion avec Google
  const handleGoogleSignup = () => {
    window.location.href = "http://127.0.0.1:8000/api/auth/google";
  };

  // ✅ Connexion avec Facebook
  const handleFacebookSignup = () => {
    window.location.href = "http://127.0.0.1:8000/api/auth/facebook";
  };

  return (
    <div className="register-container">
      <div className="register-wrapper">
        <div className="register-form">
          {/* HEADER */}
          <div className="form-header">
            <h2>Créer un compte</h2>
            <p>Rejoignez TuniLoc aujourd'hui</p>
          </div>

          <ToastContainer />

          <div className="form-body">
            {/* SOCIAL LOGIN BUTTONS */}
            <div className="social-login">
              <button 
                type="button" 
                className="social-btn google-btn"
                onClick={handleGoogleSignup}
                disabled={loading}
              >
                <svg className="social-icon" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continuer avec Google
              </button>

              <button 
                type="button" 
                className="social-btn facebook-btn"
                onClick={handleFacebookSignup}
                disabled={loading}
              >
                <svg className="social-icon" viewBox="0 0 24 24" fill="#1877F2">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Continuer avec Facebook
              </button>
            </div>

            {/* DIVIDER */}
            <div className="divider">
              <span className="divider-text">Ou avec votre email</span>
            </div>

            {/* SIGNUP FORM */}
            <form onSubmit={handleSubmit(onSubmit)}>
              {/* FULL NAME */}
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Nom complet"
                  disabled={loading}
                  {...register("fullname", {
                    required: "Le nom complet est requis",
                    minLength: {
                      value: 2,
                      message: "Le nom doit contenir au moins 2 caractères",
                    },
                    maxLength: {
                      value: 50,
                      message: "Le nom ne peut pas dépasser 50 caractères",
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
                  disabled={loading}
                  {...register("email", { 
                    required: "L'email est requis",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Email invalide"
                    }
                  })}
                />
                {errors.email && (
                  <span className="error-message">{errors.email.message}</span>
                )}
              </div>

              {/* PASSWORD */}
              <div className="input-group">
                <input
                  type="password"
                  placeholder="Mot de passe (min. 6 caractères)"
                  disabled={loading}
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
                  disabled={loading}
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

              {/* SUBMIT BUTTON */}
              <button 
                type="submit" 
                className="signup-btn"
                disabled={loading}
              >
                {loading ? (
                  <div className="loader"></div>
                ) : (
                  "Créer mon compte"
                )}
              </button>
            </form>

            {/* LOGIN LINK */}
            <p className="login-link">
              Vous avez déjà un compte ? <Link to="/auth/signin">Se connecter</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;