import React, { useState } from "react";
import { Modal, Button, Image } from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import { IconBookmarkFilled } from "@tabler/icons-react";
import "./SaveCourseModal.css";

const SaveCourseModal = ({
  opened,
  onClose,
  handleSave,
  courseName,
  courseDescription,
  url,
}) => {
  const [selectedCollection, setSelectedCollection] = useState("Current");
  const collections = ["Current", "Past", "Planned"];

  return (
    <Modal opened={opened} onClose={onClose} centered size="55rem" radius="lg">
      <div className="header-text">Save {courseName}</div>

      <div className="instruction">
        Organize your saved courses by selecting whether you're{" "}
        <strong>currently</strong> taking the course, have{" "}
        <strong>already taken it</strong>, or <strong>plan to take it</strong>.
        <br />
        <br />
        This is how it will appear on your profile:
      </div>

      <div className="collections-container">
        {collections.map((collection) => (
          <span
            key={collection}
            className={`collection-item ${
              selectedCollection === collection ? "selected" : ""
            }`}
            onMouseEnter={(e) => e.target.classList.add("hovered")}
            onMouseLeave={(e) => e.target.classList.remove("hovered")}
            onClick={() => setSelectedCollection(collection)}
          >
            {collection}
          </span>
        ))}
      </div>

      <div className="rounded-xl border p-4 flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="course">
            <Image src={url} className="logo"></Image>
            <div className="saved-text">
              <p className="saved-course-title">{courseName}</p>
              <p className="description">{courseDescription}</p>
            </div>
            <div className="bookmark">
              <IconBookmarkFilled color="black" size={34} stroke={1} />
            </div>
          </div>
        </div>
      </div>

      <div className="button-container">
        <button
          className="save-button"
          onClick={() => handleSave(selectedCollection)}
        >
          <span className="save-text">Save</span>
          <img
            src="/icons/arrow.svg"
            style={{ width: "15px", height: "15px" }}
          />
        </button>
      </div>
    </Modal>
  );
};

export default SaveCourseModal;
