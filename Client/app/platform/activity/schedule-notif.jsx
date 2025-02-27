'use client'

import React, {useState, useEffect} from "react";
import { rem } from "@mantine/core";
import { IconFileUpload } from "@tabler/icons-react";
import StudentBox from "../student-box";

export default function ScheduleNotification({action, timeAgo}) {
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
          <IconFileUpload 
            style={{
              width: rem(24),
              height: rem(24),
              color: "var(--mantine-color-blue-6)",
            }} 
          />
          <p>{action.full_name} <b>uploaded their schedule</b></p>
        </div>
        <p className="time-ago">{timeAgo}</p>
      </div>
      <StudentBox user={currUser}/>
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