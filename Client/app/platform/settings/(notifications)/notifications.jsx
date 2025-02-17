'use client'

import React, {useState, useEffect} from "react";
import { Switch, Button } from '@mantine/core';
import "./notifications.css";


const preferencesList = [
  { key: "email_notifs", title: "Send Collage notifications to my email" },
  { key: "friend_requests", title: "Friend requests" },
  { key: "feedback_notifs", title: "Feedback notifications" },
  { key: "scheduling_reminders", title: "Scheduling reminder notifications" },
  { key: "news_notifs", title: "News notifications" },
  { key: "app_updates", title: "App update notifications" },
  { key: "support_notifs", title: "Support notifications" },
];

const testPreferences = {
  "email_notifs": true,
  "friend_requests": true,
  "feedback_notifs": false, 
  "scheduling_reminders": true,
  "news_notifs": false,
  "app_updates": false,
  "support_notifs": false
};

export default function Notifications() {
  const [preferences, setPreferences] = useState(testPreferences);

  useEffect(() => {
    console.log("Fetch list of preferences")
  }, [])

  const handleToggle = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = () => {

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

      <Button className="save-button" color="#A0C1FF">
        Save Preferences
      </Button>
    </div>
  );
};