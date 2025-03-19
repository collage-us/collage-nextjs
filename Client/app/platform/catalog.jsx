'use client'

import React, { useState, lazy, useEffect } from "react";
import { Title } from "@mantine/core";
const CourseTag = lazy(() => import("./course-tag"));
import Sidebar from "./sidebar";
import LoadingIcon from "../(loading-icon)/loading";

const Catalog = ({ currData, loading }) => {
  // Pagination state
  const [displayedCourses, setDisplayedCourses] = useState([]);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    // Initially load the first 28 courses
    setDisplayedCourses(currData?.slice(0, 28));
  }, [currData]);

  useEffect(() => {
    const handleScroll = () => {
      if (!hasMore) return;

      // Check if the user has scrolled to the bottom
      const scrollTop =
        document.documentElement.scrollTop || document.body.scrollTop;
      const scrollHeight =
        document.documentElement.scrollHeight || document.body.scrollHeight;
      const clientHeight =
        document.documentElement.clientHeight || window.innerHeight;

      if (scrollTop + clientHeight >= scrollHeight - 50) {
        // Load the next 28 courses
        setDisplayedCourses((prev) => {
          const nextCourses = currData?.slice(prev.length, prev.length + 28);
          if (nextCourses.length === 0) {
            setHasMore(false); // No more courses to load
          }
          return [...prev, ...nextCourses];
        });
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [currData, hasMore]);

  return (
    <>
      <div className="left-col">
        <Sidebar />
      </div>
      <div className='right-col' style={{marginTop: 14 + 'rem'}}>
        {loading ? 
          <LoadingIcon />
          :
          <div className='wrapper-grid'>
              {currData?.length < 1 && <Title>No Results Found</Title>}
              {displayedCourses?.map((data) => (
              <CourseTag
                  id={data.course_id}
                  key={data.course_id}
                  data={data}
              />
              ))}
          </div>
        }
      </div>
    </>
  );
};

export default Catalog;
