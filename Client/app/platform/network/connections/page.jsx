'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import List from "../list";
import axios from "axios";

export default function ConnectionsPage() {
  const [followers, setFollowers] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      axios
      .get('/api/connections', {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => setFollowers(response.data))
      .catch((err) => console.error("Error fetching connections", err));
    }
  }, []);

  const handleViewProfile = (followerId) => {
    console.log("Need to add in redirect functionality for profile viewing")
  };

  const handleRemoveFollower = (followerId) => {
    const payload = { follow_id: followerId };
    axios
      .delete(`/api/remove_user`, {
        data: payload,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setFollowers((prevFollowers) =>
          prevFollowers.filter((follower) => follower.id !== followerId)
        );
      })
      .catch((err) => console.error(err));
  };

  return (
    <div>
      <List
        userList={followers}
        search={true}
        buttonText1='Remove'
        handleButton1={handleRemoveFollower}
        // buttonText2='Remove'
        // handleButton2={handleRemoveFollower}
        headerText='My connections'
        subText='View connections part of your collage network'
        searchText='Search my connections'
      />
    </div>
  );
}