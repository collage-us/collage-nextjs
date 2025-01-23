'use client';

import React from "react";
import { Select } from "@mantine/core";
import { IconX } from "@tabler/icons-react";
import "./personal-info.css";

export default function EditProfilePopup({
  profile,
  major,
  minor,
  majorsList,
  handleChange,
  handleSubmit,
  setMajor,
  setMinor,
  togglePopup,
}) {
  return (
    <div className="popup-overlay" onClick={togglePopup}>
      <div className="popup-box" onClick={(e) => e.stopPropagation()}>
        {/* Popup Header */}
        <div className="popup-header">
          <h2>Edit Profile</h2>
          <button onClick={togglePopup} className="close-btn">
            <IconX size={32} strokeWidth={1.5} />
          </button>
        </div>

        {/* Popup Content */}
        <div className="popup-content">
          <div className="form-group">
            <p>Name</p>
            <input
              type="text"
              name="full_name"
              value={profile.full_name}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <p>Pronouns</p>
            <input
              type="text"
              name="pronouns"
              value={profile.pronouns}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <p>Major</p>
            <Select
              placeholder="Select your major"
              data={majorsList}
              searchable
              value={major}
              onChange={(value) => setMajor(value)}
              styles={{
                dropdown: {
                  zIndex: 1100, // ensure the dropdown is above popup
                },
              }}
            />
          </div>

          <div className="form-group">
            <p>Minor</p>
            <Select
              placeholder="Select your minor"
              data={majorsList}
              searchable
              value={minor}
              onChange={(value) => setMinor(value)}
              styles={{
                dropdown: {
                  zIndex: 1100,
                },
              }}
            />
          </div>

          <div className="form-group">
            <p>College</p>
            <input
              type="text"
              name="college"
              value={profile.college}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <p>Graduation Year</p>
            <input
              type="text"
              name="graduation_year"
              value={profile.graduation_year}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <p>Enrollment Date (YYYY-MM-DD)</p>
            <input
              type="text"
              name="enrollment_date"
              value={profile.enrollment_date}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <p>LinkedIn URL</p>
            <input
              type="text"
              name="linkedin_url"
              value={profile.linkedin_url}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Popup Footer */}
        <div className="popup-footer">
          <button
            onClick={() => {
              handleSubmit();
              togglePopup();
            }}
            className="save-btn"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}