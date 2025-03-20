'use client'

import { useAuth } from "@/components/auth-provider";
import React, {useState, useEffect} from "react";
import MUIRating from "@mui/material/Rating";
import RatingPopover from "../platform/view-course/[course-id]/RatingPopover";
import axios from "axios";
import "../(css)/signup.css";

export default function CourseButton({icon_url, course_id, course_code, course_name}) {
  const [rate, setRate] = useState(0);
  const [saved, setSaved] = useState(false);
  const [rated, setRated] = useState(false);

  const { user } = useAuth();

  const handleRate = async(rating) => {
    try {
      const refreshedToken = await user.getIdToken(true);
      if(!rated) {
        await axios.post(
          '/api/rate', 
          {
            course_id: course_id,
            difficulty: rating,
            workload: rating,
            enjoyability: rating,
            comprehension: rating,
            resume_booster: rating
          },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${refreshedToken}`,
            },
          }
        );
        setRated(true);
      }

      if (!saved) {
        await axios.post(
          "/api/save-course",
          { course_id: course_id, collection: "Past", course_name: course_code },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${user.accessToken}`,
            },
          }
        );
        setSaved(true);
      }

    } catch (error) {
      console.error("Error rating course:", error);
    }
  };

  return (
    <div className="signup-course-button">
      <img src={icon_url || "/icons/catalog-icon.svg"} alt="" className="signup-course-button-icon"/>
      <div className="signup-course-button-info">
        <p className="signup-course-button-code"><b>{course_code}</b></p>
        <p className="signup-course-button-name">{course_name}</p>
      </div>
      <div className="signup-course-button-rating">
        <MUIRating 
          value={rate} 
          onChange={(e, val) => {handleRate(val); setRate(val);}}
          precision={0.5}
        />
      </div>
    </div>
  );
}