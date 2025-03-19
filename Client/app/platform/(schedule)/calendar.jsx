'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useEffect } from 'react';
import { IconX } from "@tabler/icons-react";
import './schedule.css';
import axios from "axios";

const Calendar = ({ events, setEvents, editMode, save, cancel }) => {
  const { user } = useAuth();

  const weekdayMap = {
    MO: 1,
    TU: 2,
    WE: 3,
    TH: 4,
    FR: 5,
  };

  const backgroundColors = ["#FFCACA", "#C0FFC6", "#FFE6C1", "#A0C1FF"];
  const subColors = ["#6D3636", "#3F5C42", "#675D4D", "#42527C"];
  
  const timeToRow = (time) => {
    const [hour, minute, _] = time.split(":").map(Number);
    return (hour - 8) * 2 + (minute / 30) + 1; // assigns each time a "row", starting from 1 at 8 AM
  }
  
  const hours = Array.from({ length: 14 }, (_, i) => {
    const hour24 = 8 + i; // Convert to 24-hour time starting from 8
    const period = hour24 >= 12 ? "PM" : "AM"; // Determine AM/PM
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12; // Convert to 12-hour time
    return `${hour12} ${period}`;
  });

  const convertTo12Hour = (time24) => {
    const [hour, minute] = time24.split(":").map(Number);
    const period = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minute.toString().padStart(2, "0")} ${period}`;
  }

  const timeDiff = (timeStart, timeEnd) => {
    const [hourStart, minuteStart] = timeStart.split(":").map(Number);
    const [hourEnd, minuteEnd] = timeEnd.split(":").map(Number);

    const totalMinutesStart = hourStart * 60 + minuteStart;
    const totalMinutesEnd = hourEnd * 60 + minuteEnd;

    return totalMinutesEnd - totalMinutesStart;
  }

  const deleteClass = (course_code, course_type) => {
    // console.log(course_code, course_type);
    setEvents((prevEvents) =>
      prevEvents.map((classInfo) =>
        (classInfo.course_code === course_code
          && classInfo.course_type === course_type
        )
          ? { ...classInfo, deleted: true }
          : classInfo
      )
    );
  };

  const onSave = () => {
    setEvents((prevEvents) => {
      const newEvents = [...prevEvents];
      // Optionally call API for classes marked deleted
      newEvents.forEach((classInfo) => {
        if (classInfo.deleted && user) {
          axios
            .delete("/api/delete-schedule-course", {
              data: {
                course_code: classInfo.course_code,
                course_type: classInfo.course_type,
              },
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${user.accessToken}`,
              },
            })
            .then((response) => {
              // console.log(response.data)
            })
            .catch((err) => console.error(err));
        }
      });
  
      return newEvents.filter((classInfo) => !classInfo.deleted);
    });
  };

  const onCancel = () => {
    setEvents((prevEvents) =>
      prevEvents.map((classInfo) => ({ ...classInfo, deleted: false }))
    );
  }

  useEffect(() => {
    onSave();
  }, [save,]);

  useEffect(() => {
    onCancel();
  }, [cancel,])

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        {["Mon", "Tue", "Wed", "Thur", "Fri"].map((day, index) => (
          <div key={index} className="calendar-day-header">
            {day}
          </div>
        ))}
      </div>
      <div className={`calendar-grid ${!events || Object.keys(events).length === 0 ? 'gray-out' : ''}`}>
        <div className="calendar-hours">
          {hours.map((hour, index) => (
            <div key={index} className="calendar-hour-label">
              {hour}
            </div>
          ))}
        </div>
        <div className="calendar-main-grid">
          {events && Object.values(events).map((classInfo, index) => {
            const { course_code, course_type, weekdays, start_time, end_time, location } = classInfo;
            console.log(weekdays);

            const eventColor = backgroundColors[index % backgroundColors.length];
            const lineColor = subColors[index % subColors.length];

            const missingTime = (start_time === "00:00:00" || end_time === "00:00:00");
            const gridRowValue = missingTime 
              ? "1 / 2" 
              : `${timeToRow(start_time)} / ${timeToRow(end_time)}`;
            const timeLabel = missingTime 
              ? "TBA" 
              : `${convertTo12Hour(start_time)} - ${convertTo12Hour(end_time)}`;

            const diff = missingTime ? 60 : timeDiff(start_time, end_time);

            return weekdays && weekdays.map((day) => (
              <div
                key={`${course_code}-${day}`}
                className={`calendar-class-box ${classInfo.deleted ? 'grayed-out' : ''}`}
                style={{
                  gridColumn: weekdayMap[day],
                  gridRow: gridRowValue,
                  backgroundColor: classInfo.deleted ? '#d3d3d3' : eventColor,
                  borderColor: classInfo.deleted ? '#a9a9a9' : lineColor,
                  color: classInfo.deleted ? '#808080' : lineColor,
                  opacity: classInfo.deleted ? 0.5 : 1,
                }}
              >
                <div className="calendar-class-info">
                  <div 
                    className="calendar-course-code" 
                    style={{
                      fontSize: diff <= 60 ? "clamp(0.2em, 0.8vw, 1em)" : "clamp(0.4em, 1.1vw, 1.3em)"
                    }}
                  >
                    {course_code}
                    {editMode && <button onClick={() => deleteClass(course_code, course_type)} style={{backgroundColor: 'transparent', border: 'none', padding: 'none', cursor: 'pointer', width: '24px', height: '24px'}}>
                      <IconX color='red'/>
                    </button>}
                  </div>
                  <div 
                    className="calendar-location"
                    style={{
                      fontSize: diff <= 60 ? "clamp(0.1em, 0.6vw, 0.8em)" : "clamp(0.2em, 0.8vw, 1em)"
                    }}
                  >
                    {course_type}
                  </div>
                  <div 
                    className="calendar-time"
                    style={{
                      fontSize: diff <= 60 ? "clamp(0.1em, 0.5vw, 0.7em)" : "clamp(0.1em, 0.7vw, 0.9em)"
                    }}
                  >
                    {timeLabel}
                  </div>
                </div>

              </div>
            ));
          })}
        </div>
      </div>
    </div>
  );
};

export default Calendar;
