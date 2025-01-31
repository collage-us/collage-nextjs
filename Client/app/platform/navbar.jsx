'use client'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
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
    Image } from "@mantine/core";
import "@mantine/core/styles/Button.css";
import {
    IconSearch,
    IconChevronDown,
    IconChevronUp,
    IconAdjustmentsHorizontal,
  } from "@tabler/icons-react";
import Cookies from "js-cookie";
import axios from "axios";
import Sidebar from "./sidebar";
import "./navbar.css";
import Router from 'next/router';
import { auth, provider } from "@/components/firebase-client";


export default function navbar() {
  //pass in a state to navbar that reflects the page being selected
  //also pass in search query and filters to navbar
  const searchIcon = <IconSearch style={{ width: rem(16), height: rem(16) }} />;
  const filterIcon = (
    <IconAdjustmentsHorizontal style={{ width: rem(16), height: rem(16) }} />
  );
  const [opened, setOpened] = useState(false);
  const [mobileOpened, setMobileOpened] = useState(false);
  const [value, setValue] = useState([]);
  const [filters, setFilters] = useState([]);
  const [search, setSearch] = useState("");
  const [currData, setCurrData] = useState([]);
  const [fetchedFilters, setFetchedFilters] = useState([]);
  // const [profImg, setProfImg] = useState("");
  const profImg = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1R945WJ8P9hrDKd9WcXf0wmYbj4LodxpiwQ&s";
  const router = useRouter();

  // function checkCookie() {
  //   var myCookie = Cookies.get("access_token");
  //   if (myCookie == null) {
  //     router.push("/");
  //   }
  // }

  const fetchFilters = async () => {
    try {
      const idToken = await auth.currentUser.getIdToken()
      const response = await axios.post(
        "/api/filters",
        {
          "Filter": "Filtering"
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${idToken}`,
          },
        }
      );
      setFetchedFilters(response.data);
    } catch (error) {
      console.error("Error fetching filters:", error);
    }
  };

  const handleSearch = async () => {
    try {
      const idToken = await auth.currentUser.getIdToken()
      const response = await axios.post(
        "/api/search",
        {
          search_string: search,
          filters: filters,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${idToken}`,
          },
        }
      );
      setCurrData(response.data.results);
    } catch (error) {
      console.error("Error fetching search results:", error);
    }
  };

  // checkCookie();

  useEffect(() => {
    handleSearch();
  }, [filters]);

  useEffect(() => {
    fetchFilters();
  }, []);

  // useEffect(() => {
  //   if (currPage === "Explore") {
  //     axios
  //       .get(`/api/get-prof-pic`, {
  //         headers: {
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${Cookies.get("access_token")}`,
  //         },
  //         withCredentials: true,
  //       })
  //       .then((response) => setProfImg(response.data["profile_img_url"]))
  //       .catch((err) => console.error(err));
  //   }
  // }, []);

  return (
    <div className='main-grid'>
      <div className='sidebar'>
        <Image src="./images/full-logo.png" className='collage-header' />
      </div>
      {/* -------------------------------------------- */}
      {/* MOBILE TOP-BAR: profile pic, search, filters */}
      {/* -------------------------------------------- */}
      {usePathname() === "/platform" && (
        <div className='mobile-topbar'>
          {/* Example placeholder image or user profile pic */}
          <img src={profImg} alt='Profile' className='mobile-profile-pic' />

          <TextInput
            styles={{
              input: { backgroundColor: "#E4E4E4" },
              section: { color: "black" },
              root: { width: "100%" },
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            leftSection={searchIcon}
            radius='xl'
            placeholder='Search...'
          />
          <Popover
            width={300}
            opened={mobileOpened}
            closeOnClickOutside={false}
            closeOnEscape={false}
            onClose={() => setMobileOpened(false)}
            trapFocus
            position='bottom'
            withArrow
            shadow='md'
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
                autoContrast='false'
                variant='filled'
                color='#E4E4E4'
                radius='xl'
                onClick={() => {
                  if (mobileOpened === false) {
                    setMobileOpened(true);
                  } else {
                    setMobileOpened(false);
                    setValue(filters);
                  }
                }}
                leftSection={filterIcon}
                rightSection={
                  opened ? (
                    <IconChevronUp size={14} />
                  ) : (
                    <IconChevronDown size={14} />
                  )
                }
              ></Button>
            </Popover.Target>
            <Popover.Dropdown
              styles={{
                dropdown: { color: "black", backgroundColor: "white" },
              }}
              radius='md'
            >
              <CheckboxGroup value={value} onChange={setValue}>
                {fetchedFilters.map((category) => (
                  <div key={category.category}>
                    <Text ta='center'>{category.category}</Text>
                    <div className='filter-borders'>
                      <ScrollArea h={200} offsetScrollbars>
                        {category.filters.map((filter) => (
                          <Checkbox
                            key={filter.filter_name}
                            value={filter.filter_name}
                            label={filter.filter_value}
                          />
                        ))}
                      </ScrollArea>
                    </div>
                  </div>
                ))}
              </CheckboxGroup>
              <div className='filters-footer'>
                <div className='confirm-button'>
                  <Button
                    styles={{ root: { color: "black" } }}
                    autoContrast='false'
                    variant='filled'
                    color='#D9D9D9'
                    radius='xl'
                    onClick={() => {
                      setFilters(value);
                      setMobileOpened(false);
                    }}
                    size='xs'
                  >
                    Confirm
                  </Button>
                </div>
                <div className='cancel-button'>
                  <Button
                    styles={{ root: { color: "black" } }}
                    autoContrast='false'
                    variant='filled'
                    color='#D9D9D9'
                    radius='xl'
                    onClick={() => {
                      setValue([]);
                    }}
                    size='xs'
                  >
                    Clear All
                  </Button>
                </div>
              </div>
            </Popover.Dropdown>
          </Popover>
          </div>
      )}
      {/* ------------------------------------------------- */}
      {/* DESKTOP NAVBAR: remains at the top-right as before */}
      {/* ------------------------------------------------- */}
      <div className='navbar'>
        <Group grow justify='space-between' style={{ width: "100%" }}>
          {usePathname() === "/platform" && (
            <>
              <TextInput
                styles={{
                  input: { backgroundColor: "#E4E4E4" },
                  section: { color: "black" },
                  root: { width: "90%", marginLeft: "30px" },
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                  }
                }}
                value={search}
                onChange={(e) => setSearch(e.currentTarget.value)}
                leftSection={searchIcon}
                radius='xl'
                placeholder='Search for a course, professor, subject, etc.'
              />
              <Popover
                width={300}
                opened={opened}
                closeOnClickOutside={false}
                closeOnEscape={false}
                onClose={() => setOpened(false)}
                trapFocus
                position='bottom'
                withArrow
                shadow='md'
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
                    autoContrast='false'
                    variant='filled'
                    color='#E4E4E4'
                    radius='xl'
                    onClick={() => {
                      if (opened === false) {
                        setOpened(true);
                      } else {
                        setOpened(false);
                        setValue(filters);
                      }
                    }}
                    rightSection={
                      opened ? (
                        <IconChevronUp size={14} />
                      ) : (
                        <IconChevronDown size={14} />
                      )
                    }
                  >
                    All filters
                  </Button>
                </Popover.Target>
                <Popover.Dropdown
                  styles={{
                    dropdown: { color: "black", backgroundColor: "white" },
                  }}
                  radius='md'
                >
                  <CheckboxGroup value={value} onChange={setValue}>
                    {fetchedFilters.map((category) => (
                      <div key={category.category}>
                        <Text ta='center'>{category.category}</Text>
                        <div className='filter-borders'>
                          <ScrollArea h={200} offsetScrollbars>
                            {category.filters.map((filter) => (
                              <Checkbox
                                key={filter.filter_name}
                                value={filter.filter_name}
                                label={filter.filter_value}
                              />
                            ))}
                          </ScrollArea>
                        </div>
                      </div>
                    ))}
                  </CheckboxGroup>
                  <div className='filters-footer'>
                    <div className='confirm-button'>
                      <Button
                        styles={{ root: { color: "black" } }}
                        autoContrast='false'
                        variant='filled'
                        color='#D9D9D9'
                        radius='xl'
                        onClick={() => {
                          setFilters(value);
                          setOpened(false);
                        }}
                        size='xs'
                      >
                        Confirm
                      </Button>
                    </div>
                    <div className='cancel-button'>
                      <Button
                        styles={{ root: { color: "black" } }}
                        autoContrast='false'
                        variant='filled'
                        color='#D9D9D9'
                        radius='xl'
                        onClick={() => {
                          setValue([]);
                        }}
                        size='xs'
                      >
                        Clear All
                      </Button>
                    </div>
                  </div>
                </Popover.Dropdown>
              </Popover>
            </>
          )}
          <Group
            gap='xs'
            justify='right'
            style={{ marginRight: "10px", width: "30%" }}
          >
            <Link
              href = "/platform"
              className={`nav-link ${usePathname() === "/platform" ? "active explore" : ""}`}
            >
              Explore
            </Link>
            <Link
              href = "/network"
              className={`nav-link ${usePathname().startsWith("/platform/network") ? "active network" : ""}`}
            >
              Network
            </Link>
            <Link
              href = "/messages"
              className={`nav-link ${usePathname().startsWith("/platform/messages") ? "active messages" : ""}`}
            >
              Activity
            </Link>
            <Link
              href = "my-profile"
              className={`nav-link ${usePathname().startsWith("/platform/my-profile") ? "active profile" : ""}`}
            >
              My Profile
            </Link>
          </Group>
        </Group>
      </div>

      {/* --------------------------------------- */}
      {/* MOBILE FOOTER: fixed links at the bottom */}
      {/* --------------------------------------- */}
      <div className='mobile-footer'>
        <Link
          href = "/platform"
          className={`nav-link ${usePathname() === "/platform" ? "active explore" : ""}`}
        >
          Explore
        </Link>
        <Link
          href = "/network"
          className={`nav-link ${usePathname() === "/network" ? "active network" : ""}`}
        >
          Network
        </Link>
        <Link
          href = "/messages"
          className={`nav-link ${usePathname() === "/messages" ? "active messages" : ""}`}
        >
          Activity
        </Link>
        <Link
          href = "my-profile"
          className={`nav-link ${usePathname() === "/my-profile" ? "active profile" : ""}`}
        >
          My Profile
        </Link>
      </div>
    </div>
    // <>
    //   {width >= 768 && (
    //     <div className='left-col'>
    //       <Sidebar />
    //     </div>
    //   )}
    // </>
  )
}
