import React, { useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Authcontext } from './Auth';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const FacebookCallback = () => {
  const navigate = useNavigate();
  const { login } = useContext(Authcontext);
  const processingRef = React.useRef(false);

  useEffect(() => {
    if (processingRef.current) return;
    processingRef.current = true;

    const handleCallback = () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const encodedData = urlParams.get('data');
        const error = urlParams.get('error');

        if (error) {
          toast.error("Erreur lors de l'authentification Facebook", {
            position: "top-right",
            autoClose: 3000,
          });
          setTimeout(() => {
            navigate('/auth/signin');
          }, 2000);
          return;
        }

        if (!encodedData) {
          toast.error("Données d'authentification manquantes", {
            position: "top-right",
            autoClose: 3000,
          });
          setTimeout(() => {
            navigate('/auth/signin');
          }, 2000);
          return;
        }

        const result = JSON.parse(atob(encodedData));

        if (!result.status) {
          toast.error(result.message || "Erreur lors de l'authentification Facebook", {
            position: "top-right",
            autoClose: 3000,
          });
          setTimeout(() => {
            navigate('/auth/signin');
          }, 2000);
          return;
        }

        const rememberMe = localStorage.getItem('social_login_remember') === 'true';

        if (rememberMe && result.user.email) {
          localStorage.setItem('remembered_email', result.user.email);
        }

        localStorage.removeItem('social_login_remember');

        const userData = {
          id: result.user.id,
          token: result.token,
          role: result.user.role,
          email: result.user.email,
          name: result.user.name,
          avatar: result.user.avatar || null,
        };

        login(userData);

        toast.success("Connexion réussie avec Facebook !", {
          position: "top-right",
          autoClose: 2000,
        });

        setTimeout(() => {
          const roleRoutes = {
            admin: "/admin/adminhomepage",
            client: "/client/clienthomepage",
            partner: "/partner/partnerhomepage",
          };
          const redirectPath = roleRoutes[result.user.role.toLowerCase()];
          if (redirectPath) {
            navigate(redirectPath);
          } else {
            toast.error("Rôle utilisateur non reconnu");
            navigate('/auth/signin');
          }
        }, 1500);
      } catch (error) {
        console.error('Facebook callback error:', error);
        toast.error("Erreur lors de la connexion avec Facebook", {
          position: "top-right",
          autoClose: 3000,
        });
        setTimeout(() => {
          navigate('/auth/signin');
        }, 2000);
      }
    };

    handleCallback();
  }, [navigate, login]);

  return (
    <>
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes bounce-custom {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        @keyframes pulse-custom {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .animate-spin-slow {
          animation: spin-slow 2s linear infinite;
        }

        .animate-bounce-1 {
          animation: bounce-custom 1s ease-in-out infinite;
        }

        .animate-bounce-2 {
          animation: bounce-custom 1s ease-in-out infinite 0.2s;
        }

        .animate-bounce-3 {
          animation: bounce-custom 1s ease-in-out infinite 0.4s;
        }

        .animate-pulse-custom {
          animation: pulse-custom 2s ease-in-out infinite;
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
        <ToastContainer />

        <div className="max-w-md w-full">
          {/* Logo/Brand Section */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-2xl mb-4 shadow-lg">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Tuniloc</h1>
            <p className="text-gray-500">Connexion en cours...</p>
          </div>

          {/* Loading Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="flex flex-col items-center space-y-6">
              {/* Facebook Icon */}
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center shadow-lg">
                  <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </div>
                <div className="absolute inset-0 animate-spin-slow">
                  <div className="w-full h-full border-4 border-transparent border-t-blue-600 rounded-full"></div>
                </div>
              </div>

              {/* Loading Text */}
              <div className="text-center space-y-2">
                <h2 className="text-xl font-semibold text-gray-800">
                  Authentification Facebook
                </h2>
                <p className="text-gray-500 text-sm">
                  Veuillez patienter pendant que nous vérifions vos informations
                </p>
              </div>

              {/* Loading Dots */}
              <div className="flex space-x-2">
                <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce-1"></div>
                <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce-2"></div>
                <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce-3"></div>
              </div>

              {/* Progress Steps */}
              <div className="w-full space-y-3 pt-4">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-600">Connexion à Facebook établie</span>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 animate-pulse-custom">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                  <span className="text-sm text-gray-600">Vérification des données...</span>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                  <span className="text-sm text-gray-400">Redirection vers votre espace</span>
                </div>
              </div>
            </div>
          </div>

          {/* Security Badge */}
          <div className="mt-6 text-center">
            <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Connexion sécurisée</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FacebookCallback;
