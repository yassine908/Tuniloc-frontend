import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiUrl } from '../common/http.jsx';
import { toast } from 'react-toastify';
import '../../css/signup.css';

export default function Signup() {
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [strength, setStrength] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGoogleAuth = () => {
    window.location.href = `${apiUrl}auth/google`;
  };

  const handleFacebookAuth = () => {
    window.location.href = `${apiUrl}auth/facebook`;
  };

  const handlePasswordChange = (e) => {
    const val = e.target.value;
    setPassword(val);
    let score = 0;
    if (val.length >= 6) score++;
    if (val.length >= 10) score++;
    if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score++;
    setStrength(score);
  };

  const getBarClass = (index) => {
    if (strength === 0 || index >= strength) return 'signup-strength-bar';
    if (strength === 1) return 'signup-strength-bar weak';
    if (strength === 2) return 'signup-strength-bar fair';
    return 'signup-strength-bar strong';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) {
      return;
    }

    if (!fullName.trim() || !email.trim() || !password || !passwordConfirmation) {
      toast.error('Veuillez remplir tous les champs.');
      return;
    }

    if (password !== passwordConfirmation) {
      toast.error('Les mots de passe ne correspondent pas.');
      return;
    }

    if (password.length < 8 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      toast.error('Le mot de passe doit contenir 8 caracteres minimum, une majuscule, une minuscule et un chiffre.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${apiUrl}signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: fullName.trim(),
          email: email.trim(),
          password,
          password_confirmation: passwordConfirmation,
        }),
      });

      const result = await response.json();

      if (!response.ok || result?.status !== 'success') {
        if (result?.errors) {
          const firstError = Object.values(result.errors)?.[0]?.[0];
          toast.error(firstError || 'Inscription impossible.');
        } else {
          toast.error(result?.message || 'Inscription impossible.');
        }
        return;
      }

      toast.success('Inscription reussie. Connectez-vous maintenant.');
      navigate('/auth/signin', { replace: true });
    } catch (error) {
      toast.error('Impossible de creer le compte pour le moment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-card">

        {/* Brand */}
        <div className="signup-brand">
          <div className="signup-brand-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span className="signup-brand-name">TuniLoc</span>
        </div>

        {/* Heading */}
        <div className="signup-heading">
          <h1>Créer un <em>compte</em></h1>
          <p>Rejoignez TuniLoc et trouvez votre chez-vous</p>
        </div>

        {/* Social */}
        <div className="signup-social">
          <button type="button" className="signup-social-btn" onClick={handleGoogleAuth}>
            <img src="https://www.google.com/favicon.ico" alt="Google" />
            Google
          </button>
          <button type="button" className="signup-social-btn" onClick={handleFacebookAuth}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            Facebook
          </button>
        </div>

        <div className="signup-divider"><span>Ou avec votre email</span></div>

        <form onSubmit={handleSubmit}>
          {/* Full name */}
          <div className="signup-field">
            <label className="signup-field-label">Nom complet</label>
            <div className="signup-input-wrap">
              <svg className="signup-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
              <input
                className="signup-input"
                type="text"
                placeholder="Prénom et nom"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="signup-field">
            <label className="signup-field-label">Adresse email</label>
            <div className="signup-input-wrap">
              <svg className="signup-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m2 7 10 7 10-7" />
              </svg>
              <input
                className="signup-input"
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
          <div className="signup-field">
            <label className="signup-field-label">Mot de passe</label>
            <div className="signup-input-wrap">
              <svg className="signup-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
              <input
                className="signup-input has-toggle"
                type={showPw ? 'text' : 'password'}
                placeholder="Minimum 8 caractères"
                value={password}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                required
              />
              <button className="signup-toggle-btn" onClick={() => setShowPw(!showPw)} type="button">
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
            <div className="signup-strength">
              <div className={getBarClass(1)} />
              <div className={getBarClass(2)} />
              <div className={getBarClass(3)} />
            </div>
          </div>

          {/* Confirm password */}
          <div className="signup-field">
            <label className="signup-field-label">Confirmer le mot de passe</label>
            <div className="signup-input-wrap">
              <svg className="signup-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <input
                className="signup-input has-toggle"
                type={showPw2 ? 'text' : 'password'}
                placeholder="Répétez votre mot de passe"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                autoComplete="new-password"
                required
              />
              <button className="signup-toggle-btn" onClick={() => setShowPw2(!showPw2)} type="button">
                {showPw2 ? (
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

          {/* Submit */}
          <button className="signup-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creation...' : 'Créer mon compte'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </form>

        {/* Footer */}
        <div className="signup-footer">
          <p className="signup-link-text">
            Déjà un compte ?{' '}
            <Link to="/auth/signin">Se connecter</Link>
          </p>
          <p className="signup-terms">
            En créant un compte, vous acceptez nos{' '}
            <a href="#">Conditions d'utilisation</a> et notre{' '}
            <a href="#">Politique de confidentialité</a>
          </p>
        </div>

      </div>
    </div>
  );
}