import React from "react";
import "../(css)/landing.css"

const LandingFive = () => {
  return (
    <div className="section-five">
      <div className="section-five-mission-section">
        <h2 className="section-five-header">Our mission to you</h2>
        <p className="section-five-description">We help college students access the academic and career guidance they deserve. Our social networking system empowers students to connect with friends, explore course reviews, and see how peers land top jobs and graduate program admission. With rising tuition and a competitive job market, making the most of college is more important than ever.</p>
        <p className="section-five-tagline">Collage makes scheduling accessible, social, and goal-driven, empowering every student to succeed.</p>
      </div>
      <div className="ellipsis-two">
      </div>
      <video
          className='section-five-video'
          autoPlay
          loop
          muted
          playsInline
          preload='auto'>
            <source src='videos/collage-demo.mp4' type="video/mp4" />
        </video>
    </div>
  );
};

export default LandingFive