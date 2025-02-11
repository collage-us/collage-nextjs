'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import List from "../list";
import axios from "axios";
import "../network-list.css";

export default function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      axios
        .get("/api/requests", {
          params: {
            requestType: "incoming",
          },
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        })
        .then((response) => {
          setRequests(response.data);
          // updateRequestCount(response.data.length);
        })
        .catch((err) => console.error(err));
      
      axios
        .get("/api/requests", {
          params: {
            requestType: "outgoing",
          },
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        })
        .then((response) => setOutgoing(response.data))
        .catch((err) => console.error(err));
    }

  }, []);

  const handleDismiss = (requestId) => {
    axios
      .delete("/api/remove_user", {
        params: { follow_id: requestId },
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setRequests((prevRequests) => {
          const updatedRequests = prevRequests.filter(request => request.id !== requestId);
          // updateRequestCount(updatedRequests.length);
          return updatedRequests;
        });
      })
      .catch((err) => console.error(err));
  }

  const handleConnect = (requestId) => {
    const payload = {
      follow_id: requestId,
    };

    axios
      .post(`/api/accept`, payload, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setRequests((prevRequests) => {
          const updatedRequests = prevRequests.filter((request) => request.id !== requestId)
          // updateRequestCount(updatedRequests);
          return updatedRequests;
        });
      })
      .catch((err) => console.error(err));
  }

  const handleDeleteRequest = (requestId) => {
    axios
      .delete('/api/unrequest', {
        params: { follow_id: requestId },
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setOutgoing((prevOutgoing) => 
          prevOutgoing.filter((out) => out.id !== requestId)
        );
      })
      .catch((err) => console.error(err));
  }


  return (
    <div className="network-requests-wrapper">
      <List
        userList={requests}
        search={false}
        buttonText1='Connect'
        handleButton1={handleConnect}
        buttonText2='Dismiss'
        handleButton2={handleDismiss}
        headerText='Incoming requests'
        subText='Keep up with who wants to join your network'
      />

      <List
        userList={outgoing}
        search={false}
        buttonText1='Delete'
        handleButton1={handleDeleteRequest}
        headerText='Outgoing requests'
        subText='See who you requested to connect with'
      />
    </div>
  );
}