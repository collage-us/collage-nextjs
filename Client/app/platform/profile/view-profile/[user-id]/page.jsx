'use client'

import React from "react";

export default function ViewProfile({ params }) {
  const userId = params['user-id']

  //Will probably have to do api call to check if user is connected with this person or not, and based on that displays info

  return(
    <ProfileWrapper loggedIn={false} userId={userId}/>
  );
}