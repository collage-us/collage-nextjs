'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./activity.css";

export default function ActivitySummary() {
  const [activity, setActivity] = useState({})
  const { user } = useAuth();

  

  return (
    <div>

    </div>
  );
};