"use client";

import React, { useState, lazy, useMemo, useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import axios from "axios";
import useSWR from "swr"; // <-- SWR import
import { useAuth } from "@/components/auth-provider";
import {
  Popover,
  Checkbox,
  CheckboxGroup,
  ScrollArea,
  TextInput,
  Button,
  rem,
  Group,
  Text,
  Image,
  Title,
} from "@mantine/core";
import {
  IconSearch,
  IconChevronDown,
  IconChevronUp,
  IconAdjustmentsHorizontal,
  IconSettings,
  IconX,
} from "@tabler/icons-react";
import "@mantine/core/styles/Button.css";
import "./navbar.css";
import Catalog from "./catalog";
import OnboardingWrapper from "./(onboarding)/onboarding-wrapper";

const SortDropdown = lazy(() => import("./sort-dropdown"));
const FilterDropdown = lazy(() => import("./filter-dropdown"));
const PremiumFeaturePopup = lazy(() =>
  import("./(premium-popup)/premium-popup")
);
import LoadingIcon from "../(loading-icon)/loading";

export default function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const router = useRouter();

  const searchParams = useSearchParams();

  // Local states for search UI
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState([]);
  const [value, setValue] = useState([]); // used for temporary filter UI
  const [opened, setOpened] = useState(false);
  const [mobileOpened, setMobileOpened] = useState(false);
  const [sortOption, setSortOption] = useState("");
  const [selectedCredits, setSelectedCredits] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [selectedRequirement, setSelectedRequirement] = useState([]);
  const [selectedPremiumFilters, setSelectedPremiumFilters] = useState([]);
  const [selectedFilters, setSelectedFilters] = useState([]);
  const [showPremiumPopup, setShowPremiumPopup] = useState(false);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [currData, setCurrData] = useState([]);
  const subjectOptions = [
    "AAS",
    "ACC",
    "ADABRD",
    "AERO",
    "AEROSP",
    "AES",
    "ALA",
    "AMAS",
    "AMCULT",
    "ANATOMY",
    "ANESTH",
    "ANTHRARC",
    "ANTHRBIO",
    "ANTHRCUL",
    "APPPHYS",
    "ARABIC",
    "ARCH",
    "ARCHAM",
    "ARMENIAN",
    "ARTDES",
    "ARTSADMN",
    "ASIAN",
    "ASIANLAN",
    "ASIANPAM",
    "ASTRO",
    "AT",
    "AUTO",
    "BA",
    "BARCELLO",
    "BCOM",
    "BCS",
    "BE",
    "BIOINF",
    "BIOLCHEM",
    "BIOLOGY",
    "BIOMATLS",
    "BIOMEDE",
    "BIOPHYS",
    "BIOSTAT",
    "BL",
    "BUSABRD",
    "CANCBIO",
    "CATALAN",
    "CCS",
    "CDB",
    "CEE",
    "CELLO",
    "CHAMBER",
    "CHE",
    "CHEM",
    "CHEMBIO",
    "CJS",
    "CLARINET",
    "CLCIV",
    "CLIMATE",
    "CLLING",
    "CMBIOL",
    "CMPLXSYS",
    "COGSCI",
    "COMM",
    "COMP",
    "COMPFOR",
    "COMPLIT",
    "CONDUCT",
    "CSE",
    "CSP",
    "CZECH",
    "DANCE",
    "DATASCI",
    "DBLBASS",
    "DENT",
    "DENTHYG",
    "DERM",
    "DESCI",
    "DIGITAL",
    "DUTCH",
    "EARLYMUS",
    "EARTH",
    "EAS",
    "ECE",
    "ECON",
    "EDCURINS",
    "EDUC",
    "EEB",
    "EECS",
    "EER",
    "EHS",
    "ELI",
    "EMERGMED",
    "ENGLISH",
    "ENGR",
    "ENS",
    "ENSCEN",
    "ENTR",
    "ENVIRON",
    "EPID",
    "ES",
    "ESENG",
    "FAMMED",
    "FIN",
    "FINENG",
    "FLUTE",
    "FPIANO",
    "FRENCH",
    "FTVM",
    "GEOG",
    "GERMAN",
    "GREEK",
    "GREEKMOD",
    "GTBOOKS",
    "GUITAR",
    "HARP",
    "HARPSCH",
    "HBEHED",
    "HBHEQ",
    "HEBREW",
    "HISTART",
    "HISTORY",
    "HMP",
    "HONORS",
    "HS",
    "HUMGEN",
    "HYGDCE",
    "IMMUNO",
    "INSTHUM",
    "INTLRGN",
    "INTLSTD",
    "INTMED",
    "INTPERF",
    "INTPHARM",
    "IOE",
    "ISD",
    "ISLAM",
    "ITALIAN",
    "JAZZ",
    "JUDAIC",
    "KINESLGY",
    "KINSTUDY",
    "KRSTD",
    "LACS",
    "LADINO",
    "LATIN",
    "LATINOAM",
    "LAW",
    "LING",
    "LSWA",
    "MACROMOL",
    "MATH",
    "MATSCIE",
    "MBAN",
    "MCDB",
    "MECHENG",
    "MEDADM",
    "MEDCHEM",
    "MEDPREP",
    "MELANG",
    "MEMS",
    "MENAS",
    "MFG",
    "MICRBIOL",
    "MIDEAST",
    "MILSCI",
    "MKT",
    "MO",
    "MOVESCI",
    "MUSED",
    "MUSEUMS",
    "MUSIC",
    "MUSICOL",
    "MUSMETH",
    "MUSPERF",
    "MUSTHTRE",
    "NATIVEAM",
    "NAVARCH",
    "NAVSCI",
    "NERS",
    "NEURO",
    "NEUROL",
    "NEUROSCI",
    "NEUSURG",
    "NURS",
    "NUTR",
    "OBOE",
    "OBSTGYN",
    "OPERA",
    "OPHTH",
    "ORALHEAL",
    "ORGANLIT",
    "ORGSTUDY",
    "OTO",
    "PAT",
    "PATH",
    "PEDDENT",
    "PEDIAT",
    "PERCUSS",
    "PERSIAN",
    "PHARMACY",
    "PHARMSCI",
    "PHIL",
    "PHRMACOL",
    "PHYSED",
    "PHYSICS",
    "PHYSIOL",
    "PIANO",
    "PIANOLP",
    "PIBS",
    "PMR",
    "PNE",
    "POLISH",
    "POLSCI",
    "PORTUG",
    "PPE",
    "PROSTHOD",
    "PSYCH",
    "PSYCHIAT",
    "PUBHLTH",
    "PUBPOL",
    "QMSS",
    "RACKHAM",
    "RADONCO",
    "RAV",
    "RCARTS",
    "RCASL",
    "RCCORE",
    "RCCWLIT",
    "RCDRAMA",
    "RCHUMS",
    "RCIDIV",
    "RCLANG",
    "RCMUSIC",
    "RCNSCI",
    "RCSID",
    "RCSTP",
    "REEES",
    "RELIGION",
    "RESTORA",
    "ROB",
    "ROMLANG",
    "ROMLING",
    "RUSSIAN",
    "SACREDMU",
    "SCAND",
    "SEAS",
    "SI",
    "SIADS",
    "SLAVIC",
    "SM",
    "SOC",
    "SPACE",
    "SPANISH",
    "STATS",
    "STDABRD",
    "STRATEGY",
    "STS",
    "SURGERY",
    "SW",
    "TCHNCLCM",
    "TCS",
    "THEORY",
    "THTREMUS",
    "TO",
    "TROMBONE",
    "TURKISH",
    "UARTS",
    "UC",
    "UKR",
    "UROLOGY",
    "URP",
    "UT",
    "VIOLA",
    "VIOLIN",
    "VOICE",
    "VOICELIT",
    "WELLNESS",
    "WGS",
    "WMBA",
    "WRITING",
    "YIDDISH",
  ];
  const creditOptions = ["1", "2", "3", "4", "5+"];
  const distOptions = [
    "Bachelor of Science",
    "Creative Expression (CE)",
    "Experiential",
    "First Year Writing (FYWR)",
    "Humanities (HU)",
    "Independent Study",
    "Interdisciplinary (ID)",
    "Language",
    "Math &amp; Symbolic Analysis (MSA)",
    "Natural Sciences (NS)",
    "Quantitative Reasoning 1 (QR/1)",
    "Quantitative Reasoning 2 (QR/2)",
    "Race &amp; Ethnicity (R&amp;E)",
    "Social Sciences (SS)",
  ];
  const [showOnboardingPopup, setShowOnboardingPopup] = useState(
    searchParams.get("new") === "true"
  );
  const [loading, setLoading] = useState(false);
  const [premiumUser, setPremiumUser] = useState("expired");

  const premiumFilters = [
    "Career Relevance",
    "Likely to be Available",
    "Best with Friends",
    "Major Requirement",
    "Minor Requirement",
  ];

  const togglePremiumFilter = (filter) => {
    setSelectedPremiumFilters((prevSelected) =>
      prevSelected.includes(filter)
        ? prevSelected.filter((t) => t !== filter)
        : [...prevSelected, filter]
    );
  };
  //TODO: onclick = togglePremiumFilter() is user is premium user

  const toggleFilter = (filter) => {
    setSelectedFilters(
      (prev) =>
        prev.includes(filter)
          ? prev.filter((item) => item !== filter) // Deselect
          : [...prev, filter] // Select
    );
  };
  const handleClose = (e) => {
    e.preventDefault();
    setShowOnboardingPopup(false);
  };

  const togglePremiumFilterPopup = (filter) => {
    setShowPremiumPopup(true);
  };

  const handleSearch = async () => {
    if (user) {
      try {
        setLoading(true);
        const token = await user.getIdToken(); //token refetch
        const response = await axios.post(
          "/api/search",
          {
            search_string: search,
            filters: filters,
          },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`, //using refetched token
            },
          }
        );
        setLoading(false);
        setCurrData(response.data.results);
        setFilteredCourses(response.data.results);
      } catch (error) {
        setLoading(false);
        console.error("Error fetching search results:", error);
      }
    }
  };

  useEffect(() => {
    handleSearch();
  }, [filters, user]);

  useEffect(() => {
    axios
      .get("/api/check-premium-user", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setPremiumUser(response.data.premium);
        console.log(response.data.premium);
      })
      .catch((err) => console.error(err));
  }, []);

  const checkValidCredit = (item, credits) => {
    var ret_value = true;
    if (credits.includes(item.credit_hours)) {
      ret_value = false;
    }
    if (item.credit_hours.length > 1 && item.credit_hours.charAt(1) == "-") {
      ret_value = false;
      for (let i = item.credit_hours.charAt(0) - "0"; i <= 4; i++) {
        if (!credits.includes(i + "")) {
          ret_value = true;
          break;
        }
      }
      if (item.credit_hours.charAt(2) - "0" >= 5 && !credits.includes("5+")) {
        ret_value = true;
      }
    } else if (credits.includes("5+") && item.credit_hours - "0" > 4) {
      ret_value = false;
    }
    return ret_value;
  };

  useMemo(() => {
    // sort data
    // use user major and minors to sort those requirements
    var temp_data = currData;
    if (selectedCredits.length > 0) {
      const not_selected = creditOptions.filter(
        (item) => !selectedCredits.includes(item)
      );
      temp_data = temp_data.filter((item) =>
        checkValidCredit(item, not_selected)
      );
    }
    if (selectedSubjects.length > 0) {
      temp_data = temp_data.filter((item) =>
        selectedSubjects.includes(item.class_topic)
      );
    }
    if (selectedRequirement.length > 0) {
      temp_data = temp_data.filter((item) =>
        selectedRequirement.includes(item.req_name)
      );
    }
    if (selectedPremiumFilters.includes("Career Relevance")) {
      temp_data = temp_data.filter((item) => item.career == true);
    }
    if (selectedPremiumFilters.includes("Likely to be Available")) {
      temp_data = temp_data.filter((item) => item.num_saves < 5);
    }
    if (selectedPremiumFilters.includes("Best with Friends")) {
      temp_data = temp_data.filter((item) => item.friends == true);
    }
    if (selectedPremiumFilters.includes("Major Requirement")) {
      temp_data = temp_data.filter((item) => item.major == true);
    }
    if (selectedPremiumFilters.includes("Minor Requirement")) {
    }
    setFilteredCourses(temp_data);
  }, [
    selectedCredits,
    selectedSubjects,
    selectedRequirement,
    selectedPremiumFilters,
  ]);

  useMemo(() => {
    if (sortOption == "Sort") {
      setFilteredCourses(
        [...filteredCourses].sort((a, b) => b.percent_match - a.percent_match)
      );
    } else if (sortOption == "Rating") {
      setFilteredCourses(
        [...filteredCourses].sort((a, b) => b.rating - a.rating)
      );
    } else if (sortOption == "Popularity") {
      setFilteredCourses(
        [...filteredCourses].sort((a, b) => b.num_ratings - a.num_ratings)
      );
    }
  }, [sortOption]);

  // Example placeholder image
  const profImg =
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1R945WJ8P9hrDKd9WcXf0wmYbj4LodxpiwQ&s";

  // Called on Enter key in search input
  function handleEnterKey(e) {
    if (e.key === "Enter") {
      handleSearch();
      // Optionally do something here—SWR will already re-fetch whenever
      // `search` changes, so you might not need an explicit call.
    }
  }

  return (
    <div>
      {showOnboardingPopup && (
        <div className="onboarding-overlay">
          <OnboardingWrapper handleClose={handleClose} />
        </div>
      )}
      <div className={`main-grid ${showOnboardingPopup ? "disabled" : ""}`}>
        {/* <div className='sidebar'> */}
        <Link
          href="/platform"
          // style={{width: "100%", display: "flex", flexDirection: "row", justifyContent: "center"}}
          className="sidebar"
        >
          <Image
            src="/images/full-logo-white.png"
            className="collage-header"
            onClick={() => {
              router.push("/platform");
            }}
          />
        </Link>
        {/* </div> */}

        {/* MOBILE TOP-BAR */}
        {pathname === "/platform" && (
          <div className="mobile-topbar">
            <img src={profImg} alt="Profile" className="mobile-profile-pic" />

            <TextInput
              styles={{
                input: { backgroundColor: "#E4E4E4" },
                section: { color: "black" },
                // root: { width: '100%' },
              }}
              onKeyDown={handleEnterKey}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              leftSection={
                <IconSearch style={{ width: rem(16), height: rem(16) }} />
              }
              radius="xl"
              placeholder="Search..."
            />

            <Popover
              width={300}
              opened={mobileOpened}
              closeOnClickOutside={false}
              closeOnEscape={false}
              onClose={() => setMobileOpened(false)}
              trapFocus
              position="bottom"
              withArrow
              shadow="md"
            >
              <Popover.Target>
                <Button
                  styles={{
                    root: {
                      color: "#242424",
                      fontWeight: "normal",
                      width: "90px",
                    },
                  }}
                  variant="filled"
                  color="#E4E4E4"
                  radius="xl"
                  onClick={() => {
                    if (!mobileOpened) {
                      setMobileOpened(true);
                    } else {
                      setMobileOpened(false);
                      setValue(filters);
                    }
                  }}
                  leftSection={
                    <IconAdjustmentsHorizontal
                      style={{ width: rem(16), height: rem(16) }}
                    />
                  }
                  rightSection={
                    opened ? (
                      <IconChevronUp size={14} />
                    ) : (
                      <IconChevronDown size={14} />
                    )
                  }
                />
              </Popover.Target>
              <Popover.Dropdown
                styles={{
                  dropdown: { color: "black", backgroundColor: "white" },
                }}
                radius="md"
              >
                <div className="filters-footer">
                  <div className="confirm-button">
                    <Button
                      styles={{ root: { color: "black" } }}
                      variant="filled"
                      color="#D9D9D9"
                      radius="xl"
                      onClick={() => {
                        setFilters(value);
                        setMobileOpened(false);
                      }}
                      size="xs"
                    >
                      Confirm
                    </Button>
                  </div>
                  <div className="cancel-button">
                    <Button
                      styles={{ root: { color: "black" } }}
                      variant="filled"
                      color="#D9D9D9"
                      radius="xl"
                      onClick={() => {
                        setValue([]);
                      }}
                      size="xs"
                    >
                      Clear All
                    </Button>
                  </div>
                </div>
              </Popover.Dropdown>
            </Popover>
          </div>
        )}

        {/* DESKTOP NAVBAR */}
        <div className="navbar">
          <Group grow justify="space-between" style={{ width: "100%" }}>
            {pathname === "/platform" && (
              <>
                <TextInput
                  styles={{
                    input: { backgroundColor: "#E4E4E4" },
                    section: { color: "black" },
                    root: {
                      width: "40%",
                      minWidth: "10vw",
                      marginLeft: "30px",
                    },
                  }}
                  onKeyDown={handleEnterKey}
                  value={search}
                  onChange={(e) => setSearch(e.currentTarget.value)}
                  leftSection={
                    <IconSearch style={{ width: rem(16), height: rem(16) }} />
                  }
                  // rightSection={<button style={{background: "none", border: "none", padding: "0", cursor: "pointer", display: "flex", alignItems: "center"}} onClick={(e) => {setSearch(''); handleSearch();}}>
                  //     <IconX/>
                  //   </button>
                  // }

                  radius="xl"
                  placeholder="Search for a course, professor, subject, etc."
                />
              </>
            )}
            <Group
              gap="xs"
              justify="right"
              wrap="nowrap"
              style={{ marginRight: "10px" }}
            >
              <Link
                href="/platform"
                className={`nav-link ${
                  pathname === "/platform" ? "active explore" : ""
                }`}
              >
                Explore
              </Link>
              <Link
                href="/platform/network"
                className={`nav-link ${
                  pathname.startsWith("/platform/network")
                    ? "active network"
                    : ""
                }`}
              >
                Network
              </Link>
              <Link
                href="/platform/activity"
                className={`nav-link ${
                  pathname.startsWith("/platform/activity")
                    ? "active activity"
                    : ""
                }`}
              >
                Activity
              </Link>
              <Link
                href="/platform/mentor"
                className={`nav-link ${
                  pathname.startsWith("/platform/mentor") ? "active mentor" : ""
                }`}
              >
                Mentor
              </Link>
              <Link
                href="/platform/profile/my-profile"
                className={`nav-link ${
                  pathname.startsWith("/platform/profile/my-profile")
                    ? "active profile"
                    : ""
                }`}
              >
                Profile
              </Link>
              {/* <Link href='/platform/settings' style={{ display: 'flex', alignItems: 'center' }}>
                <IconSettings
                  className={`${
                    pathname.startsWith('/platform/settings') ? 'active settings' : 'settings'
                  }`}
                />
              </Link> */}
            </Group>
          </Group>
        </div>
        {/* MOBILE FOOTER */}
        <div className="mobile-footer">
          <Link
            href="/platform"
            className={`nav-link ${
              pathname === "/platform" ? "active explore" : ""
            }`}
          >
            Explore
          </Link>
          <Link
            href="/platform/network"
            className={`nav-link ${
              pathname.startsWith("/platform/network") ? "active network" : ""
            }`}
          >
            Network
          </Link>
          <Link
            href="/platform/messages"
            className={`nav-link ${
              pathname.startsWith("/platform/messages") ? "active messages" : ""
            }`}
          >
            Activity
          </Link>
          <Link
            href="/platform/profile/my-profile"
            className={`nav-link ${
              pathname.startsWith("/platform/profile/my-profile")
                ? "active profile"
                : ""
            }`}
          >
            Profile
          </Link>
        </div>

        {/* Renders the search results (already fetched & cached via SWR) */}
        {pathname === "/platform" && (
          <>
            {/* {showPremiumPopup && <PremiumFeaturePopup onClose={() => setShowPremiumPopup(false)} />} */}
            <div className="right-col explore-header">
              <div style={{ marginLeft: "30px" }}>
                <Title order={1}>Explore Courses</Title>
                <p>
                  Take a look at courses that have been popular with your peers!
                </p>
                <br />
                <p>
                  <b>Filter by:</b>
                </p>
                <div className="filters" style={{ marginLeft: "0px" }}>
                  <FilterDropdown
                    title="Credits"
                    options={creditOptions} // TODO: Hardcoded values
                    selectedFilters={selectedCredits}
                    setSelectedFilters={setSelectedCredits}
                  />

                  <FilterDropdown
                    title="Subject"
                    options={subjectOptions} // TODO: Hardcoded values
                    selectedFilters={selectedSubjects}
                    setSelectedFilters={setSelectedSubjects}
                  />

                  <button
                    className={
                      selectedFilters.includes("Light Workload")
                        ? "selected"
                        : ""
                    }
                    onClick={() => toggleFilter("Light Workload")}
                  >
                    Light Workload
                  </button>

                  <FilterDropdown
                    title="Distribution Requirement"
                    options={distOptions} // TODO: Hardcoded values
                    selectedFilters={selectedRequirement}
                    setSelectedFilters={setSelectedRequirement}
                  />

                  <SortDropdown setSortOption={setSortOption} />
                </div>
                {
                  premiumUser === "active" && (
                    <div className="explore-premium-filters">
                      {premiumFilters.map((filter) => (
                        <button
                          key={filter}
                          className={`explore-premium-button ${
                            selectedPremiumFilters.includes(filter)
                              ? "selected"
                              : ""
                          }`}
                          onClick={() => togglePremiumFilter(filter)}
                        >
                          {filter}
                        </button>
                      ))}
                    </div>
                  )
                  // :
                  // <div className="explore-premium-filters">
                  //   {premiumFilters.map((filter) => (
                  //     <button
                  //       key={filter}
                  //       className={`explore-premium-button`}
                  //       onClick={() => setShowPremiumPopup(true)}
                  //     >
                  //       {filter}
                  //     </button>
                  //   ))}
                  // </div>
                }
              </div>
            </div>
            <Catalog currData={filteredCourses} loading={loading} />
            {/* <LoadingIcon /> */}
          </>
        )}
      </div>
    </div>
  );
}
