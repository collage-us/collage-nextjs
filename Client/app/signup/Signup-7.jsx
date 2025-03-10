import React, { lazy, useEffect } from "react";
import "../(css)/signup.css";
import { Group } from "@mantine/core";

const InterestsButton = lazy(() => import("./InterestsButton"));

const Signup3 = ({ interests, setInterests, setValid }) => {
  
  // const buttonValues = ['Computer Science', 'Business', 'Psychology', 'Biology', 'Engineering', 'Pre-Med', 'Economics', 'Political Science', 'Literature', 'Environmental Science', 'Mathematics', 'Sociology', 'Chemistry', 'Education', 'Physics', 'International Relations', 'History', 'Art and Design', 'Communications', 'Philosophy'];
  const buttonValues = ['Accounting', 'Consulting', 'Finance', 'Banking', 'Marketing', 'Sales', 'Venture Capital', 'Product Management', 'Project Management', 'Human Resources', 'Software Engineering', 'Chemical Engineering', 'Mechanical Engineering', 'Industrial Engineering', 'Robotics', 'Engineering', 'Data Science', 'UI/UX', 'Graphic Design', 'Fine Arts', 'Photography', 'Sports Management', 'Filmmaking', 'Cybersecurity', 'IT', 'Nursing', 'Pre-Med (MD)', 'Pre-Pharmacy', 'Lab Technician', 'Pre-Veterinarian', 'Kinesiology', 'Natural Sciences', 'Chemistry', 'Biology', 'Physics', 'Psychology', 'Pre-Law', 'Criminal Justice', 'Politics', 'Academia (PhD)', 'Education', 'Social Work', 'Humanities', 'Linguistics', 'History', 'Journalism', 'Philosophy', 'International Relations', 'Art and Design', 'Sociology']
  
  useEffect(() => {
    setValid(true);
  }, []);

  return (
    <div className='buttons-page'>
      <Group grow preventGrowOverflow={false} gap='xs'>
        {buttonValues.map((title) => {
          return (
          <InterestsButton
            key={title}
            setValid={setValid}
            interests={interests}
            setInterests={setInterests}
            title={title}
          />
          )
        })}
      </Group>
    </div>
  );
};

export default Signup3;
