'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import { Button, Popover, Modal } from "@mantine/core";
import { IconBookmark, IconStar, IconStarFilled, IconCirclePlus } from "@tabler/icons-react";
import axios from "axios";
import "../../search.css";
import "./class-preview.css";
import "../../course-tag.css";
import MUIRating from '@mui/material/Rating';

// // Preview.jsx
// import React, { useState, useEffect } from "react";
// import { Button, Popover, Modal } from "@mantine/core";
// import { IconBookmark, IconStar, IconStarFilled } from "@tabler/icons-react";
// import Cookies from "js-cookie";
// import axios from "axios";
// import "../CSS/Search.css";
// import "../CSS/ClassPreview.css";
// import "../CSS/CourseTag.css";
// import icon from "../images/plus.png";
// import MUIRating from '@mui/material/Rating';
// import starFilled from "../Icons/starFilled.svg";
// import starEmpty from "../Icons/starEmpty.svg";

const ALL_MANUAL_TAGS = [
  "Seasonal",
  "Participation heavy",
  "Attendance required",
  "Worthwhile",
  "Engaging",
  "Hybrid",
  "Virtual",
  "In person",
  "Enjoyable",
  "Career relevant",
  "Rewarding",
  "Project-heavy",
  "Exam-heavy",
  "Programming-heavy",
  "Essay-heavy",
  "Research oriented",
  "Informative",
  "Collaborative",
  "Hands-on",
  "Come ready to talk",
  "Rigorous"
];

