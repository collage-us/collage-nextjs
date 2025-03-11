'use client'

import { useAuth } from "@/components/auth-provider";
import React, { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import Link from "next/link";
import { IconCalendarWeekFilled } from "@tabler/icons-react";
import Loading from "../(loading-icon)/loading";
import "./sidebar.css";
import axios from "axios";
import useSWR from 'swr';

// --- SWR Fetcher for /api/student ---
async function studentFetcher([url, token]) {
  if (!url || !token) return null;
  const response = await axios.get(url, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const month = date.toLocaleString("en-US", {
    month: "long",
    timeZone: "UTC",
  });
  const day = date.getUTCDate();
  return `${month} ${day}`;
}

const Sidebar = () => {
  const { user } = useAuth();
  // const [data, setData] = useState({
  //   prof_pic: null,
  //   full_name: "",
  //   major: "",
  //   minor: "",
  //   college: "",
  //   profile_viewers: 0,
  //   follower_count: 0,
  //   graduation_year: "",
  //   credits_completed: "",
  //   enrollment_date: "",
  // });
  const [registration, setRegistration] = useState('');
  const [premiumUser, setPremiumUser] = useState('new');
  const stripePromise = loadStripe("pk_live_51QorMMIjFnljyL7qKEQX7JGFaKuX51OFHyJ62NXWQug9s3P7rJNArnHW3rmLjYUTwfR9YnR8mFpe2Q0X4Zzpv8cC00DJQnRWqV");

  const {
    data: userData,
    error,
    isLoading,
  } = useSWR(
    user ? ['/api/student', user.accessToken] : null,
    studentFetcher
  );

  useEffect(() => {
    if (userData) {
      setRegistration("WN '25");
    }
  }, [userData]);

  useEffect(() => {
    axios
      .get('/api/check-premium-user', {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setPremiumUser(response.data.premium);
        // console.log(response.data.premium)
      })
      .catch((err) => console.error(err));
  }, []);

  if (isLoading) {
    return <div className="full-bar">Loading profile...</div>;
  }

  if (error) {
    return (
      <div className="full-bar">
        <p style={{ color: 'red' }}>Error loading user data.</p>
      </div>
    )
  }

  const data = userData || {
    prof_pic: null,
    full_name: '',
    major: '',
    minor: '',
    college: '',
    profile_viewers: 0,
    follower_count: 0,
    graduation_year: '',
    credits_completed: '',
    enrollment_date: '',
  };

  const handleGetPremium = async () => {
    try {
      const response = await axios.post(
        '/api/create-checkout-session', 
        {},
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        }
      );

      const { sessionId } = response.data;
      const stripe = await stripePromise;
      const { error } = await stripe.redirectToCheckout({ sessionId });
      if (error) {
        console.error(error);
      }
    } catch (err) {
      console.error("Error creating checkout session:", err);
    }
  };

  return (
    <div className='full-bar'>
      <div className='prof-header-container'>
        <img src={data.prof_pic} alt='' className='prof-pic' />
      </div>

      <h2 style={{ textAlign: "center", margin: "25px 0px 0px 0px" }}>
        {data.full_name}
      </h2>
      <p style={{ textAlign: "center", margin: "0", padding: "0% 7% 7% 7%" }}>
        {data.major && <span>{data.major} Major</span>}
        {data.minor && <span> and {data.minor} Minor</span>}
        {data.college && <span> at {data.college}</span>}
      </p>

      <div className='social-grid'>
        <div className='social-titles'>
          <p>Profile viewers</p>
          <p>Connections</p>
        </div>

        <div className='social-stats'>
          <p>{data.profile_viewers}</p>
          <p>{data.follower_count}</p>
        </div>
      </div>

      <div
        style={{ borderBottom: "1px solid #ECECEC" }}
        className='social-grid'
      >
        <div className='social-titles'>
          <p>Graduation year</p>
          <p>Credits completed</p>
          {/* <p>Credits to complete</p> */}
          <p>Registration term</p>
        </div>

        <div className='social-stats'>
          <p>{data.graduation_year}</p>
          <p>{data.credits_completed}</p>
          {/* <p>23</p> */}
          <p>{registration}</p>
        </div>
      </div>

      <div className='registration-info'>
        <IconCalendarWeekFilled
          color='#FF7575'
          size={48}
          style={{ marginLeft: "auto" }}
        />
        <div style={{ marginRight: "auto" }}>
          <p
            style={{
              textAlign: "left",
              fontSize: "1rem",
              margin: "10px 0 0 0",
            }}
          >
            Registration Date:
          </p>
          <p style={{ textAlign: "left" }} className='registration-time'>
            {isNaN(data.enrollment_date)
              ? formatDate(data.enrollment_date)
              : "Enter Enrollment Date"}
          </p>
        </div>
      </div>

      {/* {premiumUser === 'active' ? 
        <p className="premium-user-text">Premium User</p>
        :
        <div>
          {premiumUser === 'canceled' ? 
            <Link 
              href="https://billing.stripe.com/p/login/eVag2T4Cs4dC03SbII"
              target="_blank"
              rel="noopener noreferrer"
              className="stripe-purchase-button"
            >
              Renew Subscription
            </Link>
            :
            <button className="stripe-purchase-button" onClick={handleGetPremium}>
              Get Premium
            </button>
          }
        </div>
        } */}
    </div>
  );
};

export default Sidebar;
