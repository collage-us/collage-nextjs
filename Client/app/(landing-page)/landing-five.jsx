import React from "react";
import "../(css)/landing.css";

const LandingFive = () => {
  return (
    <div className="section-five">
      <div className="section-five-mission-section">
        <h2 className="section-five-header">Our mission to you</h2>
        <p className="section-five-description">
          With rising tuition and a competitive job market, making the most of
          college is more important than ever. Collage is designed to help
          students navigate the overwhelming and often painful process of
          choosing classes, securing internships, and joining clubs, providing
          AI-powered academic and career guidance while connecting students with
          experienced classmates and successful alumni.
        </p>
        <p className="section-five-tagline">
          Our mission is to make navigating your academic and career journey
          simple, stress-free, and social!
        </p>
      </div>
      <div className="ellipsis-two"></div>
      <video
        id="demo"
        className="section-five-video"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
      >
        <source src="/videos/collage-demo.mp4" type="video/mp4" />
      </video>
    </div>
  );
};

export default LandingFive;