const Preview = ({ courseId, refetch, percentMatch }) => {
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

  // Current official manual tags from DB
  const [manualTags, setManualTags] = useState([]);

  // Temporary state for the modal — user toggles here (no DB calls yet)
  const [tempSelectedManualTags, setTempSelectedManualTags] = useState([]);

  const [addTagsModalOpen, setAddTagsModalOpen] = useState(false);

  const collection_list = ["Current", "Past", "Planned"];

  const { user } = useAuth();

  useEffect(() => {
    axios
      .get(`/api/is-course-saved/${courseId}`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setSaved(response.data["is_saved"]);
      })
      .catch((err) => console.error(err));
  }, [saved, courseId]);

  useEffect(() => {
    axios
      .get(`/api/is-course-rated/${courseId}`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setRated(response.data["is_rated"]);
      })
      .catch((err) => console.error(err));
  }, [rated, courseId]);

  const handleSave = async (collection) => {
    if (!saved) {
      axios
        .post(
          "/api/save-course",
          { course_id: courseId, collection },
          { headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          }, }
        )
        .then(() => {
          setSaved(true);
          setSaveModal(false);
        })
        .catch((error) => {
          console.error("Error saving course:", error);
        });
    } else {
      axios
        .delete("/api/delete-saved-course", {
          data: { course_id: courseId, collection },
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        })
        .then(() => {
          setSaved(false);
        })
        .catch((error) => {
          console.error("Error deleting saved course:", error);
        });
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
          resume_booster: resumeBooster
        },
        { headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        }, }
      )
      .then(() => {
        setOpened(false);
        fetchPreview();
        refetch();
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
        { headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        }, }
      );
      setAISummary(response.data.response);
    } catch (error) {
      console.error("Error fetching AI summary:", error);
    }
  };

  const fetchPreview = async () => {
    try {
      const response = await axios.get(`/api/individual-course/${courseId}`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      });
      setCourseData(response.data);
      fetchAISummary(response.data);
    } catch (error) {
      console.error("Error fetching individual course:", error);
    }
  };

  const fetchManualTags = async () => {
    try {
      const res = await axios.get(`/api/manual-tags/${courseId}`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      });
      setManualTags(res.data.manual_tags || []);
    } catch (error) {
      console.error("Error fetching manual tags:", error);
    }
  };

  // Initial load
  useEffect(() => {
    fetchPreview();
    fetchManualTags();
    // eslint-disable-next-line
  }, []);

  // -------------------------------------
  // 1. When opening the Add-Tags modal,
  //    copy manualTags => tempSelectedManualTags
  // -------------------------------------
  const openAddTagsModal = () => {
    setTempSelectedManualTags(manualTags);
    setAddTagsModalOpen(true);
  };

  // -------------------------------------
  // 2. Toggle local state only (no DB calls)
  // -------------------------------------
  const toggleLocalTag = (tag) => {
    if (tempSelectedManualTags.includes(tag)) {
      // remove it
      setTempSelectedManualTags((prev) =>
        prev.filter((t) => t !== tag)
      );
    } else {
      // add it
      setTempSelectedManualTags((prev) => [...prev, tag]);
    }
  };

  // -------------------------------------
  // 3. On 'Save' in the pop-up, compute difference
  //    => send add/remove requests
  // -------------------------------------
  const handleSaveManualTags = async () => {
    const tagsToAdd = tempSelectedManualTags.filter(
      (tag) => !manualTags.includes(tag)
    );
    const tagsToRemove = manualTags.filter(
      (tag) => !tempSelectedManualTags.includes(tag)
    );

    try {
      // One by one: add new, remove old
      // (You could also do Promise.all for concurrency)
      for (const tag of tagsToAdd) {
        await axios.post(
          "/api/manual-tags",
          { course_id: courseId, tag_name: tag, action: "add" },
          { headers: { "Content-Type": "application/json" }, withCredentials: true }
        );
      }
      for (const tag of tagsToRemove) {
        await axios.post(
          "/api/manual-tags",
          { course_id: courseId, tag_name: tag, action: "remove" },
          { headers: { "Content-Type": "application/json" }, withCredentials: true }
        );
      }

      // Now refresh official manualTags from DB
      await fetchManualTags();
    } catch (err) {
      console.error("Error updating manual tags:", err);
    } finally {
      // close modal
      setAddTagsModalOpen(false);
    }
  };

  return (
    <>
      <div className="content">
        {courseData && (
          <div className="preview">
            <div className="card">
              <div className="title-grid">
                <img src={courseData.icon_url} alt="classicon" className="icon" />
                <div className="middle">
                  <h1 className="course-code">{courseData.course_code}</h1>
                  <p className="course-name">{courseData.course_name}</p>
                  <p className="match">{percentMatch}% match</p>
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
                      onClick={() => (saved ? handleSave() : setSaveModal(true))}
                    >
                      {saved ? "Saved" : "Save"}
                    </Button>
                    <Modal
                      opened={saveModel}
                      onClose={() => setSaveModal(false)}
                      title="Save Course To A Collection"
                      centered
                    >
                      <ul className="collection-list">
                        {collection_list.map((collection, index) => (
                          <li
                            key={index}
                            className="collection-item link__hover-effect"
                            onClick={() => handleSave(collection)}
                          >
                            {collection}
                          </li>
                        ))}
                      </ul>
                    </Modal>
                    <Popover
                      width={300}
                      opened={opened}
                      closeOnClickOutside={false}
                      closeOnEscape={false}
                      onClose={() => setOpened(false)}
                      trapFocus
                      position="bottom"
                      withArrow
                      shadow="md"
                    >
                      <Popover.Target>
                        {rated ? (
                          <Button
                            variant='default'
                            radius='xl'
                            onClick={() => setOpened(true)}
                            // Fill star if user has rated
                            rightSection={
                              <IconStarFilled
                                size={20}
                                stroke={1}
                                color="#FFD700" // gold/yellow fill
                              />
                            }
                          >
                            Rate
                          </Button>
                        ) : (
                          <Button
                            variant='default'
                            radius='xl'
                            onClick={() => setOpened(true)}
                            rightSection={
                              <IconStar
                                size={20}
                                stroke={1}
                                color="gray"
                              />
                            }
                          >
                            Rate
                          </Button>
                        )}
                      </Popover.Target>

                      <Popover.Dropdown
                        styles={{
                          dropdown: {
                            color: "black",
                            backgroundColor: "white",
                          },
                        }}
                        radius="md"
                      >
                        {/* Ratings popover content */}
                        <div className="rating">
                          {/* --- 5 separate rating rows --- */}
                          <div style={{ marginBottom: '1rem' }}>
                            <p>Difficulty</p>
                            <MUIRating
                              name="difficulty"
                              value={difficulty}
                              onChange={(e, val) => setDifficulty(val)}
                              precision={0.5}
                            />
                          </div>
                          <div style={{ marginBottom: '1rem' }}>
                            <p>Workload</p>
                            <MUIRating
                              name="workload"
                              value={workload}
                              onChange={(e, val) => setWorkload(val)}
                              precision={0.5}
                            />
                          </div>
                          <div style={{ marginBottom: '1rem' }}>
                            <p>Enjoyability</p>
                            <MUIRating
                              name="enjoyability"
                              value={enjoyability}
                              onChange={(e, val) => setEnjoyability(val)}
                              precision={0.5}
                            />
                          </div>
                          <div style={{ marginBottom: '1rem' }}>
                            <p>Comprehension</p>
                            <MUIRating
                              name="comprehension"
                              value={comprehension}
                              onChange={(e, val) => setComprehension(val)}
                              precision={0.5}
                            />
                          </div>
                          <div style={{ marginBottom: '1rem' }}>
                            <p>Resume Booster</p>
                            <MUIRating
                              name="resumeBooster"
                              value={resumeBooster}
                              onChange={(e, val) => setResumeBooster(val)}
                              precision={0.5}
                            />
                          </div>
                          {/* --------------------------------- */}
                          <div className="filters-footer">
                            <div className="confirm-button">
                              <Button
                                styles={{ root: { color: "black" } }}
                                variant="filled"
                                color="#D9D9D9"
                                radius="xl"
                                onClick={handleRate}
                                size="xs"
                              >
                                Confirm
                              </Button>
                            </div>
                            <div className="cancel-button">
                              <Button
                                styles={{ root: { color: "black" } }}
                                variant="filled"
                                color="#D9D9D9"
                                radius="xl"
                                onClick={() => setOpened(false)}
                                size="xs"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Popover.Dropdown>
                    </Popover>
                  </div>
                  {/* existing star rating row */}
                  <div className="rating-row">
                    <div>
                      {Array(5)
                        .fill(0)
                        .map((_, index) => (
                          <span key={index} className='star'>
                            {index < courseData.rating ? (
                              <img className='star' src={starFilled} alt='S' />
                            ) : (
                              <img src={starEmpty} alt='E' />
                            )}
                          </span>
                        ))}
                    </div>
                    <span className="star-text">({courseData.num_ratings})</span>
                  </div>
                </div>
              </div>
              <div className="newLine">
                <div className="class-info">
                  <p className="class-title">Credits</p>
                  <p className="value credits">{courseData.credit_hours}</p>
                </div>
                <div className="class-info">
                  <p className="class-title">Subject</p>
                  <p className="value subject">{courseData.class_topic}</p>
                </div>
                <div className="class-info">
                  <p className="class-title">Department</p>
                  <p className="value department">{courseData.department}</p>
                </div>
                <div className="class-info">
                  <p className="class-title">Status</p>
                  <p className="value status">{courseData.open_status}</p>
                </div>
              </div>
            </div>

            {/* Description and tags section */}
            <div className="class-description">
              <h2 className="aiResponse">Course description</h2>
              <p className="aiResponseText">
                {aiSummary || "Waiting for AI Response ..."}
              </p>

              <h2 className="tagsTitle">Course tags</h2>
              {/* Manual Tags first */}
              <div className="course-tags-container">
                {manualTags?.map((tag) => (
                  <div key={tag} className="tag-manual">
                    {tag}
                  </div>
                ))}
                {/* Basic DB tags second */}
                {[
                  courseData.tag_1,
                  courseData.tag_2,
                  courseData.tag_3,
                  courseData.tag_4,
                  courseData.tag_5
                ]
                  .filter(Boolean)
                  .map((tag, idx) => (
                    <div key={idx} className="tag-basic">
                      {tag}
                    </div>
                  ))}

                {/* Add tags icon */}
                <img height={20} width={20}
                  src={icon}
                  alt="Add tags"
                  className="addTagsIcon"
                  onClick={openAddTagsModal}
                />
              </div>

              {/* Add tags pop-up */}
              <Modal
                opened={addTagsModalOpen}
                onClose={() => setAddTagsModalOpen(false)}
                title={`Add tags to ${courseData.course_code}`}
                centered
              >
                <p style={{ marginBottom: "1rem" }}>
                  Select tags to add to the course based on your experience
                </p>
                <div className="all-manual-tags-grid">
                  {ALL_MANUAL_TAGS.map((tag) => {
                    const isSelected = tempSelectedManualTags.includes(tag);
                    return (
                      <div
                        key={tag}
                        className={
                          isSelected
                            ? "manual-tag-option selected"
                            : "manual-tag-option"
                        }
                        onClick={() => toggleLocalTag(tag)}
                      >
                        {tag}
                      </div>
                    );
                  })}
                </div>
                <div style={{ marginTop: "1rem", textAlign: "right" }}>
                  <Button radius="xl" variant="outline" onClick={handleSaveManualTags}>
                    Save
                  </Button>
                </div>
              </Modal>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Preview;
