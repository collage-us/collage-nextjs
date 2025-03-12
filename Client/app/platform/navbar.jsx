'use client';

import React, { useState, lazy } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import axios from 'axios';
import useSWR from 'swr';          // <-- SWR import
import { useAuth } from '@/components/auth-provider';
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
} from '@mantine/core';
import {
  IconSearch,
  IconChevronDown,
  IconChevronUp,
  IconAdjustmentsHorizontal,
  IconSettings,
} from '@tabler/icons-react';
import '@mantine/core/styles/Button.css';
import './navbar.css';
import Catalog from './catalog';
import OnboardingWrapper from "./(onboarding)/onboarding-wrapper";

const SortDropdown = lazy(() => import("./sort-dropdown"));
const FilterDropdown = lazy(() => import("./filter-dropdown"));
const PremiumFeaturePopup = lazy(() => import("./(premium-popup)/premium-popup"));

// --- SWR Fetchers ---
async function filtersFetcher([url, token]) {
  if (!url || !token) return [];

  const response = await axios.post(
    url,
    { Filter: 'Filtering' },
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
}

async function searchFetcher([url, token, searchString, filters]) {
  if (!url || !token) return { results: [] };

  const response = await axios.post(
    url,
    {
      search_string: searchString,
      filters,
    },
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
}


export default function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const searchParams = useSearchParams();

  // Local states for search UI
  const [search, setSearch] = useState('');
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
  const [showOnboardingPopup, setShowOnboardingPopup] = useState(searchParams.get("new") === "true");

  const premiumFilters = [
    "Career Relevance",
    "Likely to be Available",
    "Light Workload",
    "Best with Friends",
    "Interesting",
    "Fun",
    "Don’t Take"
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
    setSelectedFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((item) => item !== filter) // Deselect
        : [...prev, filter] // Select
    );
  };

  const handleClose = (e) => {
    e.preventDefault()
    setShowOnboardingPopup(false);
  };

  const togglePremiumFilterPopup = (filter) => {
    setShowPremiumPopup(true); 
  };

  // --- SWR for Filters ---
  const {
    data: swrFilters,        // The fetched filters
    error: filtersError,
    isLoading: filtersLoading,
  } = useSWR(
    // Key: only fetch if user is present
    user ? ['/api/filters', user.accessToken] : null,
    filtersFetcher
  );

  // We'll store them in a local variable (or you could store them in state if needed):
  const fetchedFilters = swrFilters || [];

  // --- SWR for Search ---
  const {
    data: searchData,        // The fetched search results
    error: searchError,
    isLoading: searchLoading,
  } = useSWR(
    // Key: only fetch if user is present
    user ? ['/api/search', user.accessToken, search, filters] : null,
    searchFetcher
  );

  // If the search endpoint returns { results: [...] }, we can destructure that:
  const currData = searchData?.results || [];

  // Example placeholder image
  const profImg =
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1R945WJ8P9hrDKd9WcXf0wmYbj4LodxpiwQ&s';

  // Called on Enter key in search input
  function handleEnterKey(e) {
    if (e.key === 'Enter') {
      // Optionally do something here—SWR will already re-fetch whenever
      // `search` changes, so you might not need an explicit call.
      // console.log('Enter pressed, searching...');
    }
  }

  return (
    <div>
      {showOnboardingPopup && 
        <div className="onboarding-overlay">
          <OnboardingWrapper handleClose={handleClose}/>
        </div>
      }
      <div className={`main-grid ${showOnboardingPopup ? "disabled" : ""}`}>
        <div className='sidebar'>
          <Image src='/images/full-logo-white.png' className='collage-header' />
        </div>

        {/* MOBILE TOP-BAR */}
        {pathname === '/platform' && (
          <div className='mobile-topbar'>
            <img src={profImg} alt='Profile' className='mobile-profile-pic' />

            <TextInput
              styles={{
                input: { backgroundColor: '#E4E4E4' },
                section: { color: 'black' },
                // root: { width: '100%' },
              }}
              onKeyDown={handleEnterKey}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              leftSection={<IconSearch style={{ width: rem(16), height: rem(16) }} />}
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
                      color: '#242424',
                      fontWeight: 'normal',
                      width: '90px',
                    },
                  }}
                  variant='filled'
                  color='#E4E4E4'
                  radius='xl'
                  onClick={() => {
                    if (!mobileOpened) {
                      setMobileOpened(true);
                    } else {
                      setMobileOpened(false);
                      setValue(filters);
                    }
                  }}
                  leftSection={<IconAdjustmentsHorizontal style={{ width: rem(16), height: rem(16) }} />}
                  rightSection={opened ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />}
                />
              </Popover.Target>
              <Popover.Dropdown
                styles={{
                  dropdown: { color: 'black', backgroundColor: 'white' },
                }}
                radius='md'
              >
                {/* Check if filters are loading or error */}
                {filtersLoading && <Text>Loading filters...</Text>}
                {filtersError && <Text color='red'>Error loading filters!</Text>}

                <CheckboxGroup value={value} onChange={setValue}>
                  {fetchedFilters.map((category) => (
                    <div key={category.category}>
                      <Text ta='center'>{category.category}</Text>
                      <div className='filter-borders'>
                        <ScrollArea h={200} offsetScrollbars>
                          {category.filters.map((f) => (
                            <Checkbox
                              key={f.filter_name}
                              value={f.filter_name}
                              label={f.filter_value}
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
                      styles={{ root: { color: 'black' } }}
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
                      styles={{ root: { color: 'black' } }}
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

        {/* DESKTOP NAVBAR */}
        <div className='navbar'>
          <Group grow justify='space-between' style={{ width: '100%' }}>
            {pathname === '/platform' && (
              <>
                <TextInput
                  styles={{
                    input: { backgroundColor: '#E4E4E4' },
                    section: { color: 'black' },
                    root: { width: '40%', minWidth: '10vw', marginLeft: '30px' },
                  }}
                  onKeyDown={handleEnterKey}
                  value={search}
                  onChange={(e) => setSearch(e.currentTarget.value)}
                  leftSection={<IconSearch style={{ width: rem(16), height: rem(16) }} />}
                  radius='xl'
                  placeholder='Search for a course, professor, subject, etc.'
                />
              </>
            )}
            <Group
              gap='xs'
              justify='right'
              wrap="nowrap"
              style={{ marginRight: '10px' }}
            >
              <Link
                href='/platform'
                className={`nav-link ${pathname === '/platform' ? 'active explore' : ''}`}
              >
                Explore
              </Link>
              <Link
                href='/platform/network'
                className={`nav-link ${
                  pathname.startsWith('/platform/network') ? 'active network' : ''
                }`}
              >
                Network
              </Link>
              <Link
                href='/platform/activity'
                className={`nav-link ${
                  pathname.startsWith('/platform/activity') ? 'active activity' : ''
                }`}
              >
                Activity
              </Link>
              <Link
                href='/platform/alumni-mentor'
                className={`nav-link ${pathname.startsWith('/platform/alumni-mentor') ? 'active mentor' : ''}`}
              >
                Mentor
              </Link>
              <Link
                href='/platform/profile/my-profile'
                className={`nav-link ${
                  pathname.startsWith('/platform/profile/my-profile') ? 'active profile' : ''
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
        <div className='mobile-footer'>
          <Link
            href='/platform'
            className={`nav-link ${pathname === '/platform' ? 'active explore' : ''}`}
          >
            Explore
          </Link>
          <Link
            href='/platform/network'
            className={`nav-link ${
              pathname.startsWith('/platform/network') ? 'active network' : ''
            }`}
          >
            Network
          </Link>
          <Link
            href='/platform/messages'
            className={`nav-link ${
              pathname.startsWith('/platform/messages') ? 'active messages' : ''
            }`}
          >
            Activity
          </Link>
          <Link
            href='/platform/profile/my-profile'
            className={`nav-link ${
              pathname.startsWith('/platform/profile/my-profile') ? 'active profile' : ''
            }`}
          >
            Profile
          </Link>
        </div>

        {/* Renders the search results (already fetched & cached via SWR) */}
        {pathname === '/platform' && <>
          {showPremiumPopup && <PremiumFeaturePopup onClose={() => setShowPremiumPopup(false)} />}
            <div className='right-col explore-header'>
              <div style={{ marginLeft: "30px" }}>
                <Title order={1}>Explore Courses</Title>
                <p>Take a look at courses that have been popular with your peers!</p>
                <br />
                <p><b>Filter by:</b></p>
                <div className="filters" style={{ marginLeft: "0px" }}>
                  <FilterDropdown
                    title="Credits"
                    options={["1", "2", "3", "4", "4+"]}  // TODO: Hardcoded values
                    selectedFilters={selectedCredits}
                    setSelectedFilters={setSelectedCredits}
                  />

                  <FilterDropdown
                    title="Subject"
                    options={["AAS", "AERO", "ALA", "AMAS", "AMCULT"]} // TODO: Hardcoded values
                    selectedFilters={selectedSubjects}
                    setSelectedFilters={setSelectedSubjects}
                  />

                  <button
                    className={selectedFilters.includes("Major Requirement") ? "selected" : ""}
                    onClick={() => toggleFilter("Major Requirement")}
                  >
                    Major Requirement
                  </button>

                  <button
                    className={selectedFilters.includes("Minor Requirement") ? "selected" : ""}
                    onClick={() => toggleFilter("Minor Requirement")}
                  >
                    Minor Requirement
                  </button>
                  
                  <FilterDropdown
                    title="Distribution Requirement"
                    options={["Natural Science", "Race & Ethnicity", "Social Science", "Humanities"]} // TODO: Hardcoded values
                    selectedFilters={selectedRequirement}
                    setSelectedFilters={setSelectedRequirement}
                  />

                  <SortDropdown setSortOption={setSortOption} />
                </div>

                <div className="explore-premium-filters">
                  {premiumFilters.map((filter) => (
                    <button
                      key={filter}
                      className={`explore-premium-button ${selectedPremiumFilters.includes(filter) ? "selected" : ""}`}
                      onClick={() => togglePremiumFilter(filter)}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
          </div>
          <Catalog currData={currData} />
        </>}
      </div>
    </div>
  );
}
