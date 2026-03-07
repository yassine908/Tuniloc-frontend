import { Link } from "react-router-dom";
function Footer(){
    return(
        <footer className="bg-dark text-white text-center py-4">
            <div className="container py-4">
               <div className="row"> 
                <div className="col-md-4">
                    <h3>Tuniloc</h3>
                    <p>Your trusted platform<br/> for finding the perfect rental property <br/> in Tunisia.</p>
                </div>
                <div className="col-md-4">
                    <h3>Quick Links</h3>
                    <ul>
                        <li><Link to="/" className="footer-link">Home</Link></li>
                        <li><Link to="/about" className="footer-link">About Us</Link></li>
                        <li><Link to="/partnership" className="footer-link">Partenariat</Link></li>
                    </ul>
                </div>
                <div className="col-md-4">
                    <h3>contact</h3>
                    <p>Email:yassine.charcheri@gmail.com </p>
                    <p>Phone: +216 92037668</p>

                </div>
                </div>
                
                
            </div>
            <hr />
            <p className="mb-0">&copy; 2025 TuniLoc. All rights reserved.</p>
        </footer>
    );
}
export default Footer;