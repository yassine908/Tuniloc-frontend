import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiUrl } from '../common/http.jsx';
import { Authcontext } from './Auth.jsx';
import { toast } from 'react-toastify';
import '../../css/signin.css';

export default function Signin() {
  const navigate = useNavigate();
  const { login } = useContext(Authcontext);

  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGoogleAuth = () => {
    window.location.href = `${apiUrl}auth/google`;
  };

  const handleFacebookAuth = () => {
    window.location.href = `${apiUrl}auth/facebook`;
  };

  const roleRoutes = {
    admin: '/admin/adminhomepage',
    client: '/client/clienthomepage',
    partner: '/partner/partnerhomepage',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) {
      return;
    }

    if (!email.trim() || !password.trim()) {
      toast.error('Veuillez remplir votre email et votre mot de passe.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${apiUrl}authenticate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result?.status) {
        const errorMessage = result?.message || 'Email ou mot de passe incorrect.';
        toast.error(errorMessage);
        return;
      }

      const userData = {
        id: result.user?.id,
        token: result.token,
        role: result.user?.role,
        email: result.user?.email,
        name: result.user?.name,
        avatar: result.user?.avatar || null,
        profileImage: result.user?.profileImage || null,
        profileImageUrl: result.user?.profileImageUrl || null,
      };

      login(userData);

      if (remember) {
        localStorage.setItem('remembered_email', email.trim());
      } else {
        localStorage.removeItem('remembered_email');
      }

      const roleKey = String(userData.role || '').toLowerCase();
      const redirectPath = roleRoutes[roleKey];

      if (!redirectPath) {
        toast.error('Role utilisateur non reconnu.');
        navigate('/auth/signin', { replace: true });
        return;
      }

      toast.success('Connexion reussie.');
      navigate(redirectPath, { replace: true });
    } catch (error) {
      toast.error('Impossible de se connecter pour le moment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signin-page">
      <div className="signin-card">

        {/* Brand */}
        <div className="signin-brand">
          <div className="signin-brand-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span className="signin-brand-name">TuniLoc</span>
        </div>

        {/* Heading */}
        <div className="signin-heading">
          <h1>Bon <em>retour</em> !</h1>
          <p>Connectez-vous à votre compte TuniLoc</p>
        </div>

        {/* Social */}
        <div className="signin-social">
          <button type="button" className="signin-social-btn" onClick={handleGoogleAuth}>
            <img src="https://www.google.com/favicon.ico" alt="Google" />
            Google
          </button>
          <button type="button" className="signin-social-btn" onClick={handleFacebookAuth}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            Facebook
          </button>
        </div>

        <div className="signin-divider"><span>Ou avec votre email</span></div>

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div className="signin-field">
            <label className="signin-field-label">Adresse email</label>
            <div className="signin-input-wrap">
              <svg className="signin-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m2 7 10 7 10-7" />
              </svg>
              <input
                className="signin-input"
                type="email"
                placeholder="vous@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="signin-field">
            <label className="signin-field-label">Mot de passe</label>
            <div className="signin-input-wrap">
              <svg className="signin-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
              <input
                className="signin-input has-toggle"
                type={showPw ? 'text' : 'password'}
                placeholder="Votre mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button className="signin-toggle-btn" onClick={() => setShowPw(!showPw)} type="button">
                {showPw ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Options */}
          <div className="signin-options">
            <label className="signin-remember">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Se souvenir de moi
            </label>
            <Link to="/auth/forgot-password" className="signin-forgot">Mot de passe oublié ?</Link>
          </div>

          {/* Submit */}
          <button className="signin-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Connexion...' : 'Se connecter'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </form>

        {/* Footer */}
        <div className="signin-footer">
          <p className="signin-link-text">
            Pas encore de compte ?{' '}
            <Link to="/auth/signup">S'inscrire</Link>
          </p>
          <p className="signin-secure">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
            Connexion sécurisée SSL
          </p>
        </div>

      </div>
    </div>
  );
}