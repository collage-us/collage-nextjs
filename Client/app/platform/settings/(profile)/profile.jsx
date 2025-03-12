'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import { TextInput, Select, Button, MultiSelect, NumberInput } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import dayjs from 'dayjs';
import { majors } from "../../../data/majors";
import { schools } from "../../../data/schools";
import "./profile.css";
import axios from "axios";

const profileList = [
  { key: "full_name", title: "Name" },
  { key: "major", title: "Major" },
  { key: "minor", title: "Minor" },
  { key: "college", title: "College" },
  { key: "graduation_year", title: "Graduation Year" },
  { key: "linkedin_url", title: "LinkedIn" },
  { key: "enrollment_date", title: "Enrollment Date" },
  { key: "credits_completed", title: "Credits Completed (total)" }
];

export default function Profile() {
  const [profile, setProfile] = useState({});
  const [editedProfile, setEditedProfile] = useState({});
  const { user } = useAuth();

  useEffect(() => {
    axios
      .get('/api/get-profile-settings', {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        }
      })
      .then((response) => {
        const data = response.data;

        // Convert MySQL date string to a Date object for DateInput
        if (data.enrollment_date) {
          data.enrollment_date = new Date(data.enrollment_date);
        }

        // Convert majors and minors to arrays if they exist as comma-separated strings
        if (data.major && typeof data.major === "string") {
          data.major = data.major.split(", ");
        } else {
          data.major = [];
        }
        if (data.minor && typeof data.minor === "string") {
          data.minor = data.minor.split(", ");
        } else {
          data.minor = [];
        }

        setProfile(data);
        setEditedProfile(data); // Initialize editedProfile with the fetched profile data
      })
      .catch((error) => {
        console.error("Error fetching profile data:", error);
      });
  }, []);

  // Handle input changes
  const handleChange = (key, value) => {
    setEditedProfile((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Check if any changes were made
  const hasChanges = Object.keys(editedProfile).some(
    (key) => profile[key] !== editedProfile[key]
  );

  // Handle form submission
  const handleSave = async () => {
    if (!hasChanges) return;

    const updatedFields = {};
    
    // Only include changed fields in the request
    Object.keys(editedProfile).forEach((key) => {
      if (profile[key] !== editedProfile[key]) {
        updatedFields[key] = key === "enrollment_date" 
          ? dayjs(editedProfile[key]).format("YYYY-MM-DD") // Convert Date to MySQL format
          : (key === "major" || key === "minor")
          ? editedProfile[key].join(", ")
          : editedProfile[key];
      }
    });

    try {
      const response = await axios.post(
        "/api/update-profile-info",
        { profile: updatedFields },
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        }
      );

      // console.log("Profile updated successfully:", response.data);
      setProfile(editedProfile); // Update local profile state after successful save
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  return (
    <div className="profile-container">
      <h2>Edit Profile</h2>
      <div className="profile-list">
        {profileList.map(({ key, title }) => (
          <div key={key} className="profile-item">
            <span className="profile-label">{title}</span>

            {key === "major" || key === "minor" ? (
              <MultiSelect
                placeholder={`Select your ${key}(s)`}
                data={majors}
                searchable
                value={editedProfile[key] || []}
                onChange={(value) => handleChange(key, value)}
                maxValues={3}
                styles={{
                  dropdown: {
                    zIndex: 1100, // Ensure dropdown is above popups
                  },
                }}
              />
            ) : key === "enrollment_date" ? (
              <DateInput
                valueFormat="YYYY-MM-DD"
                value={editedProfile[key] || null}
                onChange={(date) => handleChange(key, date)}
                placeholder={profile[key] ? dayjs(profile[key]).format("YYYY-MM-DD") : "Select a date"}
              />
            ) : key === "college" ? (
              <Select
                placeholder="Select your school"
                data={schools}
                searchable
                value={editedProfile[key] || ""}
                onChange={(value) => handleChange(key, value)}
              />
            ) : key === "credits_completed" ? (
              <NumberInput 
                placeholder="Input number of completed credits"
                value={editedProfile[key] || 0}
                onChange={(value) => handleChange(key, value)}
              />
            ) : (
              <TextInput
                value={editedProfile[key] || ""}
                placeholder={profile[key] || ""}
                onChange={(e) => handleChange(key, e.target.value)}
                styles={{
                  dropdown: {
                    zIndex: 1100, // Ensure dropdown is above popups
                  },
                }}
              />
            )}

          </div>
        ))}
      </div>

      <Button 
        className="save-button" 
        color="#A0C1FF" 
        onClick={handleSave} 
        disabled={!hasChanges} // Disable button if no changes
      >
        Save Profile
      </Button>
    </div>
  );
};
