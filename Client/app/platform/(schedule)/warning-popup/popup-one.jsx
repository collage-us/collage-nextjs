'use client'

import React from "react";
import { IconCircleArrowRight, IconX } from "@tabler/icons-react";
import './warning-popup.css';

const PopupOne = ({handleNext, closeWarning}) => {
  return(
    <div className="warning-box-1">
      <button onClick={closeWarning} className="close-warning-button"><IconX /></button>
      
      <div className="warning-box-header">
        <h2>Schedule Builder</h2>
        <p>First time building a schedule with Collage? We'll walk you through how to create a personalized schedule in 3 simple steps</p>
      </div>

      <h3>Step 1 of 3: Import your schedule from Atlas</h3>
      <div className="instructions" style={{ marginLeft: '10px' }}>
        <p>a) Click the <b>Export Options</b> button under "Add Courses</p>
        <img src="/images/schedule-step-a.png" alt="Step A" style={{ width: '100%', height: 'auto', marginBottom: '30px'}}/>
        <p>b) Select the <b>Export This Schedule (Download .ics file)</b> option</p>
        <img src="/images/schedule-step-b.png" alt="Step B" style={{ width: '100%', height: 'auto', marginBottom: '30px'}}/>
        <p>c) Locate the .ics file in your downloads folder on your computer upload it</p>
      </div>

      <button onClick={handleNext} className="get-started-warning-button" style={{ alignSelf: 'flex-end', marginTop: '30px', background: 'transparent', border: '1px solid black', color: 'black' }}>
        <p className="get-started-text" style={{ color: 'black' }}>Step 2</p>
        <IconCircleArrowRight color='black'/>
      </button>

    </div>
  );
};

export default PopupOne