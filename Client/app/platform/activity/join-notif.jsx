'use client'

import React, {useState, useEffect} from "react";
import Link from "next/link";

export default function JoinNotification({action, timeAgo}) {
  const [currUser, setCurrUser] = useState({});

  useEffect(() => {
    setCurrUser({
      "id": action.user_id,
      "profileImage": action.profile_img_url,
      "email": action.email,
      "name": action.full_name,
      "major": action.major,
      "gradYear": action.graduation_year % 100,
    });
  }, [action]);

  return (
    <div className="save-box">
      <div className="save-top-row">
        <div className="save-text">
          <img src="/icons/handshake.svg" alt="" style={{margin: "2px 3px 2px 5px", width: "20px", height: "20px"}}/>
          <p>{action.join_count} new UMich students <b>joined Collage</b> in the past 5 days</p>
        </div>
        <p className="time-ago">{timeAgo}</p>
      </div>
      <Link href="/platform/network" className="view-network-link">
        <p className="view-network-text">Explore Collagers</p>
      </Link>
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