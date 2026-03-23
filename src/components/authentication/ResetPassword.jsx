import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { apiUrl } from '../common/http.jsx';
import '../../css/reset-password.css';

/* ── Strength helpers (same as signup) ── */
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

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    token: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    if (!token || !email) {
      toast.error('Lien invalide. Veuillez demander un nouveau lien de réinitialisation.');
      navigate('/auth/forgot-password');
      return;
    }

    setFormData(prev => ({ ...prev, token, email }));
  }, [searchParams, navigate]);

  const req = {
    length:    formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    number:    /[0-9]/.test(formData.password),
    special:   /[^A-Za-z0-9]/.test(formData.password),
  };

  const strengthClass = getStrengthClass(formData.password);
  const strengthLabel = getStrengthLabel(strengthClass);

  const validateForm = () => {
    if (!formData.password) {
      toast.error('Veuillez saisir un mot de passe');
      return false;
    }

    if (!req.length || !req.uppercase || !req.lowercase || !req.number) {
      toast.error('Le mot de passe ne répond pas aux exigences de sécurité.');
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

  /* ── Requirement row ── */
  const Req = ({ ok, label }) => (
    <div className={`reset-password-requirement${ok ? ' valid' : ''}`}>
      <i className={`fas ${ok ? 'fa-check-circle' : 'fa-circle'}`} />
      {label}
    </div>
  );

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
          <h1>Nouveau mot de passe</h1>
          <p>Créez un mot de passe sécurisé pour votre compte</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Email (readonly) */}
          <div className="reset-password-field">
            <label className="reset-password-field-label">Email</label>
            <div className="reset-password-input-wrap">
              <input
                className="reset-password-input"
                type="email"
                value={formData.email}
                readOnly
                disabled
              />
            </div>
          </div>

          {/* Password with strength meter */}
          <div className="reset-password-field">
            <label className="reset-password-field-label">Nouveau mot de passe</label>
            <div className={`reset-password-strength-container ${strengthClass}`}>
              <div className="reset-password-input-wrap">
                <input
                  className="reset-password-input"
                  type="password"
                  placeholder="Minimum 8 caractères"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  disabled={loading}
                />
              </div>

              {formData.password && (
                <>
                  <div className="reset-password-strength-meter">
                    <div className="reset-password-strength-meter-fill" />
                  </div>
                  <div className="reset-password-strength-text">{strengthLabel}</div>
                  <div className="reset-password-requirements">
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

          {/* Confirm Password */}
          <div className="reset-password-field">
            <label className="reset-password-field-label">Confirmer le mot de passe</label>
            <div className="reset-password-input-wrap">
              <input
                className="reset-password-input"
                type="password"
                placeholder="Répétez votre mot de passe"
                value={formData.password_confirmation}
                onChange={(e) => setFormData(prev => ({ ...prev, password_confirmation: e.target.value }))}
                disabled={loading}
              />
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
