'use client'

import React, {useState, useEffect} from "react";
import Link from "next/link";
import StudentBox from "../student-box";

export default function PremiumPurchaseNotification({action, timeAgo}) {
  const [currUser, setCurrUser] = useState({});

  useEffect(() => {
    setCurrUser({
      "id": 0,
      "profileImage": "/icons/premium-logo-pfp.svg",
      "email": "studentUQ@umich.edu",
      "name": "Premium Collager",
      "major": action.major,
      "gradYear": action.graduation_year % 100,
    });
  }, [action]);

  return (
    <div className="save-box">
      <div className="save-top-row">
        <div className="save-text">
          <img src="/icons/collage-premium-logo.svg" alt="" style={{margin: "2px 3px 2px 5px", width: "20px", height: "20px"}}/>
          <p>A {action.major} major '{action.graduation_year % 100} joined <b>Collage Premium</b></p>
        </div>
        <p className="time-ago">{timeAgo}</p>
      </div>
      <StudentBox user={currUser} linkOff={true}/>
      {action.tenth_premium_purchase && 
        <div className="premium-push-box">
          <h2>Learn more about Collage Premium today!</h2>
          <Link href="/" className="premium-push-link">
            <p className="premium-push-link-text">View Premium Perks</p>
          </Link>
        </div>
      }
    </div>
  );
};

/*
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
}
*/