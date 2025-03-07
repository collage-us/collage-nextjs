'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect, lazy } from "react";
import { Dialog, Text } from "@mantine/core";
import "./schedule.css";
import FileUpload from "../profile/(upload)/file-upload";
import Calendar from "./calendar";
import EmptyWarning from "./warning-popup/empty-warning";
import PopupOne from "./warning-popup/popup-one";
import PopupTwo from "./warning-popup/popup-two";
import PopupThree from "./warning-popup/popup-three";
import axios from "axios";

const ScheduleWrapper = ({ loggedIn, email }) => {
  const [editMode, setEditMode] = useState(false); // Set to true when edit button clicked, set to false when save button or cancel button clicked
  const [save, setSave] = useState(false); // Toggle back and forth to indicate a save
  const [cancel, setCancel] = useState(false); // Toggle back and forth to indicate a cancel
  const [warningPage, setWarningPage] = useState(0);
  const [classes, setClasses] = useState([]);
  const [clear, setClear] = useState(false);
  const { user } = useAuth();

  const clearSchedule = () => {
    if (user) {
      setClear(true);
      axios.
        delete('/api/delete-schedule', {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        })
        .then((response) => setClasses([]))
        .catch((err) => console.error(err));
    }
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
    if (user) {
      axios
        .get('/api/get-schedule-courses', {
          params: {
            email: email,
          },
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        })
        .then((response) => {
          setClasses(response.data);
        })
        .catch((err) => {
          console.error(err);
        });
    }
  }, []);

  return (
    <div>
      <Dialog
        opened={clear}
        withCloseButton
        onClose={() => setClear(false)}
        size='lg'
        radius='lg'
        position={{ top: 20, left: 20 }}
      >
        <Text size='lg' style={{ marginBottom: 10 }} weight={500}>
          Clearing schedule!
        </Text>
      </Dialog>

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
