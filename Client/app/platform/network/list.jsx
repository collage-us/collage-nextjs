'use client'

import React, { useState, useEffect } from "react";
import Link from "next/link";
import "./network-list.css";

export default function List({
  userList,
  search,
  buttonText1,
  handleButton1,
  buttonText2,
  handleButton2,
  headerText,
  subText,
  searchText,
}) {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    setUsers(userList);
  }, [userList]);

  const parseEmail = (email) => {
    return email ? email.split("@")[0] : "";
  };

  const filteredUsers = 
    users.length > 0
      ? users.filter((user) => 
          user.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : users;
  
  const people = search ? filteredUsers : users;

  return (
    <div className="nav-bar-followers">
      <h2>{headerText}</h2>
      <p>{subText}</p>
      {search && (
        <input
          type='text'
          placeholder={searchText}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && setSearchTerm(e.target.value)}
          className='search-box'
        />
      )}
      <div className='followers-list'>
        {people.length > 0
          ? people.map((user) => (
              <Link key={user.id} href={`/platform/profile/view-profile/${user.id}`} className='user-result-row'> {/* TURN THIS INTO A LINK THAT LINKS TO THE USER'S PROFILE */}
                <img
                  src={user.profileImage || "/images/box-logo.png"}
                  alt=''
                  className='network-profile-image'
                  onError={(e) => (e.target.src = "/images/box-logo.png")}
                />
                <div className='user-info'>
                  <div className='user-name'>{user.name}</div>
                  <div className='user-details'>
                    {" "}
                    <strong> @{parseEmail(user.email)}</strong> {user.major} '
                    {user.gradYear}
                  </div>
                </div>
                <div className='action-buttons'>
                  {handleButton1 && (
                    <button
                      onClick={() => handleButton1(user.id)}
                      className='view-profile-button'
                    >
                      {buttonText1}
                    </button>
                  )}
                  {handleButton2 && (
                    <button
                      onClick={() => handleButton2(user.id)}
                      className='remove-button'
                    >
                      {buttonText2}
                    </button>
                  )}
                </div>
              </Link>
            ))
          : ""}
      </div>
    </div>
  );
}