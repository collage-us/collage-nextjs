import React from "react";
import Link from "next/link";
import "./landing.css";
import Footer from "./footer.jsx";
import LandingOne from "./landing-one";
import LandingTwo from "./landing-two";

const Landing = () => {
  return (
    <div className="landing-background">
      <LandingOne />
      <LandingTwo />
    </div>
  );
};

export default Landing;