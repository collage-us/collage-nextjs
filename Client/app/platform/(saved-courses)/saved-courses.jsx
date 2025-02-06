'use client'
import { useAuth } from "@/components/auth-provider";
import { Image, Button, Rating, ActionIcon } from "@mantine/core";
import { IconBookmarkFilled } from "@tabler/icons-react";
import React, { useState, useEffect } from "react";
import "./saved-courses.css";
import axios from "axios";
// import "../CSS/CourseTag.css";

const stars = (numStars) => {
  const starComponent = Array(5)
    .fill(0)
    .map((_, index) => (
      <span key={index} className='star'>
        {index < numStars ? (
          <img className='star' src="/icons/star-filled.svg" alt='S' />
        ) : (
          <img src="/icons/star-empty.svg" alt='E' />
        )}
      </span>
    ));
  return starComponent;
};

const SavedCourses = ({ loggedIn, userId }) => {
  const [courses, setCourses] = useState([]);
  const [collection, setCollection] = useState("Current");
  const { user } = useAuth();

  useEffect(() => {
    //Use userId
    if (user) {
      axios
      .post("/api/get-saved-courses", {
        data: { 
          user_id: userId,
          collection: collection
        },
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
        // withCredentials: true,
      })
      .then((response) => {
        setCourses(response.data.courses);
        console.log(courses);
      })
      .catch((err) => {
        console.error(err);
      });
    }
  }, [collection]);

  const removeSave = (course_id) => {
    if (user) {
      axios
      .delete("/api/delete-saved-course", {
        data: { 
          course_id: course_id,
          collection: collection
        },
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
        withCredentials: true,
      })
      .then((response) => {
        setCourses((prevCourses) =>
          prevCourses.filter((course) => course.course_id !== course_id)
        );
      })
      .catch((err) => {
        console.error(err);
      });
    }
  };

  return (
    <div>
      <ul style={{ padding: '0' }}>
        <li
          onClick={() => setCollection("Current")}
          className={`collections-link ${collection === "Current" ? "active current" : ""}`}
        >
          Current
        </li>
        <li
          onClick={() => setCollection("Past")}
          className={`collections-link ${collection === "Past" ? "active past" : ""}`}
        >
          Past
        </li>
        <li
          onClick={() => setCollection("Planned")}
          className={`collections-link ${collection === "Planned" ? "active planned" : ""} `}
        >
          Planned
        </li>
      </ul>
      <ul className='courses'>
        {courses.length > 0
          ? courses.map((course) => (
              <li key={course.course_id}>
                <div className='course'>
                  <Image src={course.icon_url} className='logo'></Image>
                  <div className='saved-text'>
                    <p className='saved-course-title'>{course.course_code}</p>
                    <p className='description'>{course.course_description}</p>
                  </div>
                  <div className='saved-rating'>{stars(course.rating)}</div>
                  {loggedIn && (
                    <div className='bookmark'>
                      {/* <Button onClick={() => removeSave(course.course_id)}>
                        Unsave
                      </Button> */}
                      {<Button variant="default" radius="xl" onClick={()=>removeSave(course.course_id)} style={{ padding: '0', border: 'none' }}> 
                        <IconBookmarkFilled color="black" size={34} stroke={1}/> 
                       </Button>}
                    </div>
                  )}
                </div>
              </li>
            ))
          : "No saved courses"}
      </ul>
    </div>
  );
};

export default SavedCourses;
