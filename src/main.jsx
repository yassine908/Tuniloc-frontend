import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import Home from './components/PagesAccueil/PageHome/Home.jsx';
import About from './components/PagesAccueil/PageAbout/About.jsx';
import NotfoundPage from './components/common/notfoundpage.jsx';
import Partnership from './components/PagesAccueil/PagePartnership/Partnership.jsx';
import ContactPage from './components/PagesAccueil/PageContact/contactPage.jsx';
import PrivacyPolicy from './components/PagesAccueil/Terms&Policy/PrivacyPolicy.jsx';
import TermsOfService from './components/PagesAccueil/Terms&Policy/TermsOfService.jsx';
import DataDeletion from './components/PagesAccueil/Terms&Policy/DataDeletion.jsx';

import LoginPage from './components/PagesAccueil/LoginPage.jsx';
import Signin from './components/authentication/SignIn/signin.jsx';
import Signup from './components/authentication/SignUp/signup.jsx';
import ForgotPassword from './components/authentication/ForgotPassword/ForgotPassword.jsx';
import ResetPassword from './components/authentication/ResetPassword/ResetPassword.jsx';
import SetPassword from './components/authentication/SetPassword/SetPassword.jsx';


import AdminLayout from './components/interfaces/adminInterface/adminLayout.jsx'; // ⚠️ Import Layout
import AdminDashboard from './components/interfaces/adminInterface/Dashboard/dashboard.jsx'; // ⚠️ Import Dashboard
import ListingsTable from './components/interfaces/adminInterface/ListeServices/Listingstable.jsx';
import ClientLayout from './components/interfaces/clientInterface/ClientLayout.jsx'; // ⚠️ Import Layout
import ClientListingsPage from './components/interfaces/clientInterface/ListeServices/ClientListingsPage.jsx'; // ⚠️ Import Client Dashboard
import ClientReservations from './components/interfaces/clientInterface/Reservations/ClientReservations.jsx';
import ClientMessages from './components/interfaces/clientInterface/Contact/ClientContacts.jsx';
import PartnerRequestFlow from "./components/interfaces/clientInterface/PartnerRequest/PartnerRequestFlow.jsx";


import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './assets/style.scss';

import RequireAuth from './components/common/RequireAuth.jsx';
import { AuthProvider } from './components/authentication/Auth.jsx';
import Create from './components/interfaces/adminInterface/Add&UpdateService/Create.jsx';
import Edit from './components/interfaces/adminInterface/Add&UpdateService/Edit.jsx';
import ListeHomes from './components/PagesAccueil/PageHome/AllHomes.jsx';
import HomeDetails from './components/PagesAccueil/PageHome/HomeDetails.jsx';
import ClientdetailsPage from './components/interfaces/clientInterface/ListeServices/ServiceDetails.jsx';
import ClientList from './components/interfaces/adminInterface/ListeClients/ClientsListe.jsx';
import PartnerLayout from './components/interfaces/partnerInterface/LayoutPartner.jsx';
import PartnerDashboard from './components/interfaces/partnerInterface/Dashboard/PartnerDashboard.jsx';

import PartnerListings from './components/interfaces/partnerInterface/ListeServices/PartnerListings.jsx';
import PartnerReservations from './components/interfaces/partnerInterface/ListeReservations/PartnerReservations.jsx';
import ClientFavoris from './components/interfaces/clientInterface/Favoris/ClientFavoris.jsx';
import GoogleCallback from './components/authentication/Callbacks/GoogleCallback.jsx';
import FacebookCallback from './components/authentication/Callbacks/FacebookCallback.jsx';
import PartnerList from './components/interfaces/adminInterface/ListePartners/PartnersListe.jsx';
import SettingsPage from './components/common/DashboardsSettings/SettingsPage.jsx';

import ListePartnerRequest from './components/interfaces/adminInterface/ListePartnersRequests/ListPartnerRequest.jsx';
import AdminContactMessages from './components/interfaces/adminInterface/ListeContact/ContactTable.jsx';
import AdminSchedule from './components/interfaces/adminInterface/Dashboard/AdminSchedule.jsx';
import AmenitiesAdmin from './components/interfaces/adminInterface/Amenities/AmenitiesAdmin.jsx';
import ReviewsManagement from './components/interfaces/adminInterface/ListeReviews/ReviewsManagement.jsx';
import AdminReservations from './components/interfaces/adminInterface/ListeReservations/AdminReservations.jsx';
import PartnerClients from './components/interfaces/partnerInterface/ListeClients/PartnerClients.jsx';
import PartnerReviews from './components/interfaces/partnerInterface/ListeReviews/PartnerReviews.jsx';
import { LanguageProvider } from './components/common/Language/LanguageContext.jsx';
import { ThemeProvider } from './components/common/DarkMode/ThemeContext.jsx';
import { MyToastRegion } from './components/common/toast/index.jsx';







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
      {
        path: 'messages',
        element: <ClientMessages />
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
        path: 'clients',
        element: <PartnerClients />
      },
      {
        path: 'reviews',
        element: <PartnerReviews />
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
        path: 'reservations',
        element: <AdminReservations />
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
        <MyToastRegion />
      </LanguageProvider>
    </ThemeProvider>
  </AuthProvider>
);
