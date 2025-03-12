import React, {useState} from "react";
import { IconCircleArrowRight, IconCircleArrowLeft } from "@tabler/icons-react";
import PageOne from "./onboarding-pages/page-one";
import PageTwo from "./onboarding-pages/page-two";
import PageThree from "./onboarding-pages/page-three";
import PageFour from "./onboarding-pages/page-four";
import PageFive from "./onboarding-pages/page-five";
import PageSix from "./onboarding-pages/page-six";
import "./onboarding.css";

export default function OnboardingWrapper({handleClose}) {
  const [currPage, setCurrPage] = useState(1);

  const handleNext = (e) => {
    e.preventDefault()
    if (currPage != 6) {
      setCurrPage(currPage + 1);
    } else {
      handleClose();
    }
  };

  const handleBack = (e) => {
    e.preventDefault()
    if (currPage != 1) {
      setCurrPage(currPage - 1);
    }
  };

  return (
    <div className="onboarding-wrapper">
      {/* <div className="onboarding-skip-button-container">
        <button onClick={handleClose} className="onboarding-skip-button">Skip</button>
      </div> */}
      <div className="onboarding-header">
        <h1>Hey, welcome to Collage</h1>
        <p>Before you get <i>too</i> excited exploring Collage, we'll walk you through our <b>key features</b> that are a must know making your college experience smooth.</p>
      </div>
      <div className="onboarding-footer">
        {currPage === 1 && (
          <PageOne />
        )}
        {currPage === 2 && (
          <PageTwo />
        )}
        {currPage === 3 && (
          <PageThree />
        )}
        {currPage === 4 && (
          <PageFour />
        )}
        {currPage === 5 && (
          <PageFive />
        )}
        {currPage === 6 && (
          <PageSix />
        )}

        <div className={`onboarding-footer-buttons ${currPage === 1 ? "single-button" : "double-button"}`}>
          {currPage != 1 && 
            <button onClick={handleBack} className="onboarding-button">
              <IconCircleArrowLeft />
              Back
            </button>
          }
          {currPage != 6 ? 
            <button onClick={handleNext} className="onboarding-button">
              Next
              <IconCircleArrowRight />
            </button>
            :
            <button onClick={handleClose} className="onboarding-button">
              Finish
              <IconCircleArrowRight />
            </button>
          }
        </div>
      </div>
    </div>
  );
};