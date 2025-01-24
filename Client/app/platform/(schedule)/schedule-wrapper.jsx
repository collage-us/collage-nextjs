'use client'

import React, { useState, useEffect, lazy } from "react";
import "./schedule.css";
import FileUpload from "../profile/(upload)/file-upload";
import Calendar from "./calendar";
import EmptyWarning from "./warning-popup/empty-warning";
import PopupOne from "./warning-popup/popup-one";
import PopupTwo from "./warning-popup/popup-two";
import PopupThree from "./warning-popup/popup-three";

const fakeClasses = [
  {
    course_code: "BCOM350",
    weekdays: ["MO"],
    start_time: "10:00:00",
    end_time: "11:30:00",
    location: "R0420 BUS",
  },
  {
    course_code: "BL300",
    weekdays: ["TU", "TH"],
    start_time: "14:30:00",
    end_time: "16:00:00",
    location: "R1210 BUS",
  },
  {
    course_code: "MO300",
    weekdays: ["TU", "TH"],
    start_time: "13:00:00",
    end_time: "14:30:00",
    location: "R2230 BUS",
  },
  {
    course_code: "TO313",
    weekdays: ["MO", "WE"],
    start_time: "13:00:00",
    end_time: "14:30:00",
    location: "R2220 BUS",
  },
  {
    course_code: "TO300",
    weekdays: ["TU", "TH"],
    start_time: "11:30:00",
    end_time: "13:00:00",
    location: "R2240 BUS",
  },
  {
    course_code: "EECS485",
    weekdays: ["WE"],
    start_time: "16:30:00",
    end_time: "18:30:00",
    location: "1017 DOW",
  },
  {
    course_code: "BA319",
    weekdays: ["WE", "FR"],
    start_time: "14:30:00",
    end_time: "16:00:00",
    location: "B1570 BUS",
  },
];

const ScheduleWrapper = ({ loggedIn, userId }) => {
  const [editMode, setEditMode] = useState(false); // Set to true when edit button clicked, set to false when save button or cancel button clicked
  const [save, setSave] = useState(false); // Toggle back and forth to indicate a save
  const [cancel, setCancel] = useState(false); // Toggle back and forth to indicate a cancel
  const [warningPage, setWarningPage] = useState(0);
  const [classes, setClasses] = useState([]);

  const clearSchedule = () => {
    console.log("API call to clear schedule");
    setClasses([]);
    // axios.
    //   delete('/api/delete-schedule', {
    //     headers: {
    //       "Content-Type": "application/json",
    //     },
    //     withCredentials: true,
    //   })
    //   .then((response) => setClasses([]))
    //   .catch((err) => console.error(err));
  };

  const handleNext = () => {
    if (warningPage < 3) {
      setWarningPage(warningPage + 1);
    } else {
      setWarningPage(0);
    }
  };

  const closeWarning = () => {
    setWarningPage(4);
  };

  useEffect(() => {
    // Use UserId to get it if not logged in, else just use user's token id
    console.log("Fetch class data from db");
    setClasses(fakeClasses);
  }, []);

  return (
    <div>
      {loggedIn && 
        <div className='builder'>
          <FileUpload classes={classes} setClasses={setClasses} />
        </div>
      }
      <div className='schedule-wrapper'>
        {classes.length === 0 && loggedIn && (
          <div className='warning-container'>
            <div className={warningPage === 0 ? "active" : ""}>
              <EmptyWarning handleNext={handleNext} />
            </div>
            <div className={warningPage === 1 ? "active" : ""}>
              <PopupOne handleNext={handleNext} closeWarning={closeWarning} />
            </div>
            <div className={warningPage === 2 ? "active" : ""}>
              <PopupTwo handleNext={handleNext} closeWarning={closeWarning} />
            </div>
            <div className={warningPage === 3 ? "active" : ""}>
              <PopupThree handleNext={handleNext} closeWarning={closeWarning} />
            </div>
          </div>
        )}

        <Calendar
          events={classes}
          setEvents={setClasses}
          editMode={editMode}
          save={save}
          cancel={cancel}
        />

        {loggedIn && (
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
              marginTop: "15px",
            }}
          >
            {classes.length > 0 && (
              <button
                onClick={() => clearSchedule()}
                style={{ backgroundColor: "#FF7C7C", color: "white" }}
                className='schedule-edit-buttons'
              >
                Clear
              </button>
            )}

            {!editMode && classes.length > 0 && (
              <button
                onClick={() => setEditMode(true)}
                style={{ backgroundColor: "#404040", color: "white" }}
                className='schedule-edit-buttons'
              >
                Edit
              </button>
            )}
            {editMode && (
              <button
                onClick={() => {
                  setSave(!save);
                  setEditMode(false);
                }}
                style={{ backgroundColor: "#404040", color: "white" }}
                className='schedule-edit-buttons'
              >
                Save
              </button>
            )}
            {editMode && (
              <button
                onClick={() => {
                  setCancel(!cancel);
                  setEditMode(false);
                }}
                style={{ backgroundColor: "#404040", color: "white" }}
                className='schedule-edit-buttons'
              >
                Cancel
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ScheduleWrapper;
