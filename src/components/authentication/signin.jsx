import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { useContext } from "react";
import { Authcontext } from "./Auth";
import 'react-toastify/dist/ReactToastify.css';
import '../../css/signin.css';

const EyeOpen = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
    <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
  </svg>
);

const EyeClosed = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88L6.59 6.59m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
  </svg>
);

const Signin = () => {
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(Authcontext);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  useEffect(() => {
    const savedEmail    = localStorage.getItem('remembered_email');
    const savedPassword = localStorage.getItem('remembered_password');
    if (savedEmail && savedPassword) {
      setValue('email', savedEmail);
      setValue('password', savedPassword);
      setRememberMe(true);
    }
  }, [setValue]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/authenticate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email, password: data.password, remember: rememberMe }),
      });
      const result = await res.json();

      if (!res.ok || !result.status) {
        toast.error(result.message || "Email ou mot de passe invalide", { position: "top-right", autoClose: 3000 });
        setLoading(false);
        return;
      }

      if (rememberMe) {
        localStorage.setItem('remembered_email', data.email);
        localStorage.setItem('remembered_password', data.password);
      } else {
        localStorage.removeItem('remembered_email');
        localStorage.removeItem('remembered_password');
      }

      toast.success("Connexion réussie !", { position: "top-right", autoClose: 2000 });

      login({
        id:    result.user.id,
        token: result.token,
        role:  result.user.role,
        email: result.user.email,
        name:  result.user.name,
      });

      setTimeout(() => {
        const roleRoutes = {
          admin:   "/admin/adminhomepage",
          client:  "/client/clienthomepage",
          partner: "/partner/partnerhomepage",
        };
        const path = roleRoutes[result.user.role.toLowerCase()];
        if (path) navigate(path);
        else toast.error("Rôle utilisateur non reconnu");
      }, 1500);
    } catch {
      toast.error("Erreur de connexion au serveur", { position: "top-right", autoClose: 3000 });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    localStorage.setItem('social_login_remember', rememberMe.toString());
    window.location.href = "http://localhost:8000/api/auth/google";
  };

  const handleFacebookLogin = () => {
    localStorage.setItem('social_login_remember', rememberMe.toString());
    window.location.href = "http://127.0.0.1:8000/api/auth/facebook";
  };

  return (
    <div className="signin-page">
      <ToastContainer />

      <div className="signin-card">
        {/* TOP GRADIENT BAR */}
        <div className="signin-topbar" />

        {/* HEADER */}
        <div className="signin-header">
          <div className="signin-brand">
            <div className="signin-brand-logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </div>
            <span className="signin-brand-name">TuniLoc</span>
          </div>

          <h1 className="signin-title">
            Bon <em>Retour</em>
          </h1>
          <p className="signin-subtitle">Connectez-vous à votre compte pour continuer</p>
        </div>

        {/* BODY */}
        <div className="signin-body">

          {/* SOCIAL BUTTONS */}
          <div className="signin-social">
            <button type="button" className="social-btn" onClick={handleGoogleLogin} disabled={loading}>
              <svg className="social-icon" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Google
            </button>

            <button type="button" className="social-btn" onClick={handleFacebookLogin} disabled={loading}>
              <svg className="social-icon" viewBox="0 0 24 24" fill="#1877F2">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              Facebook
            </button>
          </div>

          {/* DIVIDER */}
          <div className="signin-divider">
            <span>Ou avec votre email</span>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>

            {/* EMAIL */}
            <div className="signin-field">
              <label className="signin-field-label">Adresse email</label>
              <div className="signin-input-wrap">
                <svg className="signin-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input
                  type="email"
                  placeholder="vous@exemple.com"
                  className="signin-input"
                  disabled={loading}
                  {...register("email", {
                    required: "L'adresse email est requise",
                    pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Adresse email invalide" }
                  })}
                />
              </div>
              {errors.email && (
                <span className="signin-error">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {errors.email.message}
                </span>
              )}
            </div>

            {/* PASSWORD */}
            <div className="signin-field">
              <label className="signin-field-label">Mot de passe</label>
              <div className="signin-input-wrap">
                <svg className="signin-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0110 0v4"/>
                </svg>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Votre mot de passe"
                  className="signin-input has-toggle"
                  disabled={loading}
                  {...register("password", {
                    required: "Le mot de passe est requis",
                    minLength: { value: 6, message: "Minimum 6 caractères" }
                  })}
                />
                <button
                  type="button"
                  className="signin-toggle"
                  onClick={() => setShowPassword(v => !v)}
                  tabIndex={-1}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                  {showPassword ? <EyeClosed /> : <EyeOpen />}
                </button>
              </div>
              {errors.password && (
                <span className="signin-error">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {errors.password.message}
                </span>
              )}
            </div>

            {/* OPTIONS */}
            <div className="signin-options">
              <label className="signin-remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                />
                <span>Se souvenir de moi</span>
              </label>
              <Link to="/auth/forgot-password" className="signin-forgot">
                Mot de passe oublié ?
              </Link>
            </div>

            {/* SUBMIT */}
            <button type="submit" className="signin-submit" disabled={loading}>
              {loading ? (
                <div className="signin-loader" />
              ) : (
                <>
                  Se connecter
                  <svg className="signin-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* FOOTER */}
          <div className="signin-footer">
            <p className="signin-signup-link">
              Pas encore de compte ?{' '}
              <Link to="/auth/signup">Créer un compte</Link>
            </p>
            <div className="signin-secure">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              Connexion sécurisée SSL
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Signin;