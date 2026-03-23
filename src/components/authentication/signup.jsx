import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiUrl } from '../common/http.jsx';
import { toast } from 'react-toastify';
import bannerImage from '../../assets/banner.png';
import '../../css/signup.css';

/* ── Strength helpers ── */
function getStrengthClass(pw) {
  if (!pw) return '';
  const score = [
    pw.length >= 8,
    /[A-Z]/.test(pw),
    /[a-z]/.test(pw),
    /[0-9]/.test(pw),
    /[^A-Za-z0-9]/.test(pw),
  ].filter(Boolean).length;
  return ['', 'strength-very-weak', 'strength-weak', 'strength-medium', 'strength-strong', 'strength-very-strong'][score] || '';
}

function getStrengthLabel(cls) {
  return { 'strength-very-weak': 'Very weak', 'strength-weak': 'Weak', 'strength-medium': 'Medium', 'strength-strong': 'Strong', 'strength-very-strong': 'Very strong' }[cls] || '';
}

/* ── TuniLoc banner fallback (shown if image errors) ── */
function BannerFallback() {
  return (
    <div className="signup-banner-fallback">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
      <span>TuniLoc</span>
    </div>
  );
}

export default function Signup() {
  const navigate = useNavigate();

  const [bannerError,           setBannerError]           = useState(false);
  const [showPw,                setShowPw]                = useState(false);
  const [showPw2,               setShowPw2]               = useState(false);
  const [fullName,              setFullName]              = useState('');
  const [email,                 setEmail]                 = useState('');
  const [password,              setPassword]              = useState('');
  const [passwordConfirmation,  setPasswordConfirmation]  = useState('');
  const [isSubmitting,          setIsSubmitting]          = useState(false);

  const handleGoogleAuth   = () => { window.location.href = `${apiUrl}auth/google`; };
  const handleFacebookAuth = () => { window.location.href = `${apiUrl}auth/facebook`; };

  const req = {
    length:    password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number:    /[0-9]/.test(password),
    special:   /[^A-Za-z0-9]/.test(password),
  };

  const strengthClass = getStrengthClass(password);
  const strengthLabel = getStrengthLabel(strengthClass);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!fullName.trim() || !email.trim() || !password || !passwordConfirmation) {
      toast.error('Veuillez remplir tous les champs.'); return;
    }
    if (password !== passwordConfirmation) {
      toast.error('Les mots de passe ne correspondent pas.'); return;
    }
    if (!req.length || !req.uppercase || !req.lowercase || !req.number) {
      toast.error('Le mot de passe ne répond pas aux exigences de sécurité.'); return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: fullName.trim(),
          email: email.trim(),
          password,
          password_confirmation: passwordConfirmation,
        }),
      });
      const result = await response.json();

      if (!response.ok || result?.status !== 'success') {
        const firstError = result?.errors ? Object.values(result.errors)?.[0]?.[0] : null;
        toast.error(firstError || result?.message || 'Inscription impossible.');
        return;
      }

      toast.success('Inscription réussie. Connectez-vous maintenant.');
      navigate('/auth/signin', { replace: true });
    } catch {
      toast.error('Impossible de créer le compte pour le moment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ── Requirement row ── */
  const Req = ({ ok, label }) => (
    <div className={`requirement${ok ? ' valid' : ''}`}>
      <i className={`fas ${ok ? 'fa-check-circle' : 'fa-circle'}`} />
      {label}
    </div>
  );

  return (
    <div className="signup-page">
      <div className="signup-card">

        {/* Banner */}
        {bannerError ? <BannerFallback /> : (
          <img
            className="signup-banner"
            src={bannerImage}
            alt="TuniLoc"
            onError={() => setBannerError(true)}
          />
        )}

        <div className="signup-body">

          {/* Back */}
          <Link to="/" className="signup-back">
            <i className="fas fa-arrow-left" /> Retour à l'accueil
          </Link>

          {/* Heading */}
          <div className="signup-heading">
            <h1>Créer un compte</h1>
            <p>Rejoignez TuniLoc et trouvez votre chez-vous</p>
          </div>

          <form onSubmit={handleSubmit}>

            {/* Name + Email side by side */}
            <div className="signup-grid-2">
              <div className="signup-field">
                <label className="signup-field-label">Nom complet<span>*</span></label>
                <div className="signup-input-wrap">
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

              <div className="signup-field">
                <label className="signup-field-label">Adresse email<span>*</span></label>
                <div className="signup-input-wrap">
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
            </div>

            {/* Password */}
            <div className="signup-field">
              <label className="signup-field-label">Mot de passe<span>*</span></label>
              <div className={`signup-strength-container ${strengthClass}`}>
                <div className="signup-input-wrap">
                  <input
                    className="signup-input"
                    type={showPw ? 'text' : 'password'}
                    placeholder="Minimum 8 caractères"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <button className="signup-toggle-btn" type="button" onClick={() => setShowPw(!showPw)}>
                    <i className={`fas ${showPw ? 'fa-eye-slash' : 'fa-eye'}`} />
                  </button>
                </div>

                {password && (
                  <>
                    <div className="strength-meter">
                      <div className="strength-meter-fill" />
                    </div>
                    <div className="strength-text">{strengthLabel}</div>
                    <div className="strength-requirements">
                      <Req ok={req.length}    label="Au moins 8 caractères" />
                      <Req ok={req.uppercase} label="1 lettre majuscule" />
                      <Req ok={req.lowercase} label="1 lettre minuscule" />
                      <Req ok={req.number}    label="1 chiffre" />
                      <Req ok={req.special}   label="1 caractère spécial" />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Confirm password */}
            <div className="signup-field">
              <label className="signup-field-label">Confirmer le mot de passe<span>*</span></label>
              <div className="signup-input-wrap">
                <input
                  className="signup-input"
                  type={showPw2 ? 'text' : 'password'}
                  placeholder="Répétez votre mot de passe"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button className="signup-toggle-btn" type="button" onClick={() => setShowPw2(!showPw2)}>
                  <i className={`fas ${showPw2 ? 'fa-eye-slash' : 'fa-eye'}`} />
                </button>
              </div>
            </div>

            {/* Submit */}
            <button className="signup-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Création...' : 'Créer mon compte'}
            </button>
          </form>

          {/* Footer link */}
          <p className="signup-footer-link">
            Déjà un compte ? <Link to="/auth/signin">Se connecter</Link>
          </p>

          {/* Social */}
          <div className="signup-social">
            <button type="button" className="signup-social-btn" onClick={handleGoogleAuth} title="Google">
              <i className="fab fa-google" style={{ color: '#EA4335' }} />
            </button>
            <button type="button" className="signup-social-btn" onClick={handleFacebookAuth} title="Facebook">
              <i className="fab fa-facebook-f" style={{ color: '#1877F2' }} />
            </button>
            <button type="button" className="signup-social-btn" title="Apple">
              <i className="fab fa-apple" style={{ color: '#111' }} />
            </button>
          </div>

          <p className="signup-copyright">© 2026 TuniLoc. Tous droits réservés.</p>
        </div>
      </div>
    </div>
  );
}