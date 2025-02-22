'use client';

import React from 'react';
import axios from 'axios';
import useSWR from 'swr';
import { useAuth } from '@/components/auth-provider';
import List from '../list';

// --- SWR fetcher for /api/connections ---
async function connectionsFetcher([url, token]) {
  if (!url || !token) return [];
  const response = await axios.get(url, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data; // e.g. an array of followers
}

export default function ConnectionsPage() {
  const { user } = useAuth();

  // 1) Use SWR to fetch followers
  const {
    data: followers = [],
    error,
    isLoading,
    mutate,
  } = useSWR(
    // SWR key => only fetch if user is present
    user ? ['/api/connections', user.accessToken] : null,
    connectionsFetcher
  );

  // 2) Handle removing a follower (mutation)
  const handleRemoveFollower = async (followerId) => {
    const previousFollowers = mutate((prevFollowers) => {
      if (!prevFollowers) return [];
      return prevFollowers.filter((f) => f.id !== followerId);
    }, false);

    try {
      const payload = { follow_id: followerId };
      await axios.delete('/api/remove_user', {
        data: payload,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.accessToken}`,
        },
      });

      // 3) **Force a re-fetch** from the server to get the freshest data
      await mutate(); 
    } catch (err) {
      console.error(err);
      mutate(previousFollowers, false);
    }
  };

  if (isLoading) {
    return <div>Loading connections...</div>;
  }
  if (error) {
    return <div style={{ color: 'red' }}>Error loading connections!</div>;
  }

  return (
    <div>
      <List
        userList={followers}
        search={true}
        buttonText1="Remove"
        handleButton1={handleRemoveFollower}
        headerText="My connections"
        subText="View connections part of your collage network"
        searchText="Search my connections"
      />
    </div>
  );
}
