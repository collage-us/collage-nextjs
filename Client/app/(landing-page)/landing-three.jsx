import React from "react";
import "../(css)/landing.css"

const LandingThree = () => {
  return (
    <div className="section-three">

      <div className="section-three-feature">

        <p className="section-three-text">
          <span className="section-three-rainbow-text">Share </span> 
          course reviews and career insights and get
          <span className="section-three-rainbow-text"> guidance </span> from your school
          <span className="section-three-rainbow-text"> community</span> 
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
          Instantly
          <span className="section-three-rainbow-text"> discover </span> 
          the classes you need to take and will actually get into
        </p>

        <img src="/images/landing-catalog-image.png" alt="" className="section-three-image"/>
      </div>

    </div>
  );
};

export default LandingThree;