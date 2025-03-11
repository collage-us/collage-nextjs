'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import Profile from "./(profile)/profile";
import Link from "next/link";
import Notifications from "./(notifications)/notifications";
import axios from "axios";
import { IconBellFilled, IconUserCircle, IconBrandStripeFilled } from "@tabler/icons-react";
import "./settings.css";

export default function Page() {
  const { user } = useAuth();
  const [notifActive, setNotifActive] = useState(true);
  const [premiumUser, setPremiumUser] = useState(false);

  useEffect(() => {
    axios
      .get('/api/check-premium-user', {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setPremiumUser(response.data.premium === 'active' || response.data.premium === 'canceled');
        // console.log(response.data.premium)
      })
      .catch((err) => console.error(err));
  }, []);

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

          {premiumUser && 
            <Link 
              href="https://billing.stripe.com/p/login/eVag2T4Cs4dC03SbII"
              target="_blank"
              rel="noopener noreferrer"
              className="side-button inactive"
            >
              <IconBrandStripeFilled /> Update Subscription
            </Link>
          }
        </div>

        {/* Right column: Notifications/Profile */}
        <div className="settings-content">
          {notifActive ? <Notifications /> : <Profile />}
        </div>
      </div>
    </div>
  );
}
