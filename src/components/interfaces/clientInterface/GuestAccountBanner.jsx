import { useState, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { Authcontext } from '../../authentication/Auth';
import { apiUrl, token as getToken } from '../../common/http';
import { toast } from '@toast';

export default function GuestAccountBanner() {
  const { user } = useContext(Authcontext);
  const location = useLocation();
  const [dismissed, setDismissed] = useState(false);
  const [sending, setSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  // Ne pas afficher sur la page /auth/set-password
  if (location.pathname === '/auth/set-password') {
    return null;
  }

  // Ne pas afficher si pas d'utilisateur ou si email vérifié
  if (!user || user.email_verified_at !== null) {
    return null;
  }

  // Ne pas afficher si dismissé
  if (dismissed) {
    return null;
  }

  const handleResendLink = async () => {
    setSending(true);
    try {
      const authToken = getToken();
      const response = await fetch(`${apiUrl}auth/resend-set-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
      });

      const result = await response.json();

      if (response.ok) {
        setEmailSent(true);
        toast.success('Email envoyé ! Vérifiez votre boîte.');
      } else {
        toast.error(result.message || 'Impossible d\'envoyer l\'email.');
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Une erreur est survenue.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={`alert ${emailSent ? 'alert-success' : 'alert-warning'} alert-dismissible fade show mb-3 d-flex align-items-center`} role="alert">
      <AlertTriangle size={16} className="me-2 flex-shrink-0" />
      <div className="flex-grow-1">
        {emailSent ? (
          <span>Email envoyé ! Vérifiez votre boîte.</span>
        ) : (
          <>
            <span className="fw-semibold">Votre compte n'est pas encore finalisé.</span>
            <span className="ms-2">Vérifiez votre boîte email pour définir votre mot de passe.</span>
          </>
        )}
      </div>
      {!emailSent && (
        <button
          type="button"
          className="btn btn-sm btn-outline-warning ms-2 flex-shrink-0"
          onClick={handleResendLink}
          disabled={sending}
        >
          {sending ? (
            <>
              <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
              Envoi...
            </>
          ) : (
            'Renvoyer le lien'
          )}
        </button>
      )}
      <button
        type="button"
        className="btn-close"
        data-bs-dismiss="alert"
        aria-label="Close"
        onClick={() => setDismissed(true)}
      ></button>
    </div>
  );
}
