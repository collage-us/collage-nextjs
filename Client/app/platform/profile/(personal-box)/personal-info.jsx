'use client'
import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import "./personal-info.css";
import { Popover, Group, Button, Text, rem, Select } from "@mantine/core";
import { Dropzone, IMAGE_MIME_TYPE } from "@mantine/dropzone";
import { IconUpload, IconX } from "@tabler/icons-react";
import EditProfilePopup from "./edit-profile-popup";
import CameraPopover from "./camera-popover";
import { majors } from "../../../data/majors";
import { auth } from "@/components/firebase-client";

const Personal = ({ loggedIn, userId }) => {
  const [isPopupVisible, setPopupVisible] = useState(false);
  const [minor, setMinor] = useState("");
  const [major, setMajor] = useState("");
  const [profile, setProfile] = useState({
    name: "",
    college: "",
    graduation_year: "",
    enrollment_date: "",
    linkedin_url: "",
    email: "",
    pronouns: "",
    full_name: "",
    follower_count: 0,
    following_count: 0,
    profile_img_url: null,
  });
  const [imageFileName, setImageFileName] = useState("");
  const [imageFile, setImageFile] = useState();
  const [opened, setOpened] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // GET USER INFORMATION USING USERID
    setMajor("Computer Science"); // Placeholder
    setMinor("Business"); // Placeholder
    setProfile({
      name: "Alex Wang",
      college: "",
      graduation_year: "2026",
      enrollment_date: "",
      linkedin_url: "",
      email: "alxswang@umich.edu",
      pronouns: "he/him",
      full_name: "Alex Wang",
      follower_count: 20,
      following_count: 0,
      profile_img_url:
        "https://media.licdn.com/dms/image/v2/D5603AQF2xB0FqaZkkg/profile-displayphoto-shrink_400_400/B56ZNwaEpRGwAg-/0/1732757703705?e=1743033600&v=beta&t=GUxi7Y_i13Wu1eB6s8_wlk7Rt2tHhTY4yjT6ocbp6yY",
    });
  }, []);

  const parseEmail = (email) => {
    return email ? email.split("@")[0] : "";
  };

  const togglePopup = () => {
    setPopupVisible(!isPopupVisible);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prevProfile) => ({
      ...prevProfile,
      [name]: value,
    }));
  };

  const handleSubmit = () => {
    console.log("Replace with API call");
  };

  const handleImageUpload = (files) => {
    console.log("Replace with image upload API");
    setOpened(false);
  };

  const logout = async () => {
    try {
      const idToken = await user.getIdToken();
      await auth.signOut();
      const response = await axios.post(
        "/api/logout",
        {},
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${idToken}`,
          }
        }
      );
      navigate("/");
    } catch (error) {
      console.error("Eror on Sign out:", error);
    }
  };

  return (
    <>
      {/* {userData ? ( */}
      <div className='personal-container'>
        <div className='personal-header'>
          <div className='header-image-container'>
            {/* top header image */}
            <img
              src='/images/profile-header.png'
              alt='image'
              className='header-image'
            />

            {/* popup box */}
            {isPopupVisible && (
              <EditProfilePopup
                profile={profile}
                major={major}
                minor={minor}
                majorsList={majors}
                handleChange={handleChange}
                handleSubmit={handleSubmit}
                setMajor={setMajor}
                setMinor={setMinor}
                togglePopup={togglePopup}
              />
            )}

            {/* profile picture */}
            <img
              src={profile.profile_img_url}
              alt=''
              className='profile-picture'
            />

            {/* camera button */}
            {loggedIn && 
              <CameraPopover
                opened={opened}
                onOpen={() => setOpened(true)}
                onClose={() => setOpened(false)}
                handleImageUpload={handleImageUpload}
              />
            }
          </div>

          <div className='header-content'>
            <h1 className='name'>{profile.full_name}</h1>
            <p className='user-tag'>
              @{parseEmail(profile.email)} &nbsp; | &nbsp; {profile.pronouns}
            </p>

            {/* edit profile button */}
            {loggedIn &&
              <button
                className='edit-icon'
                style={{ padding: "15px 0px 0px 0px" }}
                onClick={togglePopup}
              >
                edit profile
              </button>
            }

            <div className='icons'>
              {profile.email ? (
                <button
                  onClick={() =>
                    (window.location.href = `mailto:${profile.email}`)
                  }
                  className='email'
                >
                  <img src='/images/gmail64.png' alt='gmail' />
                </button>
              ) : (
                <button disabled className='email-disabled'>
                  <img src='/images/gmail64.png' alt='gmail' />
                </button>
              )}

              {profile.linkedin_url ? (
                <button
                  onClick={() => {
                    const url = profile.linkedin_url.startsWith("http")
                      ? profile.linkedin_url
                      : `https://${profile.linkedin_url}`;
                    window.open(url, "_blank");
                  }}
                  className='linkedin'
                >
                  <img src='/images/linkedin64.png' alt='gmail' />
                </button>
              ) : (
                <button disabled className='linkedin-disabled'>
                  <img src='/images/linkedin64.png' alt='gmail' />
                </button>
              )}
            </div>

            <div className='followers'>
              <p>{profile.follower_count} connections</p>
              {/* <p>{profile.following_count} following</p> */}
            </div>
            
            {loggedIn && 
              <div className='logout'>
                <Link
                  style={{
                    padding: "10px 15px",
                    backgroundColor: "rgba(189, 189, 189, 1)",
                    borderRadius: "20px",
                    color: "white",
                    textDecoration: "none",
                  }}
                  href='/'
                >
                  Logout
                </Link>
              </div>
            }
          </div>
        </div>
        <div className='personal-info'>
          <p className='label'>MAJOR</p>
          <p className='data'>{major}</p>
          <p className='label'>MINOR</p>
          <p className='data'>{minor ? minor : "No minor"}</p>
          <p className='label'>COLLEGE</p>
          <p className='data'>{profile.college}</p>
          <p className='label'>GRADUATION YEAR</p>
          <p className='data'>{profile.graduation_year}</p>
        </div>
      </div>
      {/* ) : (
        <p>Loading...</p>
      )} */}
    </>
  );
};

export default Personal;
