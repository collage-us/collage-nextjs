import React from "react";
import "../../search.css";
import "./class-preview.css";
import "../../course-tag.css";

const CourseRating = ({ rating, numRatings }) => {
  return (
    <div className="rating-row">
      <div>
        {Array(5)
          .fill(0)
          .map((_, index) => (
            <span key={index} className="star">
              <img
                className="star"
                src={
                  index < rating
                    ? "/icons/star-filled.svg"
                    : "/icons/star-empty.svg"
                }
                alt="star"
              />
            </span>
          ))}
      </div>
      <span className="star-text">({numRatings})</span>
    </div>
  );
};

export default CourseRating;
