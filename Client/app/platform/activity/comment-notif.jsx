'use client'

import { useAuth } from "@/components/auth-provider";
import React, {useState, useEffect} from "react";
import { IconMessage } from "@tabler/icons-react";
import StudentBox from "../student-box";
import axios from "axios";

export default function CommentNotification({action, timeAgo}) {
  const [currUser, setCurrUser] = useState({});
  const [courseName, setCourseName] = useState("");
  const [comment, setComment] = useState("");
  const { user } = useAuth();

  const fetchCourseName = async () => {
    try {
      const response = await axios.get(`/api/course/${action.action_key}`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      });
      setCourseName(response.data.course_code || "");
    } catch (error) {
      console.error("Error fetching course name:", error);
      setCourseName(""); 
    }
  };

  useEffect(() => {
    setCurrUser({
      "id": action.user_id,
      "profileImage": action.profile_img_url,
      "email": action.email,
      "name": action.full_name,
      "major": action.major,
      "gradYear": action.graduation_year % 100,
    });
    // fetchCourseName();
  }, [action]);

  return (
    <div className="save-box">
      <div className="save-top-row">
        <div className="save-text">
          <IconMessage />
          <p>{action.full_name} <b>commented on</b> {action.course_name}</p>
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