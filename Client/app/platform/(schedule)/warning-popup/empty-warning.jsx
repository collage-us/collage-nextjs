'use client'

import React from "react";
import { IconCircleArrowRight, IconAlertTriangle } from "@tabler/icons-react";
import './warning-popup.css';

const EmptyWarning = ( {handleNext} ) => {


  return (
    <div className="empty-warning-box">
      <IconAlertTriangle color='#FFD115' height='45px' width='45px' style={{marginTop: '20px'}}></IconAlertTriangle>
      <p className='warning-text'>You haven't built a schedule yet, follow the 3 simple steps in the <b>schedule builder tutorial</b> to get started</p>
      <button onClick={handleNext} className="get-started-warning-button">
        <p className="get-started-text">Get Started</p>
        <IconCircleArrowRight color='#42527C'/>
      </button>
    </div>
  );
}

export default EmptyWarning;