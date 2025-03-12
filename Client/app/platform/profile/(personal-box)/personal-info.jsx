'use client'
import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "./personal-info.css";
import { Popover, Group, Button, Text, rem, Select } from "@mantine/core";
import { Dropzone, IMAGE_MIME_TYPE } from "@mantine/dropzone";
import { IconUpload, IconX } from "@tabler/icons-react";
import EditProfilePopup from "./edit-profile-popup";
import CameraPopover from "./camera-popover";
import { majors } from "../../../data/majors";
import { auth } from "@/components/firebase-client";
import { initializeApp } from "firebase/app";
import {
  getStorage,
  ref,
  getDownloadURL,
  uploadBytesResumable,
} from "firebase/storage";
import axios from "axios";

const firebaseConfig = {
  apiKey: "AIzaSyDc5B7m__Z77iTyQYmb9cXxrn7Bo3a9C18",
  authDomain: "collage-849c3.firebaseapp.com",
  projectId: "collage-849c3",
  storageBucket: "collage-849c3.appspot.com",
  messagingSenderId: "302505148937",
  appId: "1:302505148937:web:05f9caf3eb3bf860ac2ed8",
  measurementId: "G-FZFTH0MVNY",
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

const Personal = ({ loggedIn, email }) => {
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
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    axios
      .get(`/api/registration-info?email=${encodeURIComponent(email)}`, 
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        const fetchedProfile = response.data["personal"];
        fetchedProfile.enrollment_date = formatDate(
          fetchedProfile.enrollment_date || null
        );
        setMajor(fetchedProfile.major);
        setMinor(fetchedProfile.minor);
        setProfile(fetchedProfile);
      })
      .catch((err) => {
        console.error(err);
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
    // console.log("Replace with API call");
  };

  const handleImageUpload = (files) => {
    if (files && files[0]) {
      setImageFile(files[0]);
      setImageFileName(files[0].name);
      axios
        .get(`/api/current-user`, {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        })
        .then((response) => {
          const storageRef = ref(storage, `/photos/${response.data.uid}`);
          const uploadTask = uploadBytesResumable(storageRef, files[0]);
          uploadTask.on(
            "state_changed",
            (snapshot) => {
              const prog = Math.round(
                (snapshot.bytesTransferred / snapshot.totalBytes) * 100
              );
            },
            (error) => {
              console.error("Photo upload failed:", error);
            },
            () => {
              getDownloadURL(uploadTask.snapshot.ref).then((url) => {
                setProfile((prevProfile) => ({
                  ...prevProfile,
                  profile_img_url: url,
                }));
                axios.post('/api/update-pfp', 
                  { profile_img_url: url },
                  {
                    headers: {
                      "Content-Type": "application/json",
                      "Authorization": `Bearer ${user.accessToken}`,
                    },
                  })
                  .then(response => {
                    console.log("Profile picture updated successfully:", response.data);
                  })
                  .catch(error => {
                    console.error("Error updating profile picture:", error);
                  });
              });
            }
          );
        })
        .catch((err) => console.error(err));
    }
    setOpened(false);
  };

  const logout = async (e) => {
    e.preventDefault();
    try {
      await auth.signOut();
      await axios.post(
        "/api/logout",
        {},
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          }
        }
      );
      // console.log(response)
      // user.accessToken = "-1";
      router.push("/");
    } catch (error) {
      console.error("Eror on Sign out:", error);
    }
  };

  function formatDate(dateString) {
    if (!dateString) return "Not Available";

    const date = new Date(dateString);
    
    if (isNaN(date)) {
      throw new Error("Invalid date format");
    }

    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0"); // Months are zero-based
    const day = String(date.getUTCDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function isValidDateFormat(date) {
    const regex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
    return regex.test(date);
  }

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
              // <button
              //   className='edit-icon'
              //   style={{ padding: "15px 0px 0px 0px" }}
              //   onClick={togglePopup}
              // >
              //   edit profile
              // </button>
              <Link href="/platform/settings" className='edit-icon' style={{ padding: "15px 0px 0px 0px" }}>
                edit profile
              </Link>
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
              <Link href="/platform/network" style={{ color: "#747474", fontWeight: "bold"}}>{profile.follower_count} connections</Link>
              {/* <p>{profile.following_count} following</p> */}
            </div>
            
            {loggedIn && 
              <div className='logout'>
                <button
                  style={{
                    // padding: "10px 15px",
                    // backgroundColor: "rgba(189, 189, 189, 1)",
                    // borderRadius: "20px",
                    color: "#FF7C7C",
                    textDecoration: "underline",
                    fontWeight: "bold",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                  }}
                  onClick={logout}
                >
                  logout
                </button>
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
