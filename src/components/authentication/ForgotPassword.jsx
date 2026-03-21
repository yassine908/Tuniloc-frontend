import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { apiUrl } from '../common/http.jsx';
import '../../css/forgot-password.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!email) {
      toast.error('Veuillez saisir votre adresse email');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Veuillez saisir une adresse email valide');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${apiUrl}forgot-password`, {
        email: email.toLowerCase().trim(),
      });

      if (response.data.status === 'success') {
        setEmailSent(true);
        toast.success('Email de réinitialisation envoyé !');
      }
    } catch (error) {
      if (error.response?.status === 429) {
        toast.error('Trop de tentatives. Veuillez réessayer dans quelques minutes.');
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
    <div className="forgot-password-page">
      <div className="forgot-password-card">

        {/* Brand */}
        <div className="forgot-password-brand">
          <div className="forgot-password-brand-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span className="forgot-password-brand-name">TuniLoc</span>
        </div>

        {!emailSent ? (
          <>
            {/* Heading */}
            <div className="forgot-password-heading">
              <h1>Mot de passe <em>oublié</em> ?</h1>
              <p>Pas de souci ! Entrez votre email et nous vous enverrons un lien pour réinitialiser votre mot de passe.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              {/* Email */}
              <div className="forgot-password-field">
                <label className="forgot-password-field-label">Adresse email</label>
                <div className="forgot-password-input-wrap">
                  <svg className="forgot-password-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m2 7 10 7 10-7" />
                  </svg>
                  <input
                    className="forgot-password-input"
                    type="email"
                    placeholder="vous@exemple.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    autoFocus
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="forgot-password-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    Envoyer le lien
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </>
                )}
              </button>
            </form>
          </>
        ) : (
          <>
            {/* Success State */}
            <div className="forgot-password-success">
              <div className="success-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <h2>Email envoyé !</h2>
              <p>Si votre adresse email est enregistrée, vous recevrez un lien de réinitialisation dans quelques instants.</p>
              <p className="check-spam">N'oubliez pas de vérifier vos spams !</p>
            </div>
          </>
        )}

        {/* Footer */}
        <div className="forgot-password-footer">
          <p className="forgot-password-link-text">
            Vous vous souvenez de votre mot de passe ?{' '}
            <Link to="/auth/signin">Se connecter</Link>
          </p>
        </div>

      </div>
    </div>
  );
}
