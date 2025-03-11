import React from "react";
import "../../search.css";
import "./class-preview.css";
import "../../course-tag.css";

const CourseInfo = ({ courseData }) => {
  return (
    <div className="newLine">
      {[
        ["Credits", courseData.credit_hours, "credits"],
        ["Subject", courseData.class_topic || "None", "subject"],
        ["Department", courseData.department, "department"],
        ["Status", courseData.open_status, "status"],
      ].map(([label, value, className]) => (
        <div key={label} className="class-info">
          <p className="class-title">{label}</p>
          <p className={`value ${className}`}>{value}</p>
        </div>
      ))}
    </div>
  );
};

export default CourseInfo;
