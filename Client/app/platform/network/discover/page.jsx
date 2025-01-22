'use client'

import React, { useState, useEffect } from "react";
import List from "../list";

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

export default function DiscoverPage() {
  const [discover, setDiscover] = useState([]);

  useEffect(() => {
    setDiscover(fakeUserList);
    // REPLACE WITH CALL TO DB
  }, []);

  const handleConnect = (connection) => {
    setDiscover((prevDiscover) =>
      prevDiscover.filter((user) => user.id !== connection)
    );
    // REPLACE WITH CALL TO DB
  };

  return (
    <div>
      <List
        userList={discover}
        search={true}
        buttonText1='Request'
        handleButton1={handleConnect}
        headerText='Discover other Collagers'
        subText='Find meaningful connections based on your followers and interests'
        searchText='Search Collagers'
      />
    </div>
  );
}