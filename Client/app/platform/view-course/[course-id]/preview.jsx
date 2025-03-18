"use client";

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import { Button, Popover, Modal } from "@mantine/core";
import { IconBookmark, IconStar, IconStarFilled } from "@tabler/icons-react";
import axios from "axios";
import "../../search.css";
import "./class-preview.css";
import "../../course-tag.css";

import RatingPopover from "./RatingPopover";
import SaveCourseModal from "./SaveCourseModal";
import ManualTagsModal from "./ManualTagsModal";
import CourseInfo from "./CourseInfo";
import CourseTags from "./CourseTags";
import CourseRating from "./CourseRating";

const Preview = ({ courseId, refetch, percentMatch, fetchPreview }) => {
  const [opened, setOpened] = useState(false);
  const [difficulty, setDifficulty] = useState(0);
  const [workload, setWorkload] = useState(0);
  const [enjoyability, setEnjoyability] = useState(0);
  const [comprehension, setComprehension] = useState(0);
  const [resumeBooster, setResumeBooster] = useState(0);

  const [saved, setSaved] = useState(false);
  const [saveModel, setSaveModal] = useState(false);
  const [courseData, setCourseData] = useState();
  const [rated, setRated] = useState(false);
  const [aiSummary, setAISummary] = useState("");
  const [manualTags, setManualTags] = useState([]);
  const [tempSelectedManualTags, setTempSelectedManualTags] = useState([]);
  const [addTagsModalOpen, setAddTagsModalOpen] = useState(false);

  const collection_list = ["Current", "Past", "Planned"];
  const { user } = useAuth();

  useEffect(() => {
    axios
      .get(`/api/is-course-saved/${courseId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => setSaved(response.data["is_saved"]))
      .catch((err) => console.error(err));
  }, [saved, courseId]);

  useEffect(() => {
    axios
      .get(`/api/is-course-rated/${courseId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => setRated(response.data["is_rated"]))
      .catch((err) => console.error(err));
  }, [rated, courseId]);

  const handleSave = async (collection) => {
    if (!saved) {
      axios
        .post(
          "/api/save-course",
          { course_id: courseId, collection, course_name: courseData.course_code },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${user.accessToken}`,
            },
          }
        )
        .then(() => {
          setSaved(true);
          setSaveModal(false);
        })
        .catch((error) => console.error("Error saving course:", error));
    } else {
      axios
        .delete("/api/delete-saved-course", {
          data: { course_id: courseId, collection },
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.accessToken}`,
          },
        })
        .then(() => setSaved(false))
        .catch((error) => console.error("Error deleting saved course:", error));
    }
  };

  const handleRate = () => {
    axios
      .post(
        "/api/rate",
        {
          course_id: courseId,
          difficulty,
          workload,
          enjoyability,
          comprehension,
          resume_booster: resumeBooster,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.accessToken}`,
          },
        }
      )
      .then(async () => {
        setOpened(false);
        const response = await fetchPreview();
        setCourseData(response.data);
        // fetchAISummary(response.data);
        // refetch();
        setRated(true);
      })
      .catch((error) => {
        console.error("Error rating course:", error);
      });
  };

  const fetchAISummary = async (courseData) => {
    try {
      const response = await axios.post(
        "/api/ai-summary",
        {
          query: "Provide a course summary",
          course: {
            name: courseData.course_name,
            description: courseData.course_description,
            credits: courseData.credit_hours,
            department: courseData.department,
            courseCode: courseData.course_code,
            percentMatch: percentMatch,
            courseId: courseId,
            tags: courseData.tags || [],
          },
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.accessToken}`,
          },
        }
      );
      setAISummary(response.data.response);
    } catch (error) {
      console.error("Error fetching AI summary:", error);
    }
  };

  const fetchManualTags = async () => {
    try {
      const res = await axios.get(`/api/manual-tags/${courseId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.accessToken}`,
        },
      });
      setManualTags(res.data.manual_tags || []);
    } catch (error) {
      console.error("Error fetching manual tags:", error);
    }
  };

  // Initial load
  useEffect(() => {
    const setInitialData = async () => {
      try {
        const response = await fetchPreview();
        setCourseData(response.data);
        fetchAISummary(response.data);
      } catch (error) {
        // console.log("Initial data failed");
      }
    };
    setInitialData();
    fetchManualTags();
    // eslint-disable-next-line
  }, []);

  return (
    <>
      <div className="content">
        {courseData && (
          <div className="preview">
            <div className="preview-card">
              <div className="title-grid">
                <img
                  src={courseData.icon_url || "/icons/catalog-icon.svg"}
                  alt="classicon"
                  className="icon"
                />
                <div className="middle">
                  <h1 className="course-code">{courseData.course_code}</h1>
                  <p className="course-name">{courseData.course_name}</p>
                  <p className="match_in">{percentMatch}% match</p>
                </div>
                <div className="rating-flex">
                  <div className="rate-and-save">
                    <Button
                      variant="default"
                      radius="xl"
                      rightSection={
                        <IconBookmark
                          color="black"
                          fill={saved ? "black" : "none"}
                          size={20}
                          stroke={1}
                        />
                      }
                      onClick={() =>
                        saved ? handleSave() : setSaveModal(true)
                      }
                    >
                      {saved ? "Saved" : "Save"}
                    </Button>
                    <SaveCourseModal
                      opened={saveModel}
                      onClose={() => setSaveModal(false)}
                      handleSave={handleSave}
                      courseName={courseData.course_code}
                      courseDescription={courseData.course_name}
                      url={courseData.icon_url}
                    />
                    <RatingPopover
                      opened={opened}
                      handleRate={handleRate}
                      setOpened={setOpened}
                      rated={rated}
                      difficulty={difficulty}
                      workload={workload}
                      enjoyability={enjoyability}
                      comprehension={comprehension}
                      resumeBooster={resumeBooster}
                      setDifficulty={setDifficulty}
                      setWorkload={setWorkload}
                      setEnjoyability={setEnjoyability}
                      setComprehension={setComprehension}
                      setResumeBooster={setResumeBooster}
                    />
                  </div>
                  <CourseRating
                    rating={courseData.rating}
                    numRatings={courseData.num_ratings}
                  />
                </div>
              </div>
              <CourseInfo courseData={courseData} />
            </div>
            <div className="class-description">
              <h2 className="aiResponse">Course description</h2>
              <p className="aiResponseText">
                {aiSummary || "Waiting for AI Response ..."}
              </p>
              <CourseTags
                manualTags={manualTags}
                courseData={courseData}
                openAddTagsModal={() => setAddTagsModalOpen(true)}
              />
              <ManualTagsModal
                opened={addTagsModalOpen}
                onClose={() => setAddTagsModalOpen(false)}
                tempSelectedManualTags={tempSelectedManualTags}
                setTempSelectedManualTags={setTempSelectedManualTags}
                manualTags={manualTags}
                courseId={courseId}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Preview;
