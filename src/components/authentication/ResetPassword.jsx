import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { apiUrl } from '../common/http.jsx';
import '../../css/reset-password.css';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    token: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [loading, setLoading] = useState(false);
  const [strength, setStrength] = useState(0);

  useEffect(() => {
    // Get token and email from URL params
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    if (!token || !email) {
      toast.error('Lien invalide. Veuillez demander un nouveau lien de réinitialisation.');
      navigate('/auth/forgot-password');
      return;
    }

    setFormData(prev => ({ ...prev, token, email }));
  }, [searchParams, navigate]);

  const handlePasswordChange = (e) => {
    const val = e.target.value;
    setFormData(prev => ({ ...prev, password: val }));

    // Calculate password strength
    let score = 0;
    if (val.length >= 8) score++;
    if (val.length >= 12) score++;
    if (/[A-Z]/.test(val) && /[a-z]/.test(val) && /[0-9]/.test(val)) score++;
    setStrength(score);
  };

  const getBarClass = (index) => {
    if (strength === 0 || index >= strength) return 'reset-password-strength-bar';
    if (strength === 1) return 'reset-password-strength-bar weak';
    if (strength === 2) return 'reset-password-strength-bar fair';
    return 'reset-password-strength-bar strong';
  };

  const validateForm = () => {
    if (!formData.password) {
      toast.error('Veuillez saisir un mot de passe');
      return false;
    }

    if (formData.password.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères');
      return false;
    }

    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      toast.error('Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre');
      return false;
    }

    if (formData.password !== formData.password_confirmation) {
      toast.error('Les mots de passe ne correspondent pas');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await axios.post(`${apiUrl}reset-password`, formData);

      if (response.data.status === 'success') {
        toast.success('Mot de passe réinitialisé avec succès !');
        setTimeout(() => {
          navigate('/auth/signin');
        }, 2000);
      }
    } catch (error) {
      if (error.response?.status === 429) {
        toast.error('Trop de tentatives. Veuillez réessayer dans quelques minutes.');
      } else if (error.response?.status === 400) {
        toast.error(error.response.data.message || 'Token invalide ou expiré');
        setTimeout(() => {
          navigate('/auth/forgot-password');
        }, 3000);
      } else if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        Object.values(errors).forEach(errArray => {
          errArray.forEach(err => toast.error(err));
        });
      } else {
        toast.error('Une erreur est survenue. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-password-page">
      <div className="reset-password-card">

        {/* Brand */}
        <div className="reset-password-brand">
          <div className="reset-password-brand-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span className="reset-password-brand-name">TuniLoc</span>
        </div>

        {/* Heading */}
        <div className="reset-password-heading">
          <h1>Nouveau <em>mot de passe</em></h1>
          <p>Créez un mot de passe sécurisé pour votre compte</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Email (readonly) */}
          <div className="reset-password-field">
            <label className="reset-password-field-label">Email</label>
            <div className="reset-password-input-wrap">
              <svg className="reset-password-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m2 7 10 7 10-7" />
              </svg>
              <input
                className="reset-password-input"
                type="email"
                value={formData.email}
                readOnly
                disabled
              />
            </div>
          </div>

          {/* Password */}
          <div className="reset-password-field">
            <label className="reset-password-field-label">Nouveau mot de passe</label>
            <div className="reset-password-input-wrap">
              <svg className="reset-password-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
              <input
                className="reset-password-input has-toggle"
                type={showPw ? 'text' : 'password'}
                placeholder="Minimum 8 caractères"
                value={formData.password}
                onChange={handlePasswordChange}
                disabled={loading}
              />
              <button
                className="reset-password-toggle-btn"
                onClick={() => setShowPw(!showPw)}
                type="button"
                disabled={loading}
              >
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
            <div className="reset-password-strength">
              <div className={getBarClass(1)} />
              <div className={getBarClass(2)} />
              <div className={getBarClass(3)} />
            </div>
            <p className="reset-password-hint">
              Min. 8 caractères, avec majuscule, minuscule et chiffre
            </p>
          </div>

          {/* Confirm Password */}
          <div className="reset-password-field">
            <label className="reset-password-field-label">Confirmer le mot de passe</label>
            <div className="reset-password-input-wrap">
              <svg className="reset-password-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <input
                className="reset-password-input has-toggle"
                type={showPw2 ? 'text' : 'password'}
                placeholder="Répétez votre mot de passe"
                value={formData.password_confirmation}
                onChange={(e) => setFormData(prev => ({ ...prev, password_confirmation: e.target.value }))}
                disabled={loading}
              />
              <button
                className="reset-password-toggle-btn"
                onClick={() => setShowPw2(!showPw2)}
                type="button"
                disabled={loading}
              >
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
          <button
            type="submit"
            className="reset-password-submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Réinitialisation...
              </>
            ) : (
              <>
                Réinitialiser le mot de passe
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="reset-password-footer">
          <p className="reset-password-link-text">
            Retour à la{' '}
            <Link to="/auth/signin">page de connexion</Link>
          </p>
        </div>

      </div>
    </div>
  );
}
