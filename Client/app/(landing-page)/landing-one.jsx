import React from "react";
import Link from "next/link";
import "../(css)/landing.css";
import { DEMO_MODE } from "@/config/demo-mode";

const LandingOne = () => {
  return (
    <div className="section-one">
      <img
        src="/images/full-logo-black.png"
        alt=""
        className="section-one-logo"
      />
      <h1 className="section-one-header">Build your college experience</h1>
      <p className="section-one-description">
        Collage makes getting through education effortless. Save time, effort,
        and energy when choosing classes, securing internships, and building
        your college network.
      </p>
      <p className="section-one-tagline">
        Made by college students, for college students
      </p>
      <div className="section-one-cta-buttons">
        {DEMO_MODE ? (
          <a href="#demo" className="section-one-start-button">
            Watch the Demo
          </a>
        ) : (
          <>
            <Link href="/login" className="section-one-start-button">
              Get Started
            </Link>
            <Link href="/login" className="section-one-login-button">
              Login
            </Link>
          </>
        )}
      </div>
      <img
        src="/images/network-page-image.png"
        alt=""
        className="section-one-photo"
      />
      <div className="section-one-footer">
        <div className="footer-section">
          <img src="/icons/friend-icon.svg" alt="" />
          <p>Connect with friends and alumni</p>
        </div>
        <div className="footer-section">
          <img src="/icons/ai-icon.svg" alt="" />
          <p>AI academic and career advice</p>
        </div>
        <div className="footer-section">
          <img src="/icons/catalog-icon.svg" alt="" />
          <p>Personalized course catalog</p>
        </div>
        <div className="footer-section">
          <img src="/icons/star-icon.svg" alt="" />
          <p>Save and rate courses</p>
        </div>
      </div>
    </div>
  );
};

export default LandingOne;
