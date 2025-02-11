'use client'

import React from "react";
import { IconCircleArrowLeft } from "@tabler/icons-react";
import { ActionIcon, rem } from "@mantine/core";
import "./class-preview.css";
import "../../course-tag.css";
import Preview from "./preview";
import SuggestedConnections from "./suggested-connections";
import ChatBox from "./chat-box";
import { redirect } from "next/navigation";

const IndividualCourse = ({
  courseId,
  handleBack,
  refetch,
  handleExploreMore,
  percentMatch,
  setCurrPage,
  setProfileUser,
}) => {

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
          handleExploreMore={handleExploreMore}
          setCurrPage={setCurrPage}
          setProfileUser={setProfileUser}
        />
        <ChatBox courseId={courseId} />
      </div>
    </div>
  );
};

export default IndividualCourse;
