import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Home from './components/frontend/home.jsx';
import About from './components/frontend/About.jsx';
import NotfoundPage from './components/frontend/notfoundpage.jsx';
import Partnership from './components/frontend/Partnership.jsx';
import ContactPage from './components/frontend/contactPage.jsx';


import 'bootstrap/dist/css/bootstrap.min.css';
import './assets/style.scss';


const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/about', element: <About /> },
  { path: '*', element: <NotfoundPage /> },
  {path: '/partnership', element: <Partnership /> },
  {path: '/contactPage', element: <ContactPage /> },
  
]);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
