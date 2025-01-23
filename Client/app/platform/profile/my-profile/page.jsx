"use client";

import React from "react";
import { Grid } from "@mantine/core";
import PersonalInfo from "../(personal-box)/personal-info";
import FileUpload from "./(upload)/file-upload";
import ActivityGlimpse from "../../(activity-glimpse)/activity-glimpse";
import SavedCourses from "../../(saved-courses)/saved-courses";
import ScheduleWrapper from "../../(schedule)/schedule-wrapper";

export default function ProfilePage() {
  const handleExploreMore = () => {
    console.log("replace this with navigation to network");
  };

  return (
    <div style={{ padding: "0 8%" }}>
      <Grid columns={12} gutter='md'>
        {/* Profile Title */}
        <Grid.Col span={12}>
          <div>
            <h1>My Profile</h1>
          </div>
        </Grid.Col>

        {/* Personal Information */}
        <Grid.Col span={{ base: 12, md: 8 }}>
          <PersonalInfo loggedIn={true}/>
        </Grid.Col>

        {/* Activity Glimpse (REPLACE WITH REGISTRATION INFO BOX) */}
        <Grid.Col span={{ base: 12, md: 4 }}>
          <ActivityGlimpse />
        </Grid.Col>

        {/* File Upload */}
        {/* <Grid.Col span={12}>
          <h1>Schedule Builder</h1>
          <div className='builder'>
            <FileUpload/>
          </div>
        </Grid.Col> */}

        {/* Schedule */}
        <Grid.Col span={12}>
          <h1>Schedule Builder</h1>
          <div className='schedule'>
            <ScheduleWrapper loggedIn={true} />
          </div>
        </Grid.Col>

        <Grid.Col span={12}>
          <h1>Saved Courses</h1>
          <SavedCourses loggedIn={true} />
        </Grid.Col>
      </Grid>
    </div>
  );
}
