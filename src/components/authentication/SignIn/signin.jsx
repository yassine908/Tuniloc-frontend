import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiUrl, httpPost } from '../../common/http.jsx';
import { Authcontext } from '../Auth.jsx';
import { toast } from '@toast';
import bannerImage from '../../../assets/banner.png';
import './signin.css';

export default function Signin() {
  const navigate = useNavigate();
  const { login } = useContext(Authcontext);

  const [showPw,       setShowPw]       = useState(false);
  const [remember,     setRemember]     = useState(false);
  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGoogleAuth   = () => { window.location.href = `${apiUrl}auth/google`; };
  const handleFacebookAuth = () => { window.location.href = `${apiUrl}auth/facebook`; };

  const roleRoutes = {
    admin:   '/admin/adminhomepage',
    client:  '/client/clienthomepage',
    partner: '/partner/partnerhomepage',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!email.trim() || !password.trim()) {
      toast.error('Veuillez remplir votre email et votre mot de passe.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await httpPost('authenticate', { email: email.trim(), password });
      const result = await response.json();

      if (!response.ok || !result?.status) {
        toast.error(result?.message || 'Email ou mot de passe incorrect.');
        return;
      }

      // TODO backend: the /authenticate endpoint should return expires_at in its response
      const expiresAt = result.expires_at || Date.now() + 24 * 60 * 60 * 1000;

      const userData = {
        id:              result.user?.id,
        token:           result.token,
        role:            result.user?.role,
        email:           result.user?.email,
        name:            result.user?.name,
        avatar:          result.user?.avatar          || null,
        profileImage:    result.user?.profileImage    || null,
        profileImageUrl: result.user?.profileImageUrl || null,
        expires_at:      expiresAt,
      };

      login(userData);
      if (remember) localStorage.setItem('remembered_email', email.trim());
      else          localStorage.removeItem('remembered_email');

      const roleKey      = String(userData.role || '').toLowerCase();
      const redirectPath = roleRoutes[roleKey];

      if (!redirectPath) {
        toast.error('Role utilisateur non reconnu.');
        navigate('/auth/signin', { replace: true });
        return;
      }

      toast.success('Connexion réussie.');
      navigate(redirectPath, { replace: true });
    } catch {
      toast.error('Impossible de se connecter pour le moment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signin-page">
      <div className="signin-card">

        {/* ── Left: TuniLoc banner image ── */}
        <div className="signin-banner">
          <img className="signin-banner-image" src={bannerImage} alt="TuniLoc banner" />
        </div>

        {/* ── Right: form ── */}
        <div className="signin-body">

          <Link to="/" className="signin-back">
            <i className="fas fa-arrow-left" /> Retour à l'accueil
          </Link>

          <div className="signin-heading">
            <h1>Se connecter</h1>
            <p>Connectez-vous à votre compte TuniLoc</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="signin-field">
              <label className="signin-field-label">Adresse email<span>*</span></label>
              <div className="signin-input-wrap">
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

            <div className="signin-field">
              <label className="signin-field-label">Mot de passe<span>*</span></label>
              <div className="signin-input-wrap">
                <input
                  className="signin-input"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button className="signin-toggle-btn" type="button"
                        onClick={() => setShowPw(!showPw)}>
                  <i className={`fas ${showPw ? 'fa-eye-slash' : 'fa-eye'}`} />
                </button>
              </div>
            </div>

            <div className="signin-options">
              <label className="signin-remember">
                <input type="checkbox" checked={remember}
                       onChange={(e) => setRemember(e.target.checked)} />
                Se souvenir de moi
              </label>
              <Link to="/auth/forgot-password" className="signin-forgot">
                Mot de passe oublié ?
              </Link>
            </div>

            <button className="signin-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <p className="signin-footer-link">
            Pas encore de compte ? <Link to="/auth/signup">S'inscrire</Link>
          </p>

          <div className="signin-social">
            <button type="button" className="signin-social-btn"
                    onClick={handleGoogleAuth} title="Google">
              <i className="fab fa-google" style={{ color: '#EA4335' }} />
            </button>
            <button type="button" className="signin-social-btn"
                    onClick={handleFacebookAuth} title="Facebook">
              <i className="fab fa-facebook-f" style={{ color: '#1877F2' }} />
            </button>
            <button type="button" className="signin-social-btn" title="Apple">
              <i className="fab fa-apple" style={{ color: '#111' }} />
            </button>
          </div>

          <p className="signin-copyright">© 2026 TuniLoc. Tous droits réservés.</p>
        </div>

      </div>
    </div>
  );
}