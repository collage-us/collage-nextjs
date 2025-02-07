'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import List from "../list";
import axios from "axios";

const fakeUserList = [
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice.johnson@example.com",
    major: "Computer Science",
    gradYear: 2025,
  },
  {
    id: 2,
    name: "Bob Smith",
    email: "bob.smith@example.com",
    major: "Mechanical Engineering",
    gradYear: 2024,
  },
  {
    id: 3,
    name: "Charlie Lee",
    email: "charlie.lee@example.com",
    major: "Business Administration",
    gradYear: 2026,
  },
  {
    id: 4,
    name: "Diana Torres",
    email: "diana.torres@example.com",
    major: "Biology",
    gradYear: 2023,
  },
  {
    id: 5,
    name: "Ethan Patel",
    email: "ethan.patel@example.com",
    major: "Data Science",
    gradYear: 2025,
  },
  {
    id: 6,
    name: "Fiona Carter",
    email: "fiona.carter@example.com",
    major: "Psychology",
    gradYear: 2024,
  },
  {
    id: 7,
    name: "George Kim",
    email: "george.kim@example.com",
    major: "Electrical Engineering",
    gradYear: 2026,
  },
  {
    id: 8,
    name: "Hannah Brown",
    email: "hannah.brown@example.com",
    major: "Physics",
    gradYear: 2023,
  },
  {
    id: 9,
    name: "Ian White",
    email: "ian.white@example.com",
    major: "Mathematics",
    gradYear: 2025,
  },
  {
    id: 10,
    name: "Julia Martinez",
    email: "julia.martinez@example.com",
    major: "Environmental Science",
    gradYear: 2024,
  },
];

export default function ConnectionsPage() {
  const [followers, setFollowers] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      console.log(user.accessToken);
      axios
      .get('/api/connections/', {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
        withCredentials: true,
      })
      .then((response) => setFollowers(response.data))
      .catch((err) => console.error("Error fetching connections", err));
    }
  }, []);

  const handleViewProfile = (followerId) => {
    console.log("Need to add in redirect functionality for profile viewing")
  };

  const handleRemoveFollower = (followerId) => {
    setFollowers((prevFollowers) =>
      prevFollowers.filter((follower) => follower.id !== followerId)
    );
  };

  return (
    <div>
      <List
        userList={followers}
        search={true}
        buttonText1='View Profile'
        handleButton1={handleViewProfile}
        buttonText2='Remove'
        handleButton2={handleRemoveFollower}
        headerText='My connections'
        subText='View connections part of your collage network'
        searchText='Search my connections'
      />
    </div>
  );
}