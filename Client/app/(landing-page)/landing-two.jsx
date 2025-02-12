import React from "react";
import Link from "next/link";
import "./landing.css";

const LandingTwo = () => {
  return (
    <div className="section-two">
      <h2 className="section-two-header">Backed by experience of trusted institutions and universities</h2>
      <div className="section-two-all-logos">
        <div className="section-two-top-logos">
          <img src="/icons/umich-logo.svg" alt="" className="section-two-large-logo"/>
          <img src="/icons/msu-logo.svg" alt="" className="section-two-large-logo"/>
          <img src="/icons/ut-austin-logo.svg" alt="" className="section-two-large-logo"/>
          <img src="/icons/wcc-logo.svg" alt="" className="section-two-large-logo"/>
          <img src="/icons/umass-logo.svg" alt="" className="section-two-large-logo"/>
        </div>
        <div className="section-two-bottom-logos">
          <img src="/icons/sepi-logo.svg" alt="" className="section-two-small-logo"/>
          <img src="/icons/v1-logo.svg" alt="" className="section-two-small-logo"/>
          <img src="/icons/cfe-logo.svg" alt="" className="section-two-small-logo"/>
          <img src="/icons/cap-one-logo.svg" alt="" className="section-two-small-logo"/>
          <img src="/icons/visa-logo.svg" alt="" className="section-two-small-logo"/>
        </div>
      </div>
    </div>
  );
};

export default LandingTwo;