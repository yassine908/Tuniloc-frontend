import React from "react";
import Header from "../common/Header";
import Footer from "../common/footer";
import AboutComponent from "../common/AboutComponent";
import Team from "./TeamComponent";



function About() {
  return (
    <>
      <Header />
      <AboutComponent/>
      <Team />
    

      <Footer />
    </>
  );
}

export default About;