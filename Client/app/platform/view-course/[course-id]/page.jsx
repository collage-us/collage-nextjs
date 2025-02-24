'use client'

import React from "react";
import { IconCircleArrowLeft } from "@tabler/icons-react";
import { ActionIcon, rem } from "@mantine/core";
import "./class-preview.css";
import "../../course-tag.css";
import Preview from "./preview";
import SuggestedConnections from "./suggested-connections";
import ChatBox from "./chat-box";
import { redirect, useParams, useSearchParams } from "next/navigation";

const IndividualCourse = ({
  refetch,
  setCurrPage,
  setProfileUser,
}) => {
  const params = useParams();
  const searchParams = useSearchParams();

  const courseId = params["course-id"];
  const percentMatch = searchParams.get("percentMatch");

  console.log("Course ID:", courseId);
  console.log("Percent Match:", percentMatch);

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
        />
        <SuggestedConnections
          courseId={courseId}
          setCurrPage={setCurrPage}
          setProfileUser={setProfileUser}
        />
        <ChatBox courseId={courseId} />
      </div>
    </div>
  );
};

export default IndividualCourse;
