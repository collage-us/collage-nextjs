"use client";

import React, { useEffect, useState, lazy } from "react";
import { useRouter } from 'next/navigation';
import { Title, ActionIcon, Dialog, Text } from "@mantine/core";
import {
  IconCircleChevronRight,
  IconCircleChevronLeft,
} from "@tabler/icons-react";
import "@mantine/core/styles/Button.css";
import {
  getDownloadURL,
  uploadBytesResumable,
} from "firebase/storage";
import axios from "axios";
import fullLogo from "@/app/(static-assets)/images/dark-logo.svg";
import Image from "next/image";
import "../(css)/signup.css";
import { useAuth } from '@/components/auth-provider';

const Signup1 = lazy(() => import("./Signup-1"));
const Signup2 = lazy(() => import("./Signup-2"));
const Signup3 = lazy(() => import("./Signup-3"));
const Signup4 = lazy(() => import("./Signup-4"));
const Signup5 = lazy(() => import("./Signup-5"));


const Signup = () => {
  const router = useRouter();
  const { user, loading } = useAuth();

  // Prevent access of platform if not logged in
  useEffect(() => {
    if (!user) {
      router.replace('/');
    }
  }, [user, router]);
  if (loading || !user) {
    return (
      <div>
        Loading...
      </div>
    )
  }

  const [currPage, setCurrPage] = useState(0);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [majorsSelected, setMajorsSelected] = useState(['']);
  const [minorsSelected, setMinorsSelected] = useState(['']);
  const [showMinor, setShowMinor] = useState(false);
  const [startYear, setStartYear] = useState(2020);
  const [gradYear, setGradYear] = useState(2025);
  const [interests, setInterests] = useState([]);
  const [resumeFile, setResumeFile] = useState();
  const [transcriptFile, setTranscriptFile] = useState();
  const [errorDialog, setErrorDialog] = useState(false);
  const [validEntries, setValidEntries] = useState(false); //should be set to true when the states of the current page are valid
  const [linkedin, setLinkedin] = useState("");

  const titleTexts = [
    "Hey there!",
    "Get excited!",
    "Select your interests",
    "Add Resume! (optional)",
    "Add Linkedin! (optional)",
  ];
  const buttonTexts = ["Next step", "Keep going", "Complete", "Almost there...", "Start Collage"];

  const handleNext = (e) => {
    e.preventDefault();
    if (validEntries) {
      setCurrPage(currPage + 1);
      setValidEntries(false);
      setErrorDialog(false);
    } else {
      setErrorDialog(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // if (resumeFile) {
      //   const storageRef = ref(storage, `${uid}/resume.pdf`);
      //   await uploadFile(storageRef, resumeFile);
      // }

      // if (transcriptFile) {
      //   const storageRef1 = ref(storage, `${uid}/transcript.pdf`);
      //   await uploadFile(storageRef1, transcriptFile);
      // }
      // Get rid of duplicates in majors and minors, if applicable
      const remove_dups_majors = [...new Set(majorsSelected)];
      const all_majors = remove_dups_majors.join(",");
      const remove_dups_minors = showMinor ? [...new Set(minorsSelected)] : [] ;
      const all_minors = remove_dups_minors.join(",");

      const response = await axios.post(
        "/api/signup/",
        {
          full_name: `${firstName} ${lastName}`,
          start_year: startYear,
          graduation_year: gradYear,
          credits_completed: 0,
          temporary_keywords: "science",
          all_majors: all_majors,
          all_minors: all_minors,
          linkedin: linkedin,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
          withCredentials: true,
        }
      );
      router.replace("/platform");
    } catch (error) {
      console.error(
        "Error during signup:",
        error.response?.data || error.message
      );
    }
  };

  const uploadFile = (storageRef, file) => {
    return new Promise((resolve, reject) => {
      const uploadTask = uploadBytesResumable(storageRef, file);
      uploadTask.on(
        "state_changed",
        null,
        (error) => reject(error),
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then(resolve).catch(reject);
        }
      );
    });
  };
  const handlePage = (e) => {
    if (currPage != 4) {
      handleNext(e);
    } else {
      handleSubmit(e);
    }
  }

  return (
    <div className='signup-wrapper'>
      <Dialog
        opened={errorDialog}
        withCloseButton
        onClose={() => setErrorDialog(false)}
        size='lg'
        radius='lg'
        position={{ top: 20, left: 20 }}
      >
        <Text size='lg' style={{ marginBottom: 10 }} weight={500} color='red'>
          Please make sure to fill out all fields before continuing
        </Text>
      </Dialog>
      <div className='collageTitle'>
        <Image width='20vw' alt="Collage Dark Logo" src={fullLogo} />
      </div>
      <div className='wrapperBox'>
        <div className='wrapperNav'>
          {currPage > 0 && (
            <div className='leftArrow'>
              <ActionIcon
                variant='subtle'
                onClick={() => {
                  setCurrPage(currPage - 1);
                  setValidEntries(true);
                }}
              >
                <IconCircleChevronLeft stroke='1.5' color='black' />
              </ActionIcon>
            </div>
          )}
          {currPage < 4 && (
            <div className='rightArrow'>
              <ActionIcon variant='subtle' onClick={(e) => handleNext(e)}>
                <IconCircleChevronRight stroke='1.5' color='black' />
              </ActionIcon>
            </div>
          )}
        </div>
        <div className='flexedWrapperBox'>
          <div className='wrapperTitle'>
            <Title order={2}>{titleTexts[currPage]}</Title>
          </div>
          <div className='wrapperContent'>
            {currPage == 0 && (
              <Signup1
                first={firstName}
                setFirst={setFirstName}
                last={lastName}
                setLast={setLastName}
                valid={validEntries}
                setValid={setValidEntries}
              />
            )}
            {currPage == 1 && (
              <Signup2
                majorsSelected={majorsSelected}
                setMajorsSelected={setMajorsSelected}
                minorsSelected={minorsSelected}
                setMinorsSelected={setMinorsSelected}
                showMinor={showMinor}
                setShowMinor={setShowMinor}
                startYear={startYear}
                setStartYear={setStartYear}
                gradYear={gradYear}
                setGradYear={setGradYear}
                valid={validEntries}
                setValid={setValidEntries}
              />
            )}
            {currPage == 2 && (
              <Signup3
                interests={interests}
                setInterests={setInterests}
                setValid={setValidEntries}
              />
            )}
            {currPage == 3 && (
              <Signup4
                setResumeFile={setResumeFile}
                setTranscriptFile={setTranscriptFile}
                setValid={setValidEntries}
              />
            )}
            {currPage == 4 && (
              <Signup5
                linkedin={linkedin}
                setLinkedin={setLinkedin}
                setValid={setValidEntries}
              />
            )}
            {/* {currPage == 3 && <Signup4 email={email} setEmail={setEmail} password={password} setPassword={setPassword} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} valid={validEntries} setValid={setValidEntries}/>} */}
          </div>
        </div>

        <div className='wrapperFooter'>
          <button
            tabIndex={0}
            onClick={handlePage}
            className='bottomButton'
          >
            {buttonTexts[currPage]}
          </button>
          <br />
          {/* <p className="bottomText">Already have an account? <Link to="/login">Log in</Link></p> */}
        </div>
      </div>
    </div>
  );
};

export default Signup;
