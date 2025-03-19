'use client'

import { useAuth } from "@/components/auth-provider";
import React, {useState, useEffect} from "react";
import SaveNotification from "./save-course-notif";
import ScheduleNotification from "./schedule-notif";
import PremiumPurchaseNotification from "./premium-purchase-notif";
import CommentNotification from "./comment-notif";
import JoinNotification from "./join-notif";
import WeeklyActivity from "./activity-summary";
import LoadingIcon from "../../(loading-icon)/loading";
import axios from "axios";
import "./activity.css";

export default function ActivityPage() {
  const [actions, setActions] = useState([])
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    setLoading(true);
    axios
      .get('/api/get-activities', {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setLoading(false);
        setActions(response.data);
      })
      .catch((err) => {setLoading(false); console.error(err);});
  }, []);

  const getTimeAgo = (timestampString) => {
    const now = new Date();
    const actionTime = new Date(timestampString);
    const diffMs = now - actionTime;
    const diffMins = Math.floor(diffMs / 1000 / 60);

    if (diffMins < 1) {
      return "just now";
    } else if (diffMins < 60) {
      return `${diffMins} min ago`;
    }

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) {
      return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
    }

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
  }

  return (
    <div className="activity-page-wrapper">
      <div className="activity-page-fixed-header">
        <h1>My Feed</h1>
        <WeeklyActivity/>
      </div>

      {loading ? 
        <LoadingIcon />
        :
        <div className="activity-notifications-box">
          {actions.length > 0 ? (
            actions.map((action) => {
              if (action.action_type === 'course_save') {
                return (
                  <div key={action.action_id}>
                    <SaveNotification action={action} timeAgo={getTimeAgo(action.performed_at)}/>
                  </div>
                );
              } else if (action.action_type === 'schedule_upload') {
                return (
                  <div key={action.action_id}>
                    <ScheduleNotification action={action} timeAgo={getTimeAgo(action.performed_at)} />
                  </div>
                );
              } else if (action.action_type === 'premium_purchase') {
                return (
                  <div key={action.action_id}>
                    <PremiumPurchaseNotification action={action} timeAgo={getTimeAgo(action.performed_at)} />
                  </div>
                );
              } else if (action.action_type === 'comment') {
                return (
                  <div key={action.action_id}>
                    <CommentNotification action={action} timeAgo={getTimeAgo(action.performed_at)} />
                  </div>
                );
              } else if (action.action_type === 'join') {
                return (
                  <div key={action.action_id}>
                    <JoinNotification action={action} timeAgo={getTimeAgo(action.performed_at)} />
                  </div>
                );
              }
              return null;
              
            })
          ) : (
            <p>No activity found.</p>
          )}
        </div>
      }
    </div>
  );
};

/*
[
  {
    "action_id": 42,
    "action_type": "course_save",
    "action_key": 1001,
    "performed_at": "2023-02-21T12:34:56Z",
    "user_id": 123,
    "full_name": "Jane Doe",
    "email": "jane@example.com",
    "major": "Computer Science",
    "start_year": 2021,
    "graduation_year": 2025,
    "profile_img_url": "https://example.com/images/jane.jpg"
  },
  {
    "action_id": 43,
    "action_type": "comment",
    "action_key": 1002,
    "performed_at": "2023-02-22T10:00:00Z",
    "user_id": 456,
    "full_name": "John Smith",
    "email": "john@example.com",
    "major": "Math",
    "start_year": 2019,
    "graduation_year": 2023,
    "profile_img_url": "https://example.com/images/john.jpg"
  },
  ...
] 
*/