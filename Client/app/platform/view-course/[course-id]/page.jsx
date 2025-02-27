'use client'

import React, { useEffect, useState } from "react";
import { IconCircleArrowLeft } from "@tabler/icons-react";
import { ActionIcon, rem } from "@mantine/core";
import "./class-preview.css";
import "../../course-tag.css";
import Preview from "./preview";
import Threads from "./thread";
import SuggestedConnections from "./suggested-connections";
import ChatBox from "./chat-box";
import { redirect, useParams, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import axios from "axios";

const IndividualCourse = ({
  refetch,
  setCurrPage,
  setProfileUser,
}) => {
  const params = useParams();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const courseId = params["course-id"];
  const percentMatch = searchParams.get("percentMatch");

  console.log("Course ID:", courseId);
  console.log("Percent Match:", percentMatch);

  const fetchPreview = async () => {
    try {
      const response = await axios.get(`/api/individual-course/${courseId}`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      });
      return response;
    } catch (error) {
      console.error("Error fetching individual course:", error);
    }
  };

  return (
    <div className='full-page'>
      <div className='course-grid'>
        <div className='back-button'>
          <ActionIcon
            variant='subtle'
            aria-label='Back'
            size='xl'
            onClick={() => redirect("/platform")}
          >
            <IconCircleArrowLeft
              stroke={1}
              color='#242424'
              style={{ width: rem(80), height: rem(80) }}
            />
          </ActionIcon>
        </div>
        <Preview
          courseId={courseId}
          refetch={refetch}
          percentMatch={percentMatch}
          fetchPreview={fetchPreview}
        />
        <SuggestedConnections
          courseId={courseId}
          setCurrPage={setCurrPage}
          setProfileUser={setProfileUser}
        />
        <ChatBox courseId={courseId} />
        <Threads courseId={courseId} fetchPreview={fetchPreview} />
      </div>
      {/* <div className="threads">
        <Threads courseId={courseId} />
      </div> */}
    </div>
  );
};

export default IndividualCourse;
