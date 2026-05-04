import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import AdminNavbar from './Navbar/AdminNavbar';
import AdminSidebar from './Sidebar/sidebar';
import { useTheme } from '../../common/DarkMode/ThemeContext';

const AdminLayout = () => {
  const { darkMode } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    
    // Rediriger vers listings dès qu'on commence à taper
    if (query.trim().length > 0 && location.pathname !== '/admin/listings') {
      navigate('/admin/listings');
    }
  };

  const handleNavigateToListings = () => {
    if (location.pathname !== '/admin/listings') {
      navigate('/admin/listings');
    }
  };

  // Réinitialiser la recherche quand on quitte la page listings
  useEffect(() => {
    if (location.pathname !== '/admin/listings') {
      setSearchQuery('');
    }
  }, [location.pathname]);

  // Fermer la sidebar mobile quand on change de page
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  return (
    <>
      <style>{`
        @media (max-width: 1023px) {
          .admin-sidebar-desktop {
            display: none !important;
          }
        }
        
        @media (min-width: 1024px) {
          .admin-sidebar-mobile-overlay,
          .admin-sidebar-mobile-content,
          .admin-toggle-button {
            display: none !important;
          }
        }
      `}</style>

      <div style={{ ...styles.container, backgroundColor: darkMode ? '#0b1220' : '#f1f5f9' }}>
        {/* Navbar fixe en haut */}
        <AdminNavbar 
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onNavigateToListings={handleNavigateToListings}
        />
        
        {/* Container principal avec Sidebar + Contenu */}
        <div style={styles.mainContainer}>
          {/* Sidebar Desktop */}
          <aside style={{ ...styles.sidebarDesktop, backgroundColor: darkMode ? '#111827' : '#0f172a' }} className="admin-sidebar-desktop">
            <AdminSidebar currentPath={location.pathname} />
          </aside>
          
          {/* Sidebar Mobile - Overlay */}
          {isSidebarOpen && (
            <>
              <div 
                style={styles.overlay}
                className="admin-sidebar-mobile-overlay"
                onClick={() => setIsSidebarOpen(false)}
              />
              <aside 
                style={{ ...styles.sidebarMobile, backgroundColor: darkMode ? '#111827' : '#0f172a' }}
                className="admin-sidebar-mobile-content"
              >
                <AdminSidebar currentPath={location.pathname} />
              </aside>
            </>
          )}
          
          {/* Contenu principal */}
          <main style={{ ...styles.content, backgroundColor: darkMode ? '#0b1220' : '#f1f5f9', color: darkMode ? '#e5e7eb' : '#0f172a' }}>
            <button
              style={styles.toggleButton}
              className="admin-toggle-button"
              onClick={() => setIsSidebarOpen(true)}
            >
              ☰ Menu
            </button>
            
            {/* IMPORTANT: Passer searchQuery à Outlet pour qu'il arrive aux enfants */}
            <Outlet context={{ searchQuery }} />
          </main>
        </div>
      </div>
    </>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f1f5f9',
  },
  mainContainer: {
    display: 'flex',
    flex: 1,
    position: 'relative',
  },
  sidebarDesktop: {
    width: '260px',
    backgroundColor: '#0f172a',
    boxShadow: '2px 0 8px rgba(0, 0, 0, 0.2)',
    position: 'sticky',
    top: '0',
    height: '100vh',
    flexShrink: 0,
    zIndex: 10,
    overflowY: 'auto',
  },
  sidebarMobile: {
    position: 'fixed',
    top: '0',
    left: 0,
    width: '280px',
    height: '100vh',
    backgroundColor: '#0f172a',
    boxShadow: '4px 0 16px rgba(0, 0, 0, 0.4)',
    zIndex: 1001,
    animation: 'slideIn 0.3s ease-out',
  },
  overlay: {
    position: 'fixed',
    top: '0',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    zIndex: 1000,
    animation: 'fadeIn 0.3s ease-out',
  },
  content: {
    flex: 1,
    padding: '0',
    backgroundColor: '#f1f5f9',
    minHeight: '100vh',
    overflowY: 'auto',
  },
  toggleButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '12px 20px',
    marginBottom: '20px',
    backgroundColor: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '600',
    boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
    transition: 'all 0.2s',
  },
};

export default AdminLayout;