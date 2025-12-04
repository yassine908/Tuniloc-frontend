import React, { use } from "react";
import TextType from "./text-type";
import Header from "../common/Header";
import Footer from "../common/footer";
import Features_Section from "./feature_section";
import AboutComponent from "../common/AboutComponent";
import Testimonials from "./testimonials";
import { apiUrl, token } from "../common/http";
import LatestServices from "../clientInterface/latestService";




const Home=()=> {
return (
    <>
        <Header/>
        <main>

            {/*hero section*/}
            <div className="section-1">
                <div className="hero d-flex align-items-center justify-content-center min-vh-75">
                    <div className="container">
                        <div className="text-center ">
                            <TextType 
                              text="welcome to Tuniloc"
                              as="h3"
                              typingSpeed={80}
                              pauseDuration={10000}
                            />
                            <br />
                            <h1>"Find your place <br/> Anytime, anywhere"</h1>
                            <div className="justify-content-center mt-5 d-flex" >
                                <a className="btn btn-primary">Contact Now</a>
                                <a className="btn btn-secondary ms-5">Discover</a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Latest Listings Section */}
            <LatestServices/>
                        

                 

            {/*features section*/}
            <Features_Section/>

            {/*about us section*/}
            <AboutComponent/>
            

            {/* Testimonials Section */}
            <Testimonials/>
            

        </main>
        <Footer/>
        
    </>
);
}

export default Home;