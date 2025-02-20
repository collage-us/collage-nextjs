'use client'

import React, { useState } from "react";
import Profile from "./(profile)/profile";
import Notifications from "./(notifications)/notifications";
import { IconBellFilled, IconUserCircle } from "@tabler/icons-react";
import "./settings.css";

export default function Page() {
  const [notifActive, setNotifActive] = useState(true);

  return (
    <div className="settings-wrapper">
      {/* Header - Placed outside the grid layout */}
      <h1 className="settings-header">My Settings</h1>

      {/* Grid Layout */}
      <div className="settings-container">
        {/* Left column: Buttons */}
        <div className="settings-nav">
          <button 
            onClick={() => setNotifActive(true)} 
            className={`side-button ${notifActive ? "active" : "inactive"}`}
          >
            <IconBellFilled /> Notifications
          </button>
          <button 
            onClick={() => setNotifActive(false)} 
            className={`side-button ${!notifActive ? "active" : "inactive"}`}
          >
            <IconUserCircle /> Profile
          </button>
        </div>

        {/* Right column: Notifications/Profile */}
        <div className="settings-content">
          {notifActive ? <Notifications /> : <Profile />}
        </div>
      </div>
    </div>
  );
}
