'use client'

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, lazy } from "react";
import { useRouter, useSearchParams } from 'next/navigation';
import { Title, ActionIcon, Dialog, Text } from "@mantine/core";
import {
  IconCircleChevronRight,
  IconCircleChevronLeft,
  IconCircleArrowRight,
  IconPower,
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
import { getAuth, getIdToken, signInWithPopup } from "firebase/auth";
import dayjs from 'dayjs';

import Signup1 from "./Signup-1";
import Signup2 from "./Signup-2";
import Signup3 from "./Signup-3";
import Signup4 from "./Signup-4";
import Signup5 from "./Signup-5";
import Signup6 from "./Signup-6";
import Signup7 from "./Signup-7";
import Signup8 from "./Signup-8";
import LoadingIcon from "../(loading-icon)/loading";


const Signup = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading } = useAuth();
  const [currPage, setCurrPage] = useState(0);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [majorsSelected, setMajorsSelected] = useState(['']);
  const [minorsSelected, setMinorsSelected] = useState(['']);
  const [showMinor, setShowMinor] = useState(false);
  const [startYear, setStartYear] = useState(2021);
  const [gradYear, setGradYear] = useState(2025);
  const [interests, setInterests] = useState([]);
  const [college, setCollege] = useState("LSA");
  const [registrationDate, setRegistrationDate] = useState("2025-04-01")
  const [resumeFile, setResumeFile] = useState();
  const [transcriptFile, setTranscriptFile] = useState();
  const [errorDialog, setErrorDialog] = useState(false);
  const [validEntries, setValidEntries] = useState(false); //should be set to true when the states of the current page are valid
  const [renewUser, setRenewUser] = useState(searchParams.get("renew") === "true");
  const [linkedin, setLinkedin] = useState("");
  const [startLoading, setStartLoading] = useState(false);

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
      const refreshedToken = await user.getIdToken(true);
      const remove_dups_majors = [...new Set(majorsSelected)];
      const all_majors = remove_dups_majors.join(", ");
      const remove_dups_minors = showMinor ? [...new Set(minorsSelected)] : [] ;
      const all_minors = remove_dups_minors.join(", ");
      setStartLoading(true);
      const response = await axios.post(
        "/api/signup",
        {
          full_name: `${firstName} ${lastName}`,
          start_year: startYear,
          graduation_year: gradYear,
          credits_completed: 0,
          temporary_keywords: "science",
          all_majors: all_majors,
          all_minors: all_minors,
          linkedin: linkedin,
          college: college,
          registrationDate: dayjs(registrationDate).format("YYYY-MM-DD"),
          interests: interests,
          renew: renewUser
        },
        {
          headers: {
            "Content-Type": "application/json",
            // "Authorization": `Bearer ${user.accessToken}`,
            "Authorization": `Bearer ${refreshedToken}`,
          },
        }
      );
      setStartLoading(false);
      await user.getIdToken(true);
      router.replace("/platform?new=true");
    } catch (error) {
      setStartLoading(false);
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
    if (currPage != 7) {
      handleNext(e);
    } else {
      handleSubmit(e);
    }
  }

  return (
    <>
    {startLoading ? 
      <LoadingIcon />
      :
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
        <Image alt="Collage Dark Logo" src={fullLogo} />
      </div>
      {
        currPage < 6 ?

          <div className='wrapperBox'>
            <div className='flexedWrapperBox'>
              <div className='wrapperTitle'>
                {/* <Title order={2}>{titleTexts[currPage]}</Title> */}
                {currPage < 3 ? 
                  <Title order={1}>Hey there!</Title> :
                  <Title order={1}>Thanks, {firstName}!</Title>
                }
                {currPage < 3 ? 
                  <p>Let's get started by learning more about you</p> :
                  <p>We need a few more things to best match you with courses, connections, and more.</p>
                }
                {renewUser && <p style={{fontSize: "14px", marginTop: "4px"}}><i>You haven't logged into Collage in a while! Let's update your information</i></p>}

              </div>
              <div className='wrapperContent'>
                {currPage == 0 && (
                  <Signup1
                    first={firstName}
                    setFirst={setFirstName}
                    last={lastName}
                    setLast={setLastName}
                    setValid={setValidEntries}
                  />
                )}
                {currPage == 1 && (
                  <Signup2
                    college={college}
                    setCollege={setCollege}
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
                    majorsSelected={majorsSelected}
                    setMajorsSelected={setMajorsSelected}
                    minorsSelected={minorsSelected}
                    setMinorsSelected={setMinorsSelected}
                    showMinor={showMinor}
                    setShowMinor={setShowMinor}
                    setValid={setValidEntries}
                  />
                )}
                {currPage == 3 && (
                  <Signup4
                    setResumeFile={setResumeFile}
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
                {currPage == 5 && (
                  <Signup6
                    registrationDate={registrationDate}
                    setRegistrationDate={setRegistrationDate}
                    setValid={setValidEntries}
                  />
                )}
                {/* {currPage == 3 && <Signup4 email={email} setEmail={setEmail} password={password} setPassword={setPassword} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} valid={validEntries} setValid={setValidEntries}/>} */}
              </div>
            </div>

            <button
              tabIndex={0}
              onClick={handlePage}
              className='bottomButton'
            >
              Next Step
              <IconCircleArrowRight />
              {/* {buttonTexts[currPage]} */}
            </button>
          </div>
        :
          <div className="signup-interests-page">
            {currPage === 6 ? 
              <div className="wrapperTitle">
                <Title order={1}>Select your Interests</Title>
                <p>Let us know what you're interested in pursuing following graduation.</p>
              </div>
              :
              <div className="wrapperTitle">
                <Title order={1}>Rate your Recent Courses</Title>
                <p>Help out other students by sharing your experiences with these three courses.</p>
              </div>
            }
            {currPage === 6 ?
              <Signup7 
                interests={interests}
                setInterests={setInterests}
                setValid={setValidEntries}
              />
              :
              <Signup8 />
            }
            {currPage === 6 ?
              <button
                tabIndex={0}
                onClick={handlePage}
                className='bottomButton'
              >
                Next Step
                <IconCircleArrowRight />
                {/* {buttonTexts[currPage]} */}
              </button>
              :
              <button
                tabIndex={0}
                onClick={handleSubmit}
                className='bottomButton'
                style={{
                  background: "#424B5C",
                  color: "#EFF4FF",
                  border: "1.5px solid #EFF4FF",
                  padding: "0.8rem 2rem"
                }}
              >
                Start Collage!
                {/* {buttonTexts[currPage]} */}
              </button>
            }
          </div>
      }
    </div>
    }
    </>
  );
};

export default Signup;
