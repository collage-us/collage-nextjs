import React, { lazy, useEffect } from "react";
import "../(css)/signup.css";
import { Group } from "@mantine/core";

const InterestsButton = lazy(() => import("./InterestsButton"));

const Signup3 = ({ interests, setInterests, setValid }) => {
  
  const buttonValues = ['Computer Science', 'Business', 'Psychology', 'Biology', 'Engineering', 'Pre-Med', 'Economics', 'Political Science', 'Literature', 'Environmental Science', 'Mathematics', 'Sociology', 'Chemistry', 'Education', 'Physics', 'International Relations', 'History', 'Art and Design', 'Communications', 'Philosophy'];
  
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
