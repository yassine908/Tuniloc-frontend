import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, XCircle, CheckCircle, ShieldCheck, Mail, Clock, Check, Circle, ArrowLeft } from 'lucide-react';
import { apiUrl } from '../components/common/http.jsx';
import { toast } from 'react-toastify';
import bannerImage from '../assets/banner.png';
import './SetPassword.css';

export default function SetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [tokenStatus, setTokenStatus] = useState('checking'); // 'checking' | 'valid' | 'invalid' | 'expired'
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const [errors, setErrors] = useState({});

  const token = searchParams.get('token');

  // Calculer la force du mot de passe
  const calculatePasswordStrength = (pwd) => {
    if (pwd.length < 8) return { level: 'weak', label: 'Faible', color: 'danger', width: 33 };

    const hasDigit = /\d/.test(pwd);
    const hasUpperCase = /[A-Z]/.test(pwd);

    if (hasDigit && hasUpperCase) {
      return { level: 'strong', label: 'Fort', color: 'success', width: 100 };
    }

    return { level: 'medium', label: 'Moyen', color: 'warning', width: 66 };
  };

  const passwordStrength = calculatePasswordStrength(password);

  // Criteres de mot de passe
  const passwordCriteria = {
    length: password.length >= 8,
    digit: /\d/.test(password),
    uppercase: /[A-Z]/.test(password),
  };

  // Correspondance des mots de passe
  const passwordsMatch = passwordConfirmation.length > 0 && password === passwordConfirmation;
  const passwordsMismatch = passwordConfirmation.length > 0 && password !== passwordConfirmation;

  // Vérifier le token au montage
  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setTokenStatus('invalid');
        return;
      }

      try {
        const response = await fetch(`${apiUrl}auth/verify-set-password-token?token=${token}`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        });

        const result = await response.json();

        if (response.ok && result.valid) {
          setTokenStatus('valid');
          setUserName(result.name || 'utilisateur');
        } else {
          // Déterminer si expiré ou invalide selon le message
          if (result.message?.includes('expiré') || result.message?.includes('expired')) {
            setTokenStatus('expired');
          } else {
            setTokenStatus('invalid');
          }
        }
      } catch (error) {
        console.error('Erreur vérification token:', error);
        setTokenStatus('invalid');
      }
    };

    verifyToken();
  }, [token]);

  const validate = () => {
    const newErrors = {};

    if (!password) {
      newErrors.password = 'Le mot de passe est requis.';
    } else if (password.length < 8) {
      newErrors.password = 'Le mot de passe doit contenir au moins 8 caractères.';
    }

    if (!passwordConfirmation) {
      newErrors.passwordConfirmation = 'La confirmation est requise.';
    } else if (password !== passwordConfirmation) {
      newErrors.passwordConfirmation = 'Les mots de passe ne correspondent pas.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}auth/set-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          token,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 422) {
          // Token expiré entre la vérification et le submit
          if (result.message?.includes('expiré') || result.message?.includes('expired')) {
            setTokenStatus('expired');
            toast.error('Le lien a expiré. Veuillez demander un nouveau lien.');
          } else {
            toast.error(result.message || 'Erreur lors de la définition du mot de passe.');
          }
        } else {
          toast.error(result.message || 'Une erreur est survenue.');
        }
        return;
      }

      setSuccess(true);
      toast.success('Mot de passe défini avec succès !');
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Impossible de définir le mot de passe pour le moment.');
    } finally {
      setLoading(false);
    }
  };

  // ══════════════════════════════════════════════════════════════
  // RENDU : ÉTAT CHARGEMENT
  // ══════════════════════════════════════════════════════════════
  if (tokenStatus === 'checking') {
    return (
      <div className="sp-page">
        <div className="sp-card">
          {/* Banner gauche */}
          <div className="sp-banner">
            <img className="sp-banner-img" src={bannerImage} alt="TuniLoc" />
            <div className="sp-banner-overlay" />
            <div className="sp-banner-logo">
              <span className="sp-banner-logo-icon">🏠</span>
              <span className="sp-banner-logo-text">TuniLoc</span>
              <span className="sp-banner-tagline">Votre plateforme de confiance</span>
            </div>
          </div>

          {/* Contenu droit */}
          <div className="sp-body">
            <div className="sp-state-wrap">
              <div className="sp-spinner" />
              <h2 className="sp-state-title" style={{ marginTop: '20px' }}>Vérification en cours...</h2>
              <p className="sp-state-desc">Nous vérifions votre lien de configuration de compte.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // RENDU : ÉTAT TOKEN INVALIDE
  // ══════════════════════════════════════════════════════════════
  if (tokenStatus === 'invalid') {
    return (
      <div className="sp-page">
        <div className="sp-card">
          {/* Banner gauche */}
          <div className="sp-banner">
            <img className="sp-banner-img" src={bannerImage} alt="TuniLoc" />
            <div className="sp-banner-overlay" />
            <div className="sp-banner-logo">
              <span className="sp-banner-logo-icon">🏠</span>
              <span className="sp-banner-logo-text">TuniLoc</span>
              <span className="sp-banner-tagline">Votre plateforme de confiance</span>
            </div>
          </div>

          {/* Contenu droit */}
          <div className="sp-body">
            <div className="sp-state-wrap sp-animate-fadeInUp">
              <div className="sp-state-icon-wrap sp-state-icon-wrap--danger">
                <XCircle size={36} />
              </div>
              <h2 className="sp-state-title">Lien invalide</h2>
              <p className="sp-state-desc">
                Ce lien de configuration est invalide ou a déjà été utilisé.
              </p>
              <div className="sp-state-info-box sp-state-info-box--blue">
                <div className="sp-state-info-icon">ℹ️</div>
                <div className="sp-state-info-content">
                  <strong>Que faire ?</strong>
                  <p>Si vous pensez que c'est une erreur, contactez notre support.</p>
                </div>
              </div>
              <Link to="/" className="sp-state-btn sp-state-btn--outlined">
                <ArrowLeft size={18} />
                <span>Retour à l'accueil</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // RENDU : ÉTAT TOKEN EXPIRÉ
  // ══════════════════════════════════════════════════════════════
  if (tokenStatus === 'expired') {
    return (
      <div className="sp-page">
        <div className="sp-card">
          {/* Banner gauche */}
          <div className="sp-banner">
            <img className="sp-banner-img" src={bannerImage} alt="TuniLoc" />
            <div className="sp-banner-overlay" />
            <div className="sp-banner-logo">
              <span className="sp-banner-logo-icon">🏠</span>
              <span className="sp-banner-logo-text">TuniLoc</span>
              <span className="sp-banner-tagline">Votre plateforme de confiance</span>
            </div>
          </div>

          {/* Contenu droit */}
          <div className="sp-body">
            <div className="sp-state-wrap sp-animate-fadeInUp">
              <div className="sp-state-icon-wrap sp-state-icon-wrap--warning">
                <Clock size={36} />
              </div>
              <h2 className="sp-state-title">Lien expiré</h2>
              <p className="sp-state-desc">
                Ce lien a expiré après 48h.<br />
                Il ne peut plus être utilisé.
              </p>
              <div className="sp-state-info-box sp-state-info-box--amber">
                <div className="sp-state-info-icon">💡</div>
                <div className="sp-state-info-content">
                  <strong>Que faire maintenant ?</strong>
                  <p>Contactez le support pour recevoir un nouveau lien de configuration.</p>
                </div>
              </div>
              <Link to="/" className="sp-state-btn sp-state-btn--outlined">
                <ArrowLeft size={18} />
                <span>Retour à l'accueil</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // RENDU : ÉTAT SUCCÈS
  // ══════════════════════════════════════════════════════════════
  if (success) {
    return (
      <div className="sp-page">
        <div className="sp-card">
          {/* Banner gauche */}
          <div className="sp-banner">
            <img className="sp-banner-img" src={bannerImage} alt="TuniLoc" />
            <div className="sp-banner-overlay" />
            <div className="sp-banner-logo">
              <span className="sp-banner-logo-icon">🏠</span>
              <span className="sp-banner-logo-text">TuniLoc</span>
              <span className="sp-banner-tagline">Votre plateforme de confiance</span>
            </div>
          </div>

          {/* Contenu droit */}
          <div className="sp-body">
            <div className="sp-state-wrap sp-animate-fadeInUp">
              {/* Checkmark SVG animé */}
              <svg className="sp-checkmark-svg" viewBox="0 0 52 52">
                <circle
                  className="sp-checkmark-circle"
                  cx="26"
                  cy="26"
                  r="24"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                />
                <path
                  className="sp-checkmark-tick"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14 27l8 8 16-16"
                />
              </svg>

              <h2 className="sp-state-title sp-state-title--success">Mot de passe créé !</h2>
              <p className="sp-state-desc">
                Votre compte TuniLoc est maintenant actif, {userName}.
              </p>
              <div className="sp-state-info-box sp-state-info-box--green">
                <div className="sp-state-info-icon">
                  <Mail size={18} />
                </div>
                <div className="sp-state-info-content">
                  <p>Un email de confirmation vous a été envoyé.</p>
                </div>
              </div>
              <Link to="/auth/signin" className="sp-state-btn sp-state-btn--filled">
                <span>Se connecter maintenant</span>
                <ArrowLeft size={18} style={{ transform: 'rotate(180deg)' }} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // RENDU : FORMULAIRE (tokenStatus === 'valid')
  // ══════════════════════════════════════════════════════════════
  return (
    <div className="sp-page">
      <div className="sp-card">
        {/* Banner gauche */}
        <div className="sp-banner">
          <img className="sp-banner-img" src={bannerImage} alt="TuniLoc" />
          <div className="sp-banner-overlay" />
          <div className="sp-banner-logo">
            <span className="sp-banner-logo-icon">🏠</span>
            <span className="sp-banner-logo-text">TuniLoc</span>
            <span className="sp-banner-tagline">Votre plateforme de confiance</span>
          </div>
        </div>

        {/* Contenu droit */}
        <div className="sp-body">
          <Link to="/" className="sp-back-link">
            <ArrowLeft size={16} />
            <span>Retour à l'accueil</span>
          </Link>

          {/* En-tête du formulaire */}
          <div className="sp-form-header">
            <div className="sp-form-icon-wrap">
              <ShieldCheck size={28} />
            </div>
            <h1 className="sp-form-title">Bonjour, {userName} !</h1>
            <p className="sp-form-desc">
              Créez votre mot de passe pour activer votre compte TuniLoc.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="sp-form">
            {/* Champ Mot de passe */}
            <div className="sp-field">
              <label className="sp-label">Mot de passe</label>
              <div className="sp-input-wrap">
                <input
                  className={`sp-input ${errors.password ? 'sp-input--error' : ''}`}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  className="sp-eye-btn"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <div className="sp-field-error">{errors.password}</div>}

              {/* Indicateur de force */}
              {password.length > 0 && (
                <>
                  <div className="sp-strength-bar-wrap">
                    <div className="sp-strength-bar-bg">
                      <div
                        className={`sp-strength-bar-fill sp-strength-bar-fill--${passwordStrength.level}`}
                        style={{ width: `${passwordStrength.width}%` }}
                      />
                    </div>
                    <span className={`sp-strength-label sp-strength-label--${passwordStrength.level}`}>
                      {passwordStrength.label}
                    </span>
                  </div>

                  {/* Checklist des critères */}
                  <ul className="sp-criteria-list">
                    <li className={`sp-criteria-item ${passwordCriteria.length ? 'sp-criteria-item--met' : ''}`}>
                      {passwordCriteria.length ? <Check size={14} /> : <Circle size={14} />}
                      <span>Au moins 8 caractères</span>
                    </li>
                    <li className={`sp-criteria-item ${passwordCriteria.digit ? 'sp-criteria-item--met' : ''}`}>
                      {passwordCriteria.digit ? <Check size={14} /> : <Circle size={14} />}
                      <span>Au moins un chiffre</span>
                    </li>
                    <li className={`sp-criteria-item ${passwordCriteria.uppercase ? 'sp-criteria-item--met' : ''}`}>
                      {passwordCriteria.uppercase ? <Check size={14} /> : <Circle size={14} />}
                      <span>Au moins une majuscule</span>
                    </li>
                  </ul>
                </>
              )}
            </div>

            {/* Champ Confirmation */}
            <div className="sp-field">
              <label className="sp-label">Confirmer le mot de passe</label>
              <div className="sp-input-wrap">
                <input
                  className={`sp-input ${errors.passwordConfirmation || passwordsMismatch ? 'sp-input--error' : ''} ${passwordsMatch ? 'sp-input--success' : ''}`}
                  type={showPasswordConfirmation ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  autoComplete="new-password"
                />
                {/* Icône match/mismatch */}
                {passwordsMatch && (
                  <span className="sp-match-icon sp-match-icon--success">
                    <Check size={18} />
                  </span>
                )}
                {passwordsMismatch && (
                  <span className="sp-match-icon sp-match-icon--error">
                    <XCircle size={18} />
                  </span>
                )}
                <button
                  className="sp-eye-btn"
                  type="button"
                  onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                  tabIndex={-1}
                >
                  {showPasswordConfirmation ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.passwordConfirmation && (
                <div className="sp-field-error">{errors.passwordConfirmation}</div>
              )}
            </div>

            {/* Bouton Submit */}
            <button
              className={`sp-submit-btn ${loading ? 'sp-submit-btn--loading' : ''}`}
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="sp-submit-spinner" />
                  <span>Configuration en cours...</span>
                </>
              ) : (
                <span>Définir mon mot de passe</span>
              )}
            </button>
          </form>

          <p className="sp-copyright">© 2026 TuniLoc. Tous droits réservés.</p>
        </div>
      </div>
    </div>
  );
}
