import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { IconCalendarWeekFilled } from "@tabler/icons-react";
import ".../(css)/ProfBar.css";
import axios from "axios";
import emptyProfilePic from "../(static-assets)/emptyProfilePic.svg";

const Sidebar = () => {
  const [data, setData] = useState({
    prof_pic: "",
    full_name: "",
    major: "",
    minor: "",
    college: "",
    profile_viewers: 0,
    follower_count: 0,
    graduation_year: "",
    credits_completed: "",
    enrollment_date: "",
  });

  useEffect(() => {
    axios
      .get(`/api/student`, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      })
      .then((response) => setData(response.data))
      .catch((err) => console.error(err));
  }, []);

  function formatDate(dateString) {
    // Create a new Date object from the date string
    const date = new Date(dateString);

    // Extract the month and day in UTC
    const month = date.toLocaleString("en-US", {
      month: "long",
      timeZone: "UTC",
    });
    const day = date.getUTCDate();

    return `${month} ${day}`;
  }

  function parseMajors(majors) {
    if (!majors) return "";
    const majorList = majors.split(",").map((major) => major.trim());
    return majorList.join(" and ");
  }

  return (
    <div className='full-bar'>
      <div className='prof-header-container'>
        <img src={data.prof_pic || emptyProfilePic} alt='' className='prof-pic' />
      </div>

      <h2 style={{ textAlign: "center", margin: "25px 0px 0px 0px" }}>
        {data.full_name}
      </h2>
      <p style={{ textAlign: "center", margin: "0", padding: "0% 7% 7% 7%" }}>
        {data.major && <span>{parseMajors(data.major)} Major</span>}
        {data.minor && <span> and {data.minor} Minor</span>}
        {data.college && <span> at {data.college}</span>}
      </p>

      <div className='social-grid'>
        <div className='social-titles'>
          <p>Profile viewers</p>
          <p>Connections</p>
        </div>

        <div className='social-stats'>
          <p>{data.profile_viewers}</p>
          <p>{data.follower_count}</p>
        </div>
      </div>

      <div
        style={{ borderBottom: "1px solid #ECECEC" }}
        className='social-grid'
      >
        <div className='social-titles'>
          <p>Graduation year</p>
          <p>Credits completed</p>
          {/* <p>Credits to complete</p> */}
          <p>Registration term</p>
        </div>

        <div className='social-stats'>
          <p>{data.graduation_year}</p>
          <p>{data.credits_completed}</p>
          {/* <p>23</p> */}
          <p>WN '25</p>
        </div>
      </div>

      <div className='registration-info'>
        <IconCalendarWeekFilled
          color='#FF7575'
          size={48}
          style={{ marginLeft: "auto" }}
        />
        <div style={{ marginRight: "auto" }}>
          <p
            style={{
              textAlign: "left",
              fontSize: "1rem",
              margin: "10px 0 0 0",
            }}
          >
            Registration Date:
          </p>
          <p style={{ textAlign: "left" }} className='registration-time'>
            {isNaN(data.enrollment_date)
              ? formatDate(data.enrollment_date)
              : "Enter Enrollment Date"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
