'use client'

import React from "react";
import { IconCircleArrowRight, IconX } from "@tabler/icons-react";
import './warning-popup.css';

const PopupTwo = ({handleNext, closeWarning}) => {
  return(
    <div className="warning-box-1">
      <button onClick={closeWarning} className="close-warning-button"><IconX /></button>
      
      <div className="warning-box-header">
        <h2>Schedule Builder</h2>
        <p>First time building a schedule with Collage? We'll walk you through how to create a personalized schedule in 3 simple steps</p>
      </div>

      <div>
        <h3 style={{ margin: '5px 0px' }}>Step 2 of 3: Upload your transcript</h3>
        <p style={{ margin: '0px' }}>This will help our AI assistant suggest a schedule based on your completed courses</p>
      </div>

      <button onClick={handleNext} className="get-started-warning-button" style={{ alignSelf: 'flex-end', marginTop: '30px', background: 'transparent', border: '1px solid black', color: 'black' }}>
        <p className="get-started-text" style={{ color: 'black' }}>Step 3</p>
        <IconCircleArrowRight color='black'/>
      </button>

    </div>
  );
};

export default PopupTwo