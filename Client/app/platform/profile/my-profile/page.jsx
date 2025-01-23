'use client'

import React from 'react';
import { Grid } from "@mantine/core";
import PersonalInfo from "./personal-info";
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
        <Grid.Col span={{ base: 12, md: 8 }}>
          <PersonalInfo />
        </Grid.Col>

        {/* Activity Glimpse */}
        <Grid.Col span={{ base: 12, md: 4 }} hidden={{ base: true, md: false }}>
          <ActivityGlimpse handleExploreMore={handleExploreMore} />
        </Grid.Col>
      </Grid>
    </div>
  );
}