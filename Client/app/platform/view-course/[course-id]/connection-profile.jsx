import React from "react";
import { redirect } from "next/navigation";
import PropTypes from "prop-types";
import "./connection-profile.css";

const SuggestedConnectionUserProfile = ({
  profileImage,
  name,
  email,
  major,
  gradYear,
  ratingText,
  savedText,
  userId,
  courseName,
  handleViewProfile,
}) => {
  return (
    <div className="suggested-connection-user-profile">
      <img
        width="48px"
        height="48px"
        src={profileImage}
        alt={`${name} profile`}
        className="profile-image"
      />
      <div className="profile-details">
        <div className="name-major">
          <h4>{name}</h4>
          <p>
            {major} '{gradYear}
          </p>
        </div>
        <div className="collage-board-rating-saved">
          {ratingText && <span className="rating">{ratingText}</span>}
          {savedText && (
            <span className="saved">
              <img
                width="10.29px"
                height="13.23px"
                src="/icons/bookmark-icon.svg"
                alt=""
                className="bookmark-icon"
              />
              {savedText}
            </span>
          )}
        </div>
      </div>
      <button
        className="view-profile-button"
        aria-label={`View profile of ${name}`}
        onClick={() => redirect(`/platform/profile/${email}`)}
      >
        View profile
      </button>
    </div>
  );
};

SuggestedConnectionUserProfile.propTypes = {
  profileImage: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  major: PropTypes.string.isRequired,
  gradYear: PropTypes.number.isRequired,
  ratingText: PropTypes.string,
  savedText: PropTypes.string,
  userId: PropTypes.string.isRequired,
  courseName: PropTypes.string.isRequired,
  handleViewProfile: PropTypes.func.isRequired,
};

export default SuggestedConnectionUserProfile;
