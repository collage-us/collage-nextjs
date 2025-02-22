'use client';

import React from 'react';
import axios from 'axios';
import useSWR from 'swr';
import { useAuth } from '@/components/auth-provider';
import List from '../list';
import '../network-list.css';

/**
 * Fetcher for /api/requests with a query param requestType.
 * E.g. key = ['/api/requests?requestType=incoming', user.accessToken]
 */
async function requestsFetcher([key, token]) {
  if (!key || !token) return [];
  // key might look like "/api/requests?requestType=incoming"
  const response = await axios.get(key, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  // Return an array of requests (or an empty array if none)
  return response.data?.message === 'No requests' ? [] : response.data;
}

export default function RequestsPage() {
  const { user } = useAuth();

  // 1) SWR for "incoming" requests
  const {
    data: requests = [],
    error: incomingError,
    isLoading: incomingLoading,
    mutate: mutateIncoming,
  } = useSWR(
    // Only fetch if user exists
    user ? ['/api/requests?requestType=incoming', user.accessToken] : null,
    requestsFetcher
  );

  // 2) SWR for "outgoing" requests
  const {
    data: outgoing = [],
    error: outgoingError,
    isLoading: outgoingLoading,
    mutate: mutateOutgoing,
  } = useSWR(
    user ? ['/api/requests?requestType=outgoing', user.accessToken] : null,
    requestsFetcher
  );

  /**
   * 3) Dismiss an incoming request (DELETE /api/remove_user)
   *    We'll remove from the "requests" array optimistically.
   */
  const handleDismiss = async (requestId) => {
    try {
      // First, optimistically update
      mutateIncoming((prev) => {
        if (!prev) return [];
        return prev.filter((r) => r.id !== requestId);
      }, false);

      // Then call the backend
      await axios.delete('/api/remove_user', {
        data: { follow_id: requestId },
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.accessToken}`,
        },
      });

      // Optionally re-fetch from the server for absolute correctness
      await mutateIncoming();
    } catch (err) {
      console.error(err);
      // If error, you might want to revert the optimistic update:
      mutateIncoming();
    }
  };

  /**
   * 4) Accept an incoming request (POST /api/accept)
   *    Also removes that request from "requests" list
   */
  const handleConnect = async (requestId) => {
    try {
      // Optimistically remove from requests
      mutateIncoming((prev) => {
        if (!prev) return [];
        return prev.filter((r) => r.id !== requestId);
      }, false);

      // Make request
      await axios.post(
        '/api/accept',
        { follow_id: requestId },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.accessToken}`,
          },
        }
      );

      // Optionally re-validate with the server:
      await mutateIncoming();
    } catch (err) {
      console.error(err);
      mutateIncoming();
    }
  };

  /**
   * 5) Delete an outgoing request (DELETE /api/unrequest)
   *    We'll remove from the "outgoing" array
   */
  const handleDeleteRequest = async (requestId) => {
    try {
      // Optimistically remove
      mutateOutgoing((prev) => {
        if (!prev) return [];
        return prev.filter((o) => o.id !== requestId);
      }, false);

      await axios.delete('/api/unrequest', {
        params: { follow_id: requestId },
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.accessToken}`,
        },
      });

      // Optionally re-validate
      await mutateOutgoing();
    } catch (err) {
      console.error(err);
      mutateOutgoing();
    }
  };

  // 6) Handle loading or error states
  if (incomingLoading || outgoingLoading) {
    return <div className="network-requests-wrapper">Loading requests...</div>;
  }
  if (incomingError || outgoingError) {
    return (
      <div className="network-requests-wrapper" style={{ color: 'red' }}>
        Error loading requests!
      </div>
    );
  }

  // 7) Render the two <List /> components using the SWR data
  return (
    <div className="network-requests-wrapper">
      <List
        userList={requests}
        search={false}
        buttonText1="Connect"
        handleButton1={handleConnect}
        buttonText2="Dismiss"
        handleButton2={handleDismiss}
        headerText="Incoming requests"
        subText="Keep up with who wants to join your network"
      />

      <List
        userList={outgoing}
        search={false}
        buttonText1="Delete"
        handleButton1={handleDeleteRequest}
        headerText="Outgoing requests"
        subText="See who you requested to connect with"
      />
    </div>
  );
}
