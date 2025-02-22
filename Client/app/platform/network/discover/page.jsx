'use client';

import React from 'react';
import axios from 'axios';
import useSWR from 'swr';
import { useAuth } from '@/components/auth-provider';
import List from '../list';

// --- SWR fetcher for /api/discover ---
async function discoverFetcher([url, token]) {
  if (!url || !token) return [];
  const response = await axios.get(url, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data; // e.g. an array of users to discover
}

export default function DiscoverPage() {
  const { user } = useAuth();

  // 1) Use SWR to fetch discover data
  const {
    data: discover = [],
    error,
    isLoading,
    mutate,
  } = useSWR(
    user ? ['/api/discover', user.accessToken] : null,
    discoverFetcher
  );

  // 2) Handle connect request
  const handleConnect = async (connectionId) => {
    const previousDiscover = mutate((prevDiscover) => {
      if (!prevDiscover) return [];
      return prevDiscover.filter((u) => u.id !== connectionId);
    }, false);

    try {
      const payload = { follow_id: connectionId };
      await axios.post('/api/follow', payload, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.accessToken}`,
        },
      });

      // 3) **Force a re-fetch** from the server to get the freshest data
      await mutate(); 
    } catch (err) {
      console.error(err);
      mutate(previousDiscover, false);
    }
  };

  if (isLoading) {
    return <div>Loading discover list...</div>;
  }
  if (error) {
    return <div style={{ color: 'red' }}>Error loading discover list!</div>;
  }

  return (
    <div>
      <List
        userList={discover}
        search={true}
        buttonText1="Request"
        handleButton1={handleConnect}
        headerText="Discover other Collagers"
        subText="Find meaningful connections based on your followers and interests"
        searchText="Search Collagers"
      />
    </div>
  );
}
