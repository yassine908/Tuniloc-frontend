import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import Home from './components/frontend/Home.jsx';
import About from './components/frontend/About.jsx';
import NotfoundPage from './components/frontend/notfoundpage.jsx';
import Partnership from './components/frontend/Partnership.jsx';
import ContactPage from './components/frontend/contactPage.jsx';
import PrivacyPolicy from './components/frontend/PrivacyPolicy.jsx';
import TermsOfService from './components/frontend/TermsOfService.jsx';
import DataDeletion from './components/frontend/DataDeletion.jsx';

import LoginPage from './components/frontend/LoginPage.jsx';
import Signin from './components/authentication/signin.jsx';
import Signup from './components/authentication/signup.jsx';
import ForgotPassword from './components/authentication/ForgotPassword.jsx';
import ResetPassword from './components/authentication/ResetPassword.jsx';
import SetPassword from './authentication/SetPassword.jsx';


import AdminLayout from './components/interfaces/adminInterface/adminLayout.jsx'; // ⚠️ Import Layout
import AdminDashboard from './components/interfaces/adminInterface/dashboard.jsx'; // ⚠️ Import Dashboard
import ListingsTable from './components/interfaces/adminInterface/Listingstable.jsx';
import ClientLayout from './components/interfaces/clientInterface/ClientLayout.jsx'; // ⚠️ Import Layout
import ClientListingsPage from './components/interfaces/clientInterface/ClientListingsPage.jsx'; // ⚠️ Import Client Dashboard
import ClientReservations from './components/interfaces/clientInterface/ClientReservations.jsx';
import PartnerRequestFlow from "./components/interfaces/clientInterface/PartnerRequestFlow";


import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './assets/style.scss';

import RequireAuth from './components/common/RequireAuth.jsx';
import { AuthProvider } from './components/authentication/Auth.jsx';
import Create from './components/interfaces/adminInterface/Create.jsx';
import Edit from './components/interfaces/adminInterface/Edit.jsx';
import ListeHomes from './components/frontend/ListeHomes.jsx';
import HomeDetails from './components/common/HomeDetails.jsx';
import ClientdetailsPage from './components/interfaces/clientInterface/ClientdetailsPage.jsx';
import ClientList from './components/interfaces/adminInterface/ClientsListe.jsx';
import PartnerLayout from './components/interfaces/partnerInterface/LayoutPartner.jsx';
import PartnerDashboard from './components/interfaces/partnerInterface/PartnerDashboard.jsx';

import PartnerListings from './components/interfaces/partnerInterface/PartnerListings.jsx';
import PartnerReservations from './components/interfaces/partnerInterface/PartnerReservations.jsx';
import ClientFavoris from './components/interfaces/clientInterface/ClientFavoris.jsx';
import GoogleCallback from './components/authentication/GoogleCallback.jsx';
import FacebookCallback from './components/authentication/FacebookCallback.jsx';
import PartnerList from './components/interfaces/adminInterface/PartnersListe.jsx';
import SettingsPage from './components/common/SettingsPage.jsx';

import ListePartnerRequest from './components/interfaces/adminInterface/ListPartnerRequest.jsx';
import AdminContactMessages from './components/interfaces/adminInterface/ContactTable.jsx';
import AdminSchedule from './components/interfaces/adminInterface/AdminSchedule.jsx';
import AmenitiesAdmin from './components/interfaces/adminInterface/AmenitiesAdmin.jsx';
import ReviewsManagement from './components/interfaces/adminInterface/ReviewsManagement.jsx';
import { LanguageProvider } from './components/common/LanguageContext.jsx';
import { ThemeProvider } from './components/common/ThemeContext.jsx';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';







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
  { path: '/privacy-policy', element: <PrivacyPolicy /> },
  { path: '/terms-of-service', element: <TermsOfService /> },
  { path: '/data-deletion', element: <DataDeletion /> },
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
      { path: 'forgot-password', element: <ForgotPassword /> },
      { path: 'reset-password', element: <ResetPassword /> },
      { path: 'set-password', element: <SetPassword /> },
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
  //  Facebook OAuth Callback
  // ------------------------------
  {
    path: '/auth/facebook/callback',
    element: <FacebookCallback />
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
        element: <ClientReservations /> // ⚠️ ListingsTable s'affiche dans <Outlet />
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
    path: '/partner',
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
        path: 'schedules',
        element: <AdminSchedule />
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
        path: 'amenities',
        element: <AmenitiesAdmin />
      },
      {
        path: 'reviews',
        element: <ReviewsManagement />
      },
       {
        path: 'settings',
        element: <SettingsPage />
      },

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
    <ThemeProvider>
      <LanguageProvider>
        <RouterProvider router={router} />
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </LanguageProvider>
    </ThemeProvider>
  </AuthProvider>
);
