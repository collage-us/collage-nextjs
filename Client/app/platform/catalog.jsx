"use client";

import React, { useState, lazy, useEffect } from "react";
import { Title } from "@mantine/core";
const CourseTag = lazy(() => import("./course-tag"));
import Sidebar from "./sidebar";
import LoadingIcon from "../(loading-icon)/loading";

const Catalog = ({ currData, loading }) => {
  // Pagination state
  const [displayedCourses, setDisplayedCourses] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const itemsPerPage = 16;

  useEffect(() => {
    // Reset pagination when currData changes
    setDisplayedCourses([]);
    setPage(1);
    setHasMore(true);

    // Initially load the first page
    if (currData && currData.length > 0) {
      setDisplayedCourses(currData.slice(0, itemsPerPage));
      setHasMore(currData.length > itemsPerPage);
    }
  }, [currData]);

  useEffect(() => {
    const handleScroll = () => {
      if (!hasMore || loading) return;

      // Check if the user has scrolled to the bottom
      const scrollTop =
        document.documentElement.scrollTop || document.body.scrollTop;
      const scrollHeight =
        document.documentElement.scrollHeight || document.body.scrollHeight;
      const clientHeight =
        document.documentElement.clientHeight || window.innerHeight;

      // Load more when user is near the bottom (within 200px)
      if (scrollTop + clientHeight >= scrollHeight - 200) {
        const nextPage = page + 1;
        const startIndex = (nextPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;

        // Get the next batch of courses
        const nextCourses = currData.slice(startIndex, endIndex);

        if (nextCourses.length > 0) {
          setDisplayedCourses((prev) => [...prev, ...nextCourses]);
          setPage(nextPage);
          setHasMore(endIndex < currData.length);
        } else {
          setHasMore(false);
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [currData, hasMore, page, loading]);

  return (
    <>
      <div className="left-col">
        <Sidebar />
      </div>
      <div className="right-col" style={{ marginTop: 14 + "rem" }}>
        {loading ? (
          <LoadingIcon />
        ) : (
          <div className="wrapper-grid">
            {currData?.length < 1 && <Title>No Results Found</Title>}
            {displayedCourses?.map((data) => (
              <CourseTag id={data.course_id} key={data.course_id} data={data} />
            ))}
            {hasMore && displayedCourses.length > 0 && (
              <div
                className="loading-more"
                style={{ width: "100%", textAlign: "center", padding: "20px" }}
              >
                <LoadingIcon />
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default Catalog;
