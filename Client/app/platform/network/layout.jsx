import React from "react";
import Navbar from "./navbar";
import ActivityGlimpse from "../(activity-glimpse)/activity-glimpse";
import "./network-layout.css";

export default function NetworkLayout({ children }) {
  return (
    <div>
      <div className='network-wrapper'>
        <Navbar>{children}</Navbar>
        <div className='network-activity-glimpse'>
          <ActivityGlimpse />
        </div>
      </div>
    </div>
  );
}
