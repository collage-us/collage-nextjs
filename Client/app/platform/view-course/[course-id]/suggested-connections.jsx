import React, { useState, useEffect } from "react";
import ConnectionProfile from "./connection-profile";
import "./suggested-connections.css";
import axios from "axios";
import { IconX } from "@tabler/icons-react";
import { useAuth } from "@/components/auth-provider";
import SuggestedConnectionUserProfile from "./connection-profile";

const SuggestedConnections = ({ courseId, setCurrPage, setProfileUser }) => {
  const [topProfiles, setTopProfiles] = useState([]); // Profiles for the Collage Board (Top 3)
  const [allProfiles, setAllProfiles] = useState([]); // Profiles for the popup (All connections)
  const [showAll, setShowAll] = useState(false);
  const [courseName, setCourseName] = useState("");

  const { user } = useAuth();

  const handleViewProfile = (userId) => {
    // Update the current page and user profile state
    setCurrPage("Profile");
    setProfileUser(userId);

    // Log the profile view action to the backend
    const payload = { viewed_id: userId };
    axios
      .post(`/api/view-profile`, payload, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      })
      .then((response) => {
        // console.log("Profile view logged successfully:", response.data);
      })
      .catch((err) => console.error("Error logging profile view:", err));
  };

  const fetchSuggestions = async () => {
    try {
      const response = await axios.get(
        `/api/suggested-connections/${courseId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.accessToken}`,
          },
        }
      );

      // Populate top profiles and all profiles separately
      setTopProfiles(response.data.top_three || []); // Top 3 profiles
      setAllProfiles(response.data.all_students || []); // All profiles
    } catch (error) {
      console.error("Error fetching suggested connections:", error);
      setTopProfiles([]); // Reset to an empty array on error
      setAllProfiles([]);
    }
  };

  const fetchCourseName = async () => {
    try {
      const response = await axios.get(`/api/course/${courseId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.accessToken}`,
        },
      });
      setCourseName(response.data.course_code || ""); // Ensure courseName is a string
    } catch (error) {
      console.error("Error fetching course name:", error);
      setCourseName(""); // Default to an empty string on error
    }
  };

  useEffect(() => {
    fetchSuggestions();
    fetchCourseName();
  }, [courseId]);

  return (
    <div className="suggested-connections-container">
      {/* Collage Board Section */}
      <div className="suggested-connections-header">
        <h2>The Collage Board</h2>
        <p className="collage-board-intro">
          Check out advice from other Collagers who have taken {courseName} and
          see what they have to say about the course.
        </p>
      </div>

      <div className="profile-grid">
        {topProfiles.map((profile) => (
          <SuggestedConnectionUserProfile
            key={profile.id}
            profileImage={profile.profileImage}
            name={profile.name}
            email={profile.email}
            major={profile.major}
            gradYear={profile.graduation_year}
            ratingText={profile.rating_text} // Pass ratingText only if present
            savedText={profile.saved_text} // Pass savedText only if present
            userId={profile.id}
            courseName={courseName}
            handleViewProfile={() => handleViewProfile(profile.id)} // Pass handler
          />
        ))}
      </div>

      <div className="suggested-connections-footer">
        <button
          className="explore-more-button"
          onClick={() => setShowAll(true)}
        >
          View all Collagers <span className="arrow-icon">→</span>
        </button>
      </div>

      {/* Popup Section */}
      {showAll && (
        <div className="all-collagers-popup">
          <div className="popup-content">
            <button
              className="close-popup-button"
              onClick={() => setShowAll(false)}
            >
              <IconX />
            </button>
            <h2>Collage Board - {courseName}</h2>
            <p>See how other students rated and reviewed {courseName} after taking the course:</p>
            <div className="profile-grid">
              {allProfiles.map((profile) => (
                <SuggestedConnectionUserProfile
                  key={profile.id}
                  profileImage={profile.profileImage}
                  name={profile.name}
                  major={profile.major}
                  gradYear={profile.graduation_year}
                  ratingText={profile.rating_text} // Pass ratingText only if present
                  savedText={profile.saved_text} // Pass savedText only if present
                  userId={profile.id}
                  courseName={courseName}
                  handleViewProfile={() => handleViewProfile(profile.id)} // Pass handler
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuggestedConnections;
