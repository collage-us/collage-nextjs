import React from "react";
import "../(css)/landing.css"
import LandingOne from "./landing-one";
import LandingTwo from "./landing-two";
import LandingThree from "./landing-three";
import LandingFour from "./landing-four";
import LandingFive from "./landing-five";
import LandingSix from "./landing-six";
import Footer from "./footer.jsx";

const Landing = () => {
  return (
    <div className="landing-background">
      <LandingOne />
      <LandingTwo />
      <LandingThree />
      <LandingFive />
      <LandingFour />
      <LandingSix />
      <Footer />
    </div>
  );
};

export default Landing;