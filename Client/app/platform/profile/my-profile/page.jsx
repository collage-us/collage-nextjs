'use client'

import React from 'react';
import { Grid } from "@mantine/core";
import PersonalInfo from "./(personal-box)/personal-info";
import FileUpload from "./file-upload";
import ActivityGlimpse from "../../activity-glimpse";
import ScheduleWrapper from "../../schedule";

export default function ProfilePage() {

  const handleExploreMore = () => {
    console.log("replace this with navigation to network");
  };

  return (
    <div style={{ padding: "0 8%" }}>
      <Grid>
        {/* Profile Title */}
        <Grid.Col span={12}>
          <div>
            <h1>Profile</h1>
          </div>
        </Grid.Col>

        {/* Personal Information */}
        <Grid.Col span={{ base: 8, md: 12 }}>
          <PersonalInfo />
        </Grid.Col>

        {/* Activity Glimpse */}
        <Grid.Col span={{ base: 12, md: 4 }}>
          <ActivityGlimpse />
        </Grid.Col>

        {/* File Upload */}
        <Grid.Col span={12}>
          <h2>Schedule Builder</h2>
          <div className='builder'>
            <FileUpload/>
          </div>
        </Grid.Col>

        {/* Schedule */}
        <Grid.Col span={12}>
          <div className='schedule'>
            <ScheduleWrapper />
          </div>
        </Grid.Col>
      </Grid>
    </div>
  );
}