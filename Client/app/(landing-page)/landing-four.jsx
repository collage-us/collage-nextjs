import React from "react";
import Link from "next/link";
import "../(css)/landing.css"

const LandingFour = () => {
  return (
    <div className="section-four">
      <div className="section-four-header">
        <h2 className="section-four-title">Try out our premium features</h2>
        <img src="/icons/collage-icon-red.svg" alt="" className="section-four-icon"/>
      </div>
      <Link href="/" className="section-four-button">Get premium</Link>
    </div>
  );
};

export default LandingFour