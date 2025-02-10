'use client'

import { useParams } from "next/navigation";
import React from "react";
import ProfileWrapper from "../../(profile-wrapper)/profile-wrapper"

export default function ViewProfile() {
  const params = useParams();
  const email = params?.email ? decodeURIComponent(params.email) : null;

  if (!email) return <p>Loading...</p>;

  //Will probably have to do api call to check if user is connected with this person or not, and based on that displays info

  return(
    <ProfileWrapper loggedIn={false} email={email}/>
  );
}