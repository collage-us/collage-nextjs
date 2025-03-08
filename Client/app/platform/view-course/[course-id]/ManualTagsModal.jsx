'use client'

import { useAuth } from "@/components/auth-provider";
import React from "react";
import { Modal, Button } from "@mantine/core";
import axios from "axios";
import "../../search.css";
import "./class-preview.css";
import "../../course-tag.css";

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
  "Rigorous",
];

const ManualTagsModal = ({
  opened,
  onClose,
  tempSelectedManualTags,
  setTempSelectedManualTags,
  manualTags,
  courseId,
}) => {
  const { user } = useAuth();
  const toggleLocalTag = (tag) => {
    setTempSelectedManualTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSaveManualTags = async () => {
    const tagsToAdd = tempSelectedManualTags.filter(
      (tag) => !manualTags.includes(tag)
    );
    const tagsToRemove = manualTags.filter(
      (tag) => !tempSelectedManualTags.includes(tag)
    );

    try {
      for (const tag of tagsToAdd) {
        await axios.post("/api/manual-tags", {
          course_id: courseId,
          tag_name: tag,
          action: "add",
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.accessToken}`,
          },
        }
      
      );
      }
      for (const tag of tagsToRemove) {
        await axios.post("/api/manual-tags", {
          course_id: courseId,
          tag_name: tag,
          action: "remove",
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.accessToken}`,
          },
        }
        );
      }
      onClose();
    } catch (err) {
      console.error("Error updating manual tags:", err);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Add tags to course"
      centered
      radius="lg"
    >
      <p>Select tags to add to the course based on your experience</p>
      <div className="all-manual-tags-grid">
        {ALL_MANUAL_TAGS.map((tag) => (
          <div
            key={tag}
            className={
              tempSelectedManualTags.includes(tag)
                ? "manual-tag-option selected"
                : "manual-tag-option"
            }
            onClick={() => toggleLocalTag(tag)}
          >
            {tag}
          </div>
        ))}
      </div>
      <div style={{ textAlign: "right" }}>
        <Button radius="xl" variant="outline" onClick={handleSaveManualTags}>
          Save
        </Button>
      </div>
    </Modal>
  );
};

export default ManualTagsModal;
