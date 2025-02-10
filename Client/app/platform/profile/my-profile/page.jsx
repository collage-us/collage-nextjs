'use client'

import { useAuth } from "@/components/auth-provider";
import React from "react";
import ProfileWrapper from "../(profile-wrapper)/profile-wrapper"

export default function ProfilePage() {
  const { user } = useAuth();
  return (
    <ProfileWrapper loggedIn={true} email={user['email']}/>
  );
}
