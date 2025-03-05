import React from "react";
import { Modal } from "@mantine/core";
import "../../search.css";
import "./class-preview.css";
import "../../course-tag.css";

const SaveCourseModal = ({ opened, onClose, handleSave }) => {
  const collection_list = ["Current", "Past", "Planned"];

  return (
    <Modal opened={opened} onClose={onClose} title="Save Course To A Collection" centered>
      <ul className="collection-list">
        {collection_list.map((collection, index) => (
          <li key={index} className="collection-item link__hover-effect" onClick={() => handleSave(collection)}>
            {collection}
          </li>
        ))}
      </ul>
    </Modal>
  );
};

export default SaveCourseModal;
