import React, { useState, lazy, useEffect } from "react";
import { Title } from "@mantine/core";
const Sidebar = lazy(() => import("./Sidebar"));
const CourseTag = lazy(() => import("./CourseTag"));
const IndividualCourse = lazy(() => import("../Class/IndividualCourse"));
const SortDropdown = lazy(() => import("./SortDropdown"));
const FilterDropdown = lazy(() => import("./FilterDropdown"));
const PremiumFeaturePopup = lazy(() => import("./PremiumFeaturePopup"));
import useWindowSize from "../WindowSize.jsx";
import ".../(css)/Catalog.css";
import ".../(css)/global.css";

const Catalog = ({ currData, refetch, handleExploreMore, setCurrPage, setProfileUser }) => {
  const [course, setCourse] = useState(false);
  const [courseId, setCourseId] = useState("econ101"); // just set course data and pass it
  const [percentMatch, setPercentMatch] = useState(0);
  const { width } = useWindowSize();
  const [sortOption, setSortOption] = useState("");
  const [selectedCredits, setSelectedCredits] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [selectedRequirement, setSelectedRequirement] = useState([]);
  const [selectedPremiumFilters, setSelectedPremiumFilters] = useState([]);
  const [selectedFilters, setSelectedFilters] = useState([]);
  const [showPremiumPopup, setShowPremiumPopup] = useState(false);
  const premiumFilters = [
    "Career Relevance",
    "Likely to be Available",
    "Light Workload",
    "Best with Friends",
    "Interesting",
    "Fun",
    "Don’t Take"
  ];
  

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

  const togglePremiumFilter = (filter) => {
    setSelectedPremiumFilters((prevSelected) =>
      prevSelected.includes(filter)
        ? prevSelected.filter((t) => t !== filter)
        : [...prevSelected, filter]
    );
  };
  //TODO: onclick = togglePremiumFilter() is user is premium user

  const toggleFilter = (filter) => {
    setSelectedFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((item) => item !== filter) // Deselect
        : [...prev, filter] // Select
    );
  };

  const togglePremiumFilterPopup = (filter) => {
    setShowPremiumPopup(true); 
  };
  //TODO: onclick = togglePremiumFilterPopup() is user is NOT premium user

  return (
    <>
      {!course && (
        <>
          {showPremiumPopup && <PremiumFeaturePopup onClose={() => setShowPremiumPopup(false)} />}

          {width >= 768 && (
            <div className='left-col'>
              <Sidebar />
            </div>
          )}

          <div className='right-col'>

            <Title order={1}>Explore Courses</Title>
            <p>Take a look at courses that have been popular with your peers!</p>

            <div className="filters">
              <FilterDropdown
                title="Credits"
                options={["1", "2", "3", "4", "4+"]}  // TODO: Hardcoded values
                selectedFilters={selectedCredits}
                setSelectedFilters={setSelectedCredits}
              />

              <FilterDropdown
                title="Subject"
                options={["AAS", "AERO", "ALA", "AMAS", "AMCULT"]} // TODO: Hardcoded values
                selectedFilters={selectedSubjects}
                setSelectedFilters={setSelectedSubjects}
              />

              <button
                className={selectedFilters.includes("Major Requirement") ? "selected" : ""}
                onClick={() => toggleFilter("Major Requirement")}
              >
                Major Requirement
              </button>

              <button
                className={selectedFilters.includes("Minor Requirement") ? "selected" : ""}
                onClick={() => toggleFilter("Minor Requirement")}
              >
                Minor Requirement
              </button>
              
              <FilterDropdown
                title="Distribution Requirement"
                options={["Natural Science", "Race & Ethnicity", "Social Science", "Humanities"]} // TODO: Hardcoded values
                selectedFilters={selectedRequirement}
                setSelectedFilters={setSelectedRequirement}
              />

              <SortDropdown setSortOption={setSortOption} />
            </div>

            <div className="premium-filters">
              {premiumFilters.map((filter) => (
                <button
                  key={filter}
                  className={`premium-button ${selectedPremiumFilters.includes(filter) ? "selected" : ""}`}
                  onClick={() => togglePremiumFilterPopup(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>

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
          setCurrPage={setCurrPage}
          setProfileUser={setProfileUser}
        />
      )}
    </>
  );
};

export default Catalog;
