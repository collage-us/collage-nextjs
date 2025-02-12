import React from "react";
import Link from "next/link";
import "./landing.css";

const LandingThree = () => {
  return (
    <div className="section-three">

      <div className="section-three-feature">

        <p className="section-three-text">
          <span className="section-three-rainbow-text">Share </span> 
          your schedule with friends to stay 
          <span className="section-three-rainbow-text"> connected </span> and plan 
          <span className="section-three-rainbow-text"> together</span> 
        </p>
        <div className="ellipsis">
        </div>
        <img src="/images/landing-connections-image.png" alt="" className="section-three-image"/>
      </div>


      <div className="section-three-feature">

        <p className="section-three-text">
          Access 
          <span className="section-three-rainbow-text"> on-demand </span> 
          AI advising for academic and career success
        </p>

        <img src="/images/landing-advisor-image.png" alt="" className="section-three-image"/>
      </div>


      <div className="section-three-feature">

        <p className="section-three-text">
          Unlock your 
          <span className="section-three-rainbow-text"> personalized </span> 
          course catalog based on your academic and career goals
        </p>

        <img src="/images/landing-catalog-image.png" alt="" className="section-three-image"/>
      </div>

    </div>
  );
};

export default LandingThree;