'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import { Switch, Button } from '@mantine/core';
import "./notifications.css";
import axios from "axios";


const preferencesList = [
  { key: "email_notifs", title: "Send Collage notifications to my email" },
  { key: "friend_requests", title: "Friend requests" },
  { key: "feedback_notifs", title: "Feedback notifications" },
  { key: "scheduling_reminders", title: "Scheduling reminder notifications" },
  { key: "news_notifs", title: "News notifications" },
  { key: "app_updates", title: "App update notifications" },
  { key: "support_notifs", title: "Support notifications" },
];

export default function Notifications() {
  const [preferences, setPreferences] = useState({});
  const { user } = useAuth();

  useEffect(() => {
    axios
      .get('/api/get-notifications-preferences',
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        }
      })
      .then((response) => {
        // console.log(response.data);
        setPreferences(response.data);
      })
      .catch((error) => {
        console.error(error);
      });
  }, [])

  const handleToggle = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    try {
      const response = await axios.post(
        "/api/update-notifications-preferences",
        {
          preferences: preferences
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        }
      );
      // console.log("Preferences updated successfully:", response.data);
      //add a popup to confirm completion
    } catch (error) {
      console.error("Error updating preferences:", error);
    }
  }

  return (
    <div className="notifications-container">
      <h2>Edit Notifications</h2>

      <div className="preferences-list">
        {preferencesList.map(({ key, title }) => (
          <div key={key} className="preference-item">
            <span className="preference-label">{title}</span>
            <Switch 
              size="md"
              checked={preferences[key]}
              color="#A0C1FF"
              onChange={() => handleToggle(key)}
            />
          </div>
        ))}
      </div>

      <Button className="save-button" color="#A0C1FF" onClick={handleSave}>
        Save Preferences
      </Button>
    </div>
  );
};