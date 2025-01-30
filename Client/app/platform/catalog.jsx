import React, { useState, lazy, useEffect } from "react";
import { Title } from "@mantine/core";
const CourseTag = lazy(() => import("./CourseTag"));
const IndividualCourse = lazy(() => import("../Class/IndividualCourse"));
import useWindowSize from "../WindowSize";

const Catalog = ({ currData, refetch, handleExploreMore }) => {
  const [course, setCourse] = useState(false);
  const [courseId, setCourseId] = useState("econ101"); // just set course data and pass it
  const [percentMatch, setPercentMatch] = useState(0);

  // Pagination state
  const [displayedCourses, setDisplayedCourses] = useState([]);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    // Initially load the first 28 courses
    setDisplayedCourses(currData.slice(0, 28));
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
          const nextCourses = currData.slice(prev.length, prev.length + 28);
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

  const handleBack = () => {
    setCourse(false);
  };
  
  return (
    <>
      {!course && (
        <>
          <div className='right-col'>
            <div className='wrapper-grid'>
              {currData.length < 1 && <Title>No Results Found</Title>}
              {displayedCourses.map((data) => (
                <CourseTag
                  id={data.course_id}
                  key={data.course_id}
                  data={data}
                  onClick={() => {
                    setCourse(true);
                    setCourseId(data.course_id);
                    setPercentMatch(data.percent_match);
                  }}
                />
              ))}
            </div>
          </div>
        </>
      )}
      {course && (
        <IndividualCourse
          courseId={courseId}
          handleBack={handleBack}
          refetch={refetch}
          handleExploreMore={handleExploreMore}
          percentMatch={percentMatch}
        />
      )}
    </>
  );
};

export default Catalog;
