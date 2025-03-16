'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./activity.css";

export default function ActivitySummary() {
  const [activity, setActivity] = useState({})
  const { user } = useAuth();

  useEffect(() => {
    axios
      .get('/api/get-weekly-activity', {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setActivity(response.data);
      })
      .catch((err) => console.error(err));
  }, []);

  const getCurrentWeek = () => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 for Sunday, 1 for Monday, etc.
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);
    
    // To display as Sunday to Saturday, subtract one day from next Sunday's date
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    return { startOfWeek, endOfWeek };
  };

  const formatDate = (date) => {
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${month}/${day}`;
  };

  const { startOfWeek, endOfWeek } = getCurrentWeek();

  return (
    <div className="weekly-activity-box">
      {/* <h3>This week {formatDate(startOfWeek)} - {formatDate(endOfWeek)}</h3> */}
      <h3>Collage Activity Summary</h3>
      <div className="weekly-stats">
        <div className="weekly-stat">
          <img src="/icons/activity-saved-icon.svg" alt=""/>
          <p>{activity.saved_users} {activity.saved_users !== 1 ? 'people' : 'person'} <b>saved</b> courses to their profile</p>
        </div>
        <div className="weekly-stat">
        <img src="/icons/activity-schedule-icon.svg" alt=""/>
          <p>{activity.schedule_upload_users} student{activity.schedule_upload_users !== 1 && 's'} <b>uploaded</b> their schedules</p>
        </div>
        <div className="weekly-stat">
          <img src="/icons/activity-premium-purchase-icon.svg" alt=""/>
          <p>{activity.ai_mentor_queries} question{activity.ai_mentor_queries !== 1 && 's'} asked to our <b>AI Alumni Mentor</b></p>
        </div>
      </div>
    </div>
  );
};