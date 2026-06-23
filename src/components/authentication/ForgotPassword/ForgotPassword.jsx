import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from '@toast';
import { apiUrl } from '../../common/http.jsx';
import './forgot-password.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${apiUrl}forgot-password`, {
        email: email.toLowerCase().trim(),
      });

      if (response.data.status === 'success') {
        setEmailSent(true);
        toast.success('Reset email sent successfully!');
      }
    } catch (error) {
      if (error.response?.status === 429) {
        toast.error('Too many attempts. Please try again in a few minutes.');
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
    <div className="forgot-password-page">
      <div className="forgot-password-card">
        
        {/* Left Side: Brand Banner */}
        <div className="forgot-password-banner">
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
            <h1>Find your <span className="highlight">ideal space</span> in Tunisia</h1>
            <p>Thousands of verified accommodations, trusted owners.</p>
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
        <div className="forgot-password-body">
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

          {!emailSent ? (
            <>
              {/* Badge/Pill */}
              <div className="forgot-password-pill">
                <span className="pill-dot"></span>
                Password reset
              </div>

              {/* Heading */}
              <div className="forgot-password-heading">
                <h1>Forgot password?</h1>
                <p>Enter your email address and we will send you a secure reset link.</p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit}>
                {/* Email Field */}
                <div className="forgot-password-field">
                  <label className="forgot-password-field-label">Email address</label>
                  <div className="forgot-password-input-wrap">
                    <svg className="forgot-password-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m2 7 10 7 10-7" />
                    </svg>
                    <input
                      className="forgot-password-input"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      autoFocus
                    />
                  </div>
                </div>

                {/* Alert Information Box */}
                <div className="forgot-password-alert">
                  <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <p>The link will be valid for <strong>15 minutes</strong> and can only be used once.</p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="forgot-password-submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner"></span>
                      Sending...
                    </>
                  ) : (
                    <>
                      <svg className="submit-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                      Send reset link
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
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <h2>Email sent!</h2>
                <p>If your email address is registered, you will receive a reset link in a few moments.</p>
                <p className="check-spam">Don't forget to check your spam folder!</p>
              </div>
            </>
          )}

          {/* Footer */}
          <div className="forgot-password-footer">
            <p className="forgot-password-link-text">
              Do you remember? <Link to="/auth/signin">Sign in</Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

