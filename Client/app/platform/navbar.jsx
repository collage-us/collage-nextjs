'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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

  // Local states for search UI
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState([]);
  const [value, setValue] = useState([]); // used for temporary filter UI
  const [opened, setOpened] = useState(false);
  const [mobileOpened, setMobileOpened] = useState(false);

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
    <div className='main-grid'>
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
                        color: '#242424',
                        fontWeight: 'normal',
                        padding: '0'
                      },
                    }}
                    variant='filled'
                    color='#E4E4E4'
                    radius='xl'
                    onClick={() => {
                      if (!opened) {
                        setOpened(true);
                      } else {
                        setOpened(false);
                        setValue(filters);
                      }
                    }}
                    rightSection={
                      opened ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />
                    }
                  >
                    <IconAdjustmentsHorizontal style={{ width: rem(16), height: rem(16) }} />
                  </Button>
                </Popover.Target>
                <Popover.Dropdown
                  styles={{
                    dropdown: { color: 'black', backgroundColor: 'white' },
                  }}
                  radius='md'
                >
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
                          setOpened(false);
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
      {pathname === '/platform' && <Catalog currData={currData} />}
    </div>
  );
}
