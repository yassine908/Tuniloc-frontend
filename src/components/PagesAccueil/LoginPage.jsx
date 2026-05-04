import React from 'react';
import { Outlet, useLocation, Navigate } from 'react-router-dom';
import '../authentication/loginpage.css';
import Silk_effect from '../effects/silk_effect';
import Header from '../common/Header/Header.jsx';

function LoginPage() {
    const location = useLocation();
    
    // Redirigez l'URL /auth/ vers le formulaire d'inscription par défaut
    if (location.pathname === '/auth' || location.pathname === '/auth/') {
        return <Navigate to="signin" replace />;
    }
  
    return (
        <div className="login-page-container">
            {/* Background Silk Effect - Couleurs harmonisées avec le thème */}
            <div className="silk-background">
                <Silk_effect
                    speed={2.5}
                    scale={0.7}
                    color="#7B9FB1"
                    noiseIntensity={0.5}
                    rotation={0.07}
                />
            </div>
          

            {/* Content Overlay - Formulaires centrés */}
            <div className="login-page-content">
                <main className="login-page-main">
                    <Outlet />
                    
                </main>
            </div>
        </div>
    );
}

export default LoginPage;