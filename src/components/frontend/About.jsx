import React from "react";
import Header from "../common/Header";
import Footer from "../common/footer";
import SponsorsBar from "../common/SponsorsBar";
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