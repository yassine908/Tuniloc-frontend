import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, Outlet } from 'react-router-dom';
import AdminNavbar from './components/AdminNavbar';
import ListingsTable from './components/ListingsTable';
import ClientList from './components/ClientList';
import Testimonials from './components/Testimonials';
// ... autres imports

// Composant wrapper pour gérer la navigation
const AdminLayout = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchChange = (query) => {
    setSearchQuery(query);
  };

  const handleNavigateToListings = () => {
    // Rediriger vers listings seulement si on n'y est pas déjà
    if (location.pathname !== '/admin/listings') {
      navigate('/admin/listings');
    }
  };

  return (
    <div>
      <AdminNavbar 
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onNavigateToListings={handleNavigateToListings}
      />
      <Outlet/>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/admin/*" element={<AdminLayout />} />
        {/* ... autres routes */}
      </Routes>
    </Router>
  );
}

export default App;