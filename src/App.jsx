import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import About from "./components/frontend/About";
import 'bootstrap/dist/css/bootstrap.min.css';
import "./assets/style.scss";
import Notfoundpage from "./components/frontend/notfoundpage";


function App() {
  return (
    <>
     <Outlet/>
    
    </>
   

  );
}

export default App;
