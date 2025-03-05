'use client'

import React from "react";
import { Grid } from "@mantine/core";
import PersonalInfo from "../(personal-box)/personal-info";
import ActivityGlimpse from "../../(activity-glimpse)/activity-glimpse";
import SavedCourses from "../../(saved-courses)/saved-courses";
import ScheduleWrapper from "../../(schedule)/schedule-wrapper";
import MentorWrapper from "../../(alumni-mentor)/mentor-wrapper";

export default function ProfileWrapper({ loggedIn, email }) {


  return (
    <div style={{ padding: "0 8%" }}>
      <Grid columns={12} gutter='md'>
        {/* Profile Title */}
        <Grid.Col span={12}>
          <div>
            <h1 style={{ marginTop: "40px" }}>{loggedIn && "My "} Profile</h1>
          </div>
        </Grid.Col>

        {/* Personal Information */}
        <Grid.Col span={{ base: 12, md: 8 }}>
          <PersonalInfo loggedIn={loggedIn} email={email}/>
        </Grid.Col>

        {/* Activity Glimpse (REPLACE WITH REGISTRATION INFO BOX) */}
        <Grid.Col span={{ base: 12, md: 4 }}>
          <ActivityGlimpse />
        </Grid.Col>

        {/* Schedule */}
        <Grid.Col span={12}>
          <h1>Schedule Builder</h1>
          <div className='schedule'>
            <ScheduleWrapper loggedIn={loggedIn} email={email}/>
          </div>
        </Grid.Col>

        <Grid.Col span={12}>
          <h1>Saved Courses</h1>
          <SavedCourses loggedIn={loggedIn} email={email}/>
        </Grid.Col>

        {/* TODO: move this to a different place later */}
        {/* This stays here temporarily for testing purposes */}
        <Grid.Col span={12}>
          <h1>AI Alumni Mentor (Temporary)</h1>
          <MentorWrapper loggedIn={loggedIn} email={email}/>
        </Grid.Col>
      </Grid>
    </div>
  );
}
