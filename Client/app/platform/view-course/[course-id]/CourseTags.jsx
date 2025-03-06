import React from "react";
import "../../search.css";
import "./class-preview.css";
import "../../course-tag.css";

const CourseTags = ({ manualTags, courseData, openAddTagsModal }) => {
  return (
    <>
      <h2 className="tagsTitle">Course tags</h2>
      <div className="course-tags-container">
        {manualTags?.map((tag) => (
          <div key={tag} className="tag-manual">
            {tag}
          </div>
        ))}
        {[
          courseData.tag_1,
          courseData.tag_2,
          courseData.tag_3,
          courseData.tag_4,
          courseData.tag_5,
        ]
          .filter(Boolean)
          .map((tag, idx) => (
            <div key={idx} className="tag-basic">
              {tag}
            </div>
          ))}
        <img
          height={20}
          width={20}
          src="/images/plus.png"
          alt="Add tags"
          className="addTagsIcon"
          onClick={openAddTagsModal}
        />
      </div>
    </>
  );
};

export default CourseTags;
