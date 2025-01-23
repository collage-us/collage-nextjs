import React, { useState, useEffect } from "react";
import { Group, Text, rem } from "@mantine/core";
import { IconUpload, IconX } from "@tabler/icons-react";
import { Dropzone, PDF_MIME_TYPE } from "@mantine/dropzone";
import "./file-upload.css";
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  getStorage,
  ref,
  getDownloadURL,
  getMetadata,
  uploadBytesResumable,
} from "firebase/storage";
import CustomFileDropzone from "./custom-file-dropzone";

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
const auth = getAuth(app);
const storage = getStorage(app);

const FileUpload = () => {
  const [resumeFileName, setResumeFileName] = useState("");
  const [transcriptFileName, setTranscriptFileName] = useState("");
  const [scheduleFileName, setScheduleFileName] = useState("");
  const [resumeText, setResumeText] = useState(
    "Click to select a file or drag here"
  );
  const [transcriptText, setTranscriptText] = useState(
    "Click to select a file or drag here"
  );
  const [scheduleText, setScheduleText] = useState(
    "Choose a .ics file or drag it here"
  );
  const [resumeFile, setResumeFile] = useState();
  const [transcriptFile, setTranscriptFile] = useState();
  const [scheduleFile, setScheduleFile] = useState();
  const [uid, setUid] = useState("");

  // ----------------- Fetch Resume and Transcript files from DB -----------------
  const fetchFiles = async (fetchUid) => {
    console.log("Get resume and transcript files from db if they exist")
  };

  // ----------------- Get UID from Token and set -----------------
  useEffect(() => {
    console.log("Get UID from jwt token for file upload url")
  }, []);

  // ----------------- Save resume URL to DB -----------------
  const saveResumeUrl = (url) => {
    console.log("Save resume url to db")
  };

  // ----------------- Handle resume upload to firebase -----------------
  const handleResumeUpload = (files) => {
    console.log("Handle resume upload");
    // if (files && files[0]) {
    //   setResumeFile(files[0]);
    //   setResumeText("Upload new resume");
    //   setResumeFileName(files[0].name);

    //   const storageRef = ref(storage, `users/${uid}/resume.pdf`);
    //   const uploadTask = uploadBytesResumable(storageRef, files[0]);

    //   uploadTask.on(
    //     "state_changed",
    //     (snapshot) => {
    //       //can track progress here
    //     },
    //     (error) => {
    //       console.error("Resume upload failed:", error);
    //     },
    //     () => {
    //       getDownloadURL(uploadTask.snapshot.ref).then((url) => {
    //         saveResumeUrl(url);
    //       });
    //     }
    //   );
    // }
  };
  
  // ----------------- Handle transcript upload to DB -----------------
  const handleTranscriptUpload = (files) => {
    if (files && files[0]) {
      console.log("Handle transcript upload");
      // setTranscriptFile(files[0]);
      // setTranscriptText("Upload new transcript");
      // setTranscriptFileName(files[0].name);

      // // Upload the file to Firebase Storage
      // const storageRef = ref(storage, `users/${uid}/transcript.pdf`);
      // const uploadTask = uploadBytesResumable(storageRef, files[0]);

      // uploadTask.on(
      //   "state_changed",
      //   (snapshot) => {
      //     // You can track progress here if needed
      //   },
      //   (error) => {
      //     console.error("Transcript upload failed:", error);
      //   },
      //   () => {
      //     // Upload completed successfully
      //     getDownloadURL(uploadTask.snapshot.ref).then((url) => {
      //     });
      //   }
      // );
    }
  };

  // ----------------- Handle schedule ics upload to DB -----------------
  const handleScheduleUpload = (files) => {
    console.log("Handle schedule upload");
    // if (classes.length === 0) {
    //   if (files && files[0]) {
    //     setScheduleFile(files[0]);
    //     setScheduleText("Upload new Atlas schedule");
    //     setScheduleFileName(files[0].name);
  
    //     if (!files[0].name.endsWith(".ics")) {
    //       alert("Please upload a valid .ics file.");
    //       return;
    //     }
  
    //     const formData = new FormData();
    //     formData.append("file", files[0]);
  
    //     axios
    //       .post("/api/upload-ics", formData, {
    //         withCredentials: true,
    //       })
    //       .then((response) => {
    //         setClasses(response.data);
    //         setUpload(true)
    //         console.log("Uploaded and received events:", response.data);
    //       })
    //       .catch((error) => {
    //         console.error("Error uploading .ics file:", error);
    //         alert("Failed to upload .ics file. Please try again.");
    //       })
    //   }
    // } else {
    //   alert("Please delete schedule before uploading new ics file")
    // }
  };

  return (
    <div className='dropzone'>
      {/* RESUME UPLOAD SECTION */}
      <Text size='lg' fw={500} className='resume-text'>
        Upload resume
      </Text>
      <CustomFileDropzone handleUpload={handleResumeUpload} acceptType={PDF_MIME_TYPE} name='resume-drop' innerText={resumeText}/>

      {/* TRANSCRIPT UPLOAD SECTION */}
      <Text size='lg' fw={500} className='transcript-text'>
        Upload transcript
      </Text>
      <CustomFileDropzone handleUpload={handleTranscriptUpload} acceptType={PDF_MIME_TYPE} name='transcript-drop' innerText={transcriptText}/>

      {/* SCHEDULE UPLOAD SECTION */}
      <Text size='lg' fw={500} className='schedule-text'>
        Upload schedule
      </Text>
      <CustomFileDropzone handleUpload={handleScheduleUpload} acceptType={["text/calendar"]} name='schedule-drop' innerText={scheduleText}/>
    </div>
  );
};

export default FileUpload;
