import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { useContext } from "react";
import { Authcontext } from "./Auth";
import 'react-toastify/dist/ReactToastify.css';
import '../../css/signin.css';

const Signin = () => {
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(Authcontext);
  
  const { 
    register, 
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm();

  // ✅ LOGIQUE REMEMBER ME : Charger les credentials sauvegardés au montage du composant
  useEffect(() => {
    const savedEmail = localStorage.getItem('remembered_email');
    const savedPassword = localStorage.getItem('remembered_password');
    
    if (savedEmail && savedPassword) {
      setValue('email', savedEmail);
      setValue('password', savedPassword);
      setRememberMe(true);
    }
  }, [setValue]);

  // ✅ FONCTION DE CONNEXION CLASSIQUE
  const onSubmit = async (data) => {
    setLoading(true);
    
    try {
      const res = await fetch("http://127.0.0.1:8000/api/authenticate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          remember: rememberMe // ✅ Envoi de l'état "remember me" au backend
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.status) {
        toast.error(result.message || "Email ou mot de passe invalide", {
          position: "top-right",
          autoClose: 3000,
        });
        setLoading(false);
        return;
      }

      // ✅ GESTION REMEMBER ME : Sauvegarder ou supprimer les credentials
      if (rememberMe) {
        localStorage.setItem('remembered_email', data.email);
        localStorage.setItem('remembered_password', data.password);
      } else {
        localStorage.removeItem('remembered_email');
        localStorage.removeItem('remembered_password');
      }

      toast.success("Connexion réussie !", {
        position: "top-right",
        autoClose: 2000,
      });

      // ✅ Stocker les infos utilisateur dans le contexte
      const userData = {
        id: result.user.id,
        token: result.token,
        role: result.user.role,
        email: result.user.email,
        name: result.user.name,
      };

      login(userData);

      // ✅ Redirection basée sur le rôle
      setTimeout(() => {
        const roleRoutes = {
          admin: "/admin/adminhomepage",
          client: "/client/clienthomepage",
          partner: "/partner/partnerhomepage",
        };

        const redirectPath = roleRoutes[result.user.role.toLowerCase()];
        
        if (redirectPath) {
          navigate(redirectPath);
        } else {
          toast.error("Rôle utilisateur non reconnu");
        }
      }, 1500);

    } catch (error) {
      toast.error("Erreur de connexion au serveur", {
        position: "top-right",
        autoClose: 3000,
      });
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ FONCTION CONNEXION GOOGLE
 const handleGoogleLogin = () => {
  localStorage.setItem('social_login_remember', rememberMe.toString());
  window.location.href = "http://localhost:8000/api/auth/google";
};

  // ✅ FONCTION CONNEXION FACEBOOK
  const handleFacebookLogin = () => {
    // Sauvegarder l'état remember me avant la redirection
    localStorage.setItem('social_login_remember', rememberMe.toString());
    window.location.href = "http://127.0.0.1:8000/api/auth/facebook";
  };

  return (
    <div className="signin-container">
      <ToastContainer />
      
      {/* HEADER */}
      <div className="signin-header">
        <h1 className="signin-title">Bon Retour</h1>
        <p className="signin-subtitle">Connectez-vous à votre compte</p>
      </div>

      <div className="signin-form">
        {/* BOUTONS DE CONNEXION SOCIALE */}
        <div className="social-login">
          <button 
            type="button" 
            className="social-btn google-btn"
            onClick={handleGoogleLogin}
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
            onClick={handleFacebookLogin}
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

        {/* FORMULAIRE DE CONNEXION */}
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* EMAIL */}
          <div className="form-group">
            <input
              type="email"
              placeholder="Adresse email"
              className="form-input"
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
          <div className="form-group">
            <input
              type="password"
              placeholder="Mot de passe"
              className="form-input"
              disabled={loading}
              {...register("password", { 
                required: "Le mot de passe est requis",
                minLength: {
                  value: 6,
                  message: "Le mot de passe doit contenir au moins 6 caractères"
                }
              })}
            />
            {errors.password && (
              <span className="error-message">{errors.password.message}</span>
            )}
          </div>

          {/* OPTIONS */}
          <div className="form-options">
            <label className="remember-me">
              <input 
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Se souvenir de moi</span>
            </label>
            <Link to="/auth/forgot-password" className="forgot-password">
              Mot de passe oublié ?
            </Link>
          </div>

          {/* SUBMIT BUTTON */}
          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? (
              <div className="loader"></div>
            ) : (
              "Se connecter"
            )}
          </button>
        </form>

        {/* SIGNUP LINK */}
        <div className="signup-link">
          Vous n'avez pas de compte ? <Link to="/auth/signup">Créer un compte</Link>
        </div>
      </div>
    </div>
  );
};

export default Signin;