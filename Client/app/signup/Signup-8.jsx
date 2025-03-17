'use client'
import { useAuth } from "@/components/auth-provider";
import React, {useState, useEffect} from "react";
import { MultiSelect } from "@mantine/core";
import { IconSearch, IconX } from "@tabler/icons-react";
import axios from "axios";
import CourseButton from "./CourseButton";
import "../(css)/signup.css";

export default function Signup8() {
  const [courseList, setCourseList] = useState([]);
  const [courseNames, setCourseNames] = useState([]);
  const [chosenClasses, setChosenClasses] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    axios.get('/api/signup-courses', {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.accessToken}`,
      },
    })
    .then((response) => {
      setCourseList(response.data); 
      const names = response.data.map((course) => course.course_name); 
      const uniqueNames = [...new Set(names)];
      setCourseNames(uniqueNames);
    })
    .catch((err) => console.error(err));
  }, []);

  return(
    <div style={{width: "100%", display: "flex", flexDirection: "column", alignItems: "center"}}>
      <div className="signup-selected-courses" style={{display: "flex", flexDirection: "column", gap: "8px"}}>
        {chosenClasses.map((name) => {
          const courseData = courseList.find(
            (course) => course.course_name === name
          );
          return courseData ? (
            <CourseButton
              key={courseData.course_id}
              icon_url={courseData.icon_url}
              course_id={courseData.course_id}
              course_code={courseData.course_code}
              course_name={courseData.course_name}
            />
          ) : null;
        })}
      </div>
      <MultiSelect 
        placeholder="Select up to 3 courses to rate"
        data={courseNames}
        onChange={(values) => setChosenClasses(values)}
        searchable
        clearable
        nothingFoundMessage="No classes found..."
        checkIconPosition="right"
        maxValues={3}
        size="md"
        limit={50}
        rightSection={<IconSearch size={20}/>}
        radius="xl"
        style={{
          width: "40vw",
          marginTop: "20px",
          // maxWidth: "40vw",
        }}
      />
    </div>
  );
};