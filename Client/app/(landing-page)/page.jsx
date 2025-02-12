import React from "react";
import Link from "next/link";
import "./landing.css";
import Footer from "./footer.jsx";
import LandingOne from "./landing-one";
import LandingTwo from "./landing-two";
import LandingThree from "./landing-three";
import LandingFour from "./landing-four";
import LandingFive from "./landing-five";
import LandingSix from "./landing-six";

const Landing = () => {
  return (
    <div className="landing-background">
      <LandingOne />
      <LandingTwo />
      <LandingThree />
      <LandingFour />
      <LandingFive />
      <LandingSix />
    </div>
  );
};

export default Landing;