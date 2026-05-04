import React from "react";
import Header from "../../common/Header/Header.jsx";
import Footer from "../../common/Footer/footer.jsx";
import SponsorsBar from "../../common/SponsorsBar";
import AboutPage from "./AboutPage";

function About() {
  return (
    <>
      <Header />
      <AboutPage />
      <SponsorsBar />
      <Footer />
    </>
  );
}

export default About;