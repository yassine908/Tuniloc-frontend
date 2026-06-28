import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from '@toast';
import { apiUrl } from '../../common/http.jsx';
import './reset-password.css';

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
  return { 
    'strength-very-weak': 'Very weak', 
    'strength-weak': 'Weak', 
    'strength-medium': 'Medium', 
    'strength-strong': 'Strong', 
    'strength-very-strong': 'Very strong' 
  }[cls] || '';
}

/* ── Requirement row (moved outside component) ── */
const Req = ({ ok, label }) => (
  <div className={`reset-password-requirement${ok ? ' valid' : ''}`}>
    <i className={`fas ${ok ? 'fa-check-circle' : 'fa-circle'}`} />
    {label}
  </div>
);

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Initialize formData directly from URL params (no effect needed)
  const [formData, setFormData] = useState(() => {
    const token = searchParams.get('token') || '';
    const email = searchParams.get('email') || '';
    return {
      token,
      email,
      password: '',
      password_confirmation: '',
    };
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Validation effect: only navigate away if params are missing
  useEffect(() => {
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    if (!token || !email) {
      toast.error('Invalid link. Please request a new password reset link.');
      navigate('/auth/forgot-password');
    }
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
      toast.error('Please enter a password');
      return false;
    }

    if (!req.length || !req.uppercase || !req.lowercase || !req.number) {
      toast.error('Password does not meet the security requirements.');
      return false;
    }

    if (formData.password !== formData.password_confirmation) {
      toast.error('Passwords do not match');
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
        toast.success('Password reset successfully!');
        setTimeout(() => {
          navigate('/auth/signin');
        }, 2000);
      }
    } catch (error) {
      if (error.response?.status === 429) {
        toast.error('Too many attempts. Please try again in a few minutes.');
      } else if (error.response?.status === 400) {
        toast.error(error.response.data.message || 'Invalid or expired token');
        setTimeout(() => {
          navigate('/auth/forgot-password');
        }, 3000);
      } else if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        Object.values(errors).forEach(errArray => {
          errArray.forEach(err => toast.error(err));
        });
      } else {
        toast.error('An error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-password-page">
      <div className="reset-password-card">

        {/* Left Side: Brand Banner & Steps */}
        <div className="reset-password-banner">
          <div className="banner-logo-wrapper">
            <div className="banner-logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <span className="banner-brand-name">TuniLoc</span>
          </div>

          <div className="banner-content">
            <h1>Secure your <span className="highlight">TuniLoc account</span></h1>
            <p>Choose a strong password to protect your listings and reservations.</p>
          </div>

          {/* Steps Animations List */}
          <div className="banner-steps">
            <div className="banner-step completed">
              <div className="step-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div className="step-info">
                <h3>E-mail verified</h3>
              </div>
            </div>

            <div className="step-line active"></div>

            <div className="banner-step active">
              <div className="step-badge">
                <span>2</span>
              </div>
              <div className="step-info">
                <h3>New password</h3>
              </div>
            </div>

            <div className="step-line"></div>

            <div className="banner-step pending">
              <div className="step-badge">
                <span>3</span>
              </div>
              <div className="step-info">
                <h3>Secure connection</h3>
              </div>
            </div>
          </div>

          {/* Silhouette Buildings at bottom */}
          <div className="banner-buildings">
            <svg viewBox="0 0 400 150" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="20" y="90" width="25" height="60" rx="2" fill="currentColor" fillOpacity="0.1" />
              <rect x="55" y="60" width="30" height="90" rx="2" fill="currentColor" fillOpacity="0.1" />
              <rect x="95" y="80" width="28" height="70" rx="2" fill="currentColor" fillOpacity="0.1" />
              <rect x="135" y="30" width="35" height="120" rx="2" fill="currentColor" fillOpacity="0.15" />
              <rect x="180" y="50" width="40" height="100" rx="2" fill="currentColor" fillOpacity="0.1" />
              <rect x="230" y="80" width="25" height="70" rx="2" fill="currentColor" fillOpacity="0.1" />
              <rect x="265" y="20" width="38" height="130" rx="2" fill="currentColor" fillOpacity="0.15" />
              <rect x="315" y="70" width="30" height="80" rx="2" fill="currentColor" fillOpacity="0.1" />
              <rect x="355" y="95" width="25" height="55" rx="2" fill="currentColor" fillOpacity="0.1" />

              <circle cx="145" cy="45" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="160" cy="45" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="145" cy="60" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="160" cy="60" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="145" cy="75" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="160" cy="75" r="2" fill="currentColor" fillOpacity="0.4" />

              <circle cx="277" cy="35" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="291" cy="35" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="277" cy="50" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="291" cy="50" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="277" cy="65" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="291" cy="65" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="277" cy="80" r="2" fill="currentColor" fillOpacity="0.4" />
              <circle cx="291" cy="80" r="2" fill="currentColor" fillOpacity="0.4" />
            </svg>
          </div>
        </div>

        {/* Right Side: Form Content (Light Mode) */}
        <div className="reset-password-body">
          {/* Header Mobile Brand */}
          <div className="mobile-brand">
            <div className="banner-logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <span className="banner-brand-name">TuniLoc</span>
          </div>

          {/* Badge/Pill */}
          <div className="reset-password-pill">
            <span className="pill-dot"></span>
            Step 2 of 3
          </div>

          {/* Heading */}
          <div className="reset-password-heading">
            <h1>New password</h1>
            <p>Create a secure password for your account.</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>

            {/* Account Email Display (Readonly) */}
            <div className="reset-password-account-display">
              <svg className="account-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m2 7 10 7 10-7" />
              </svg>
              <span>Account <strong>{formData.email}</strong></span>
            </div>

            {/* Password with Strength segments */}
            <div className="reset-password-field">
              <label className="reset-password-field-label">New password</label>
              <div className={`reset-password-strength-container ${strengthClass}`}>
                <div className="reset-password-input-wrap">
                  <input
                    className="reset-password-input"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 8 characters"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    disabled={loading}
                  />
                  <button className="reset-password-toggle-btn" type="button"
                          onClick={() => setShowPassword(!showPassword)}>
                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
                  </button>
                </div>

                {/* Segmented Strength Bar */}
                <div className="strength-bars">
                  <div className="bar-segment"></div>
                  <div className="bar-segment"></div>
                  <div className="bar-segment"></div>
                  <div className="bar-segment"></div>
                </div>

                {formData.password && (
                  <>
                    <div className="reset-password-strength-text">{strengthLabel}</div>
                    <div className="reset-password-requirements">
                      <Req ok={req.length}    label="At least 8 characters" />
                      <Req ok={req.uppercase} label="1 uppercase letter" />
                      <Req ok={req.lowercase} label="1 lowercase letter" />
                      <Req ok={req.number}    label="1 number" />
                      <Req ok={req.special}   label="1 special character" />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Confirm Password */}
            <div className="reset-password-field">
              <label className="reset-password-field-label">Confirm password</label>
              <div className="reset-password-input-wrap">
                <input
                  className="reset-password-input"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  value={formData.password_confirmation}
                  onChange={(e) => setFormData(prev => ({ ...prev, password_confirmation: e.target.value }))}
                  disabled={loading}
                />
                <button className="reset-password-toggle-btn" type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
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
                  Resetting...
                </>
              ) : (
                <>
                  <svg className="submit-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                  </svg>
                  Reset password
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="reset-password-footer">
            <p className="reset-password-link-text">
              <Link to="/auth/signin">
                <i className="fas fa-arrow-left" style={{ marginRight: '6px', fontSize: '0.8rem' }} />
                Back to login
              </Link>
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}