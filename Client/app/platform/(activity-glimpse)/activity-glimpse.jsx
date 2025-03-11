'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import "./activity-glimpse.css";

const fakeUserList = {
  schedule_users: [
    {
      user_id: 1,
      full_name: "Alice Johnson",
    },
    {
      user_id: 2,
      full_name: "Bob Smith",
    },
    {
      user_id: 3,
      full_name: "Charlie Lee",
    },
  ],
  resume_users: [
    {
      user_id: 4,
      full_name: "Diana Torres",
    },
    {
      user_id: 5,
      full_name: "Ethan Patel",
    },
    {
      user_id: 6,
      full_name: "Fiona Carter",
    },
  ],
};

export default function ActivityGlimpse() {
  const [scheduleUsers, setScheduleUsers] = useState([]);
  const [resumeUsers, setResumeUsers] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      axios
        .get(`/api/activity-glimpse`, {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        })
        .then((response) => {
          setScheduleUsers(response.data["schedule_users"]);
          setResumeUsers(response.data["resume_users"]);
        })
        .catch((err) => {
          console.error(err);
        });
    }
  }, [])

  const handleExploreMore = () => {
    // console.log("Need to implement redirect here")
  };

  return (
    <div className='activity-glimpse'>
      <div className='activity-header'>
        <h1 className='head'>Activity Glimpse</h1>
        <p className='head-description'>
          Explore what your peers have been up to on the Collage App!
        </p>
      </div>
      <h2 className='title'>Schedule Completed ✅</h2>
      <div className='body'>
        <div className='photos'>
          {scheduleUsers.slice(0, 4).map((user, index) => (
            <div key={user.user_id} className={`picture${index}`}>
              <img
                src={user.profile_img_url || "/images/box-logo-white.png"}
                alt={user.full_name}
                className='pic'
              />
            </div>
          ))}
        </div>
        <div className='sub-body'>
          {scheduleUsers.length === 0 ? (
            <p className='activity-description'>
              <span className='users'>No one has</span> completed their schedule
              for the <span className='semester'>Winter</span> semester yet
            </p>
          ) : (
            <p className='activity-description'>
              <span className='users'>
                {scheduleUsers[0].full_name.split(" ")[0]}
                {scheduleUsers.length === 2 && <> and </>}
                {scheduleUsers.length > 2 && <>, </>}
                {scheduleUsers.length > 1 &&
                  scheduleUsers[1].full_name.split(" ")[0]}
                {scheduleUsers.length > 2 && (
                  <>
                    <> and </>
                    {scheduleUsers.length - 2}
                    {scheduleUsers.length - 2 == 1 ? <> other</> : <> others</>}
                  </>
                )}
              </span>{" "}
              completed their{" "}
              {scheduleUsers.length === 1 ? <>schedule</> : <>schedules</>} for
              the <span className='semester'>Winter</span> semester
            </p>
          )}
          <Link href="/platform/network" className='explore'>
            Explore more Collagers
          </Link>
        </div>
      </div>
      <h2 className='title'>Resume Uploaded 📝</h2>
      <div className='body'>
        <div className='photos'>
          {resumeUsers.slice(0, 4).map((user, index) => (
            <div key={user.user_id} className={`picture${index + 4}`}>
              <img
                src={user.profile_img_url || "/images/box-logo-white.png"}
                alt={user.full_name}
                className='pic'
              />
            </div>
          ))}
        </div>
        <div className='sub-body'>
          {resumeUsers.length === 0 ? (
            <p className='activity-description'>
              <span className='users'>No one </span> has updated their resume
              recently
            </p>
          ) : (
            <p className='activity-description'>
              <span className='users'>
                {resumeUsers[0].full_name.split(" ")[0]}
                {resumeUsers.length === 2 && <> and </>}
                {resumeUsers.length > 2 && <>, </>}
                {resumeUsers.length > 1 &&
                  resumeUsers[1].full_name.split(" ")[0]}
                {resumeUsers.length > 2 && (
                  <>
                    <> and </>
                    {resumeUsers.length - 2}
                    {resumeUsers.length - 2 == 1 ? <> other</> : <> others</>}
                  </>
                )}
              </span>{" "}
              updated their{" "}
              {resumeUsers.length === 1 ? <>resume</> : <>resumes</>} recently
            </p>
          )}
          <Link href="/platform/network" className='explore'>
            Explore more Collagers
          </Link>
        </div>
      </div>
      <div className='activity-glimpse-footer'>
        <img src="/images/full-logo-black.png" className='activity-collage-header' />
      </div>
    </div>
  )
}