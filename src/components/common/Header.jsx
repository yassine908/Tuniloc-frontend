import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import { Link } from "react-router-dom";

function Header() {
    return(
        <header>
            <div className="container">
                <Navbar expand="lg">
                    <Navbar.Brand href="/" className="logo">TuniLoc</Navbar.Brand>
                    <Navbar.Toggle aria-controls="basic-navbar-nav" />
                    <Navbar.Collapse id="basic-navbar-nav">
                        <Nav className="ms-auto">
                            {/* Liens de navigation existants */}
                            <Link to="/" className="navlink">Home</Link>
                            <Link to="/about" className="navlink">About Us</Link>
                            <Link to="/Partnership" className="navlink">Partnerships</Link>
                            <Link to="/contactPage" className="navlink">Contact Us</Link>
                            
                            
                            <Link to="/auth" className="btn-nav-signin">
                                Sign In
                            </Link>
                        </Nav>
                    </Navbar.Collapse>
                </Navbar>
            </div>
        </header> 
    );
}
export default Header;