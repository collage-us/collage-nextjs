'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import List from "../list";
import axios from "axios";

export default function DiscoverPage() {
  const [discover, setDiscover] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    axios
    .get("/api/discover", {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${user.accessToken}`,
      },
    })
    .then((response) => setDiscover(response.data))
    .catch((err) => console.error(err));
  }, []);

  const handleConnect = (connection) => {
    const payload = {
      follow_id: connection,
    };

    axios
      .post("/api/follow", payload, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setDiscover((prevDiscover) =>
          prevDiscover.filter((user) => user.id !== connection)
        );
      })
      .catch((err) => console.error(err));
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