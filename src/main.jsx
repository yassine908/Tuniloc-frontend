import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Home from './components/frontend/home.jsx';
import About from './components/frontend/About.jsx';
import NotfoundPage from './components/frontend/notfoundpage.jsx';
import Partnership from './components/frontend/Partnership.jsx';
import ContactPage from './components/frontend/contactPage.jsx';
import LoginPage from './components/frontend/loginPage.jsx';
import Signin from './components/authentication/SignIn.jsx';
import Signup from './components/authentication/Signup.jsx';
import Dashboard from './components/adminInterface/Dashboard.jsx';
import Main from './components/clientInterface/mainInterface.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';
import './assets/style.scss';


const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/about', element: <About /> },
  { path: '*', element: <NotfoundPage /> },
  {path: '/partnership', element: <Partnership /> },
  {path: '/contactPage', element: <ContactPage /> },
  {path: '/auth',
    element: <LoginPage />, // LoginPage sera le conteneur principal
    children: [
      // Route pour l'INSCRIPTION (Create Account)
      {
        path: 'signup', // URL finale: /auth/signup
        element: <Signup />, // Votre composant Login contient le formulaire d'inscription
      },
      // Route pour la CONNEXION (Sign In)
      {
        path: 'signin', // URL finale: /auth/signin
        element: <Signin />, // Votre composant SignIn contient le formulaire de connexion
      },
    ],
  },
  {path:'dashboard',element:<Dashboard/>},
  {path:'main',element:<Main/>},
  

  
]);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
