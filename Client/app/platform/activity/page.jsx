import React from "react";
import SaveNotification from "./save";

const student = {
  full_name: "Alex Wang",
  email: "alxswang@umich.edu",
  major: "Computer Science",
  graduation_year: "2026",
};

export default function ActivityPage() {
  return (
    <div>
      <SaveNotification student_info={student} />
    </div>
  );
};