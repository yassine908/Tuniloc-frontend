import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import Home from './components/frontend/Home.jsx';
import About from './components/frontend/About.jsx';
import NotfoundPage from './components/frontend/notfoundpage.jsx';
import Partnership from './components/frontend/Partnership.jsx';
import ContactPage from './components/frontend/contactPage.jsx';

import LoginPage from './components/frontend/loginPage.jsx';
import Signin from './components/authentication/signin.jsx';
import Signup from './components/authentication/signup.jsx';


import AdminLayout from './components/adminInterface/adminLayout.jsx'; // ⚠️ Import Layout
import AdminDashboard from './components/adminInterface/dashboard.jsx'; // ⚠️ Import Dashboard
import ListingsTable from './components/adminInterface/Listingstable.jsx';
import ClientLayout from './components/clientInterface/ClientLayout.jsx'; // ⚠️ Import Layout
import ClientListingsPage from './components/clientInterface/ClientListingsPage.jsx'; // ⚠️ Import Client Dashboard
import ClientReservation from './components/clientInterface/ClientReservation.jsx';
import PartnerRequestFlow from "./components/clientInterface/PartnerRequestFlow";


import 'bootstrap/dist/css/bootstrap.min.css';
import './assets/style.scss';

import RequireAuth from './components/common/RequireAuth.jsx';
import { AuthProvider } from './components/authentication/Auth.jsx';
import Create from './components/adminInterface/create.jsx';
import Edit from './components/adminInterface/edit.jsx';
import ListeHomes from './components/frontend/ListeHomes.jsx';
import HomeDetails from './components/common/HomeDetails.jsx';
import ClientdetailsPage from './components/clientInterface/ClientdetailsPage.jsx';
import ClientList from './components/adminInterface/ClientsListe.jsx';
import PartnerLayout from './components/partnerInterface/LayoutPartner.jsx';
import PartnerDashboard from './components/partnerInterface/PartnerDashboard.jsx';

import PartnerListings from './components/partnerInterface/partnerListings.jsx';
import PartnerReservations from './components/partnerInterface/PartnerReservations.jsx';
import ClientFavoris from './components/clientInterface/ClientFavoris.jsx';
import GoogleCallback from './components/authentication/GoogleCallback.jsx';
import PartnerList from './components/adminInterface/PartnersListe.jsx';
import SettingsPage from './components/common/SettingsPage.jsx';
import PartnerRequestFlow from './components/clientInterface/PartnerRequestFlow.jsx';
import ListePartnerRequest from './components/adminInterface/ListPartnerRequest.jsx';
import AdminContactMessages from './components/adminInterface/ContactTable.jsx';







// ------------------------------
// ROUTER
// ------------------------------

const router = createBrowserRouter([

  // ------------------------------
  // 🍀 Frontend pages
  // ------------------------------
  { path: '/', element: <Home /> },
  { path: '/about', element: <About /> },
  { path: '/partnership', element: <Partnership /> },
  { path: '/contactPage', element: <ContactPage /> },
  { path: '/homes', element: <ListeHomes /> },
  { path: "/service/:id", element: <HomeDetails /> },






  // ------------------------------
  // 🔐 AUTH pages WITH CHILDREN
  // ------------------------------
  {
    path: '/auth',
    element: <LoginPage />,
    children: [
      { path: 'signin', element: <Signin /> },
      { path: 'signup', element: <Signup /> },
    ],
  },

  // ------------------------------
  //  Google OAuth Callback
  // ------------------------------
  {
    path: '/auth/google/callback',
    element: <GoogleCallback />
  },

  // ------------------------------
  // 👤 Client Interface (Main) - PROTÉGÉ
  // ------------------------------
  {
    path: '/client',
    element: (
      <RequireAuth role="client">
        <ClientLayout /> {/* ⚠️ Layout qui contient Sidebar + Navbar */}
      </RequireAuth>
    ),
    children: [
      {
        path: 'clienthomepage',
        element: <ClientListingsPage /> // ⚠️ Dashboard s'affiche dans <Outlet />
      },
      {
        path: 'reservations',
        element: <ClientReservation /> // ⚠️ ListingsTable s'affiche dans <Outlet />
      },
      {
        path: 'service/:id',  // ⚠️ Nouvelle route pour les détails
        element: <ClientdetailsPage />
      },
      {
        path: 'favoris',  // ⚠️ Nouvelle route pour les détails
        element: <ClientFavoris />
      },
      {
        path: 'partner-request',  
        element: <PartnerRequestFlow />
      },
      {
        path: 'settings',
        element: <SettingsPage />
      },
      {
        path: 'partner-request',
        element: <PartnerRequestFlow />
      },



    ],
  },
  // ------------------------------
  // 👤 Partner Interface (Main) - PROTÉGÉ
  // ------------------------------
  {
    path: '/Partner',
    element: (
      <RequireAuth role="partner">
        <PartnerLayout /> {/* ⚠️ Layout qui contient Sidebar + Navbar */}
      </RequireAuth>
    ),
    children: [
      {
        path: 'partnerhomepage',
        element: <PartnerDashboard /> // ⚠️ Dashboard s'affiche dans <Outlet />

      },
      { 
        path: 'properties', 
        element: <PartnerListings /> // ⚠️ Dashboard s'affiche dans <Outlet />
      },
      { 
        path: 'listings/create', 
        element: <Create /> // ⚠️ ListingsTable s'affiche dans <Outlet />
      },
      { 
        path: 'listings/edit/:id', 
        element: <Edit /> // ⚠️ ListingsTable s'affiche dans <Outlet />
      },
      { 
        path: 'reservations', 
        element: <PartnerReservations />
      },
      {
        path: 'settings',
        element: <SettingsPage />
      },

      
    
    ]},
    


  // ------------------------------
  // 🛡️ Admin Interface (Protected) - AVEC LAYOUT
  // ------------------------------
  {
    path: '/admin',
    element: (
      <RequireAuth role="admin">
        <AdminLayout /> {/* ⚠️ Layout qui contient Sidebar + Navbar */}
      </RequireAuth>
    ),
    children: [
      {
        path: 'adminhomepage',
        element: <AdminDashboard /> // ⚠️ Dashboard s'affiche dans <Outlet />
      },
      {
        path: 'listings',
        element: <ListingsTable /> // ⚠️ ListingsTable s'affiche dans <Outlet />
      },
      {
        path: 'listings/create',
        element: <Create /> // ⚠️ ListingsTable s'affiche dans <Outlet />
      },
      {
        path: 'listings/edit/:id',
        element: <Edit /> // ⚠️ ListingsTable s'affiche dans <Outlet />
      },
      {
        path: 'clients',
        element: <ClientList /> // ⚠️ ListingsTable s'affiche dans <Outlet />
      },
      {
        path: 'partners',
        element: <PartnerList /> 
      },

      {
        path: 'partners-requests',
        element: <ListePartnerRequest/> 
      },
      {
        path: 'contact',
        element: <AdminContactMessages/> 
      },
       {
        path: 'settings',
        element: <SettingsPage />
      },

      // ⚠️ Ajoutez d'autres routes ici
      { path: 'testimonials', element: <h1>Testimonials Page</h1> },
      { path: 'clients', element: <h1>Clients Page</h1> },
      { path: 'partners', element: PartnerList },
      { path: 'settings', element: <h1>Settings Page</h1> },
    ],
  },


  // ------------------------------
  // ❌ 404
  // ------------------------------
  { path: '*', element: <NotfoundPage /> },

]);


// ------------------------------
// RENDER
// ------------------------------

createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <RouterProvider router={router} />
  </AuthProvider>
);
