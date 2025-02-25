'use client'

import React, { useState, useEffect } from "react";
import Link from "next/link";
import StudentBox from "../student-box";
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
            <StudentBox 
              user={user} 
              key={user.id} 
              handleButton1={handleButton1} 
              handleButton2={handleButton2} 
              buttonText1={buttonText1} 
              buttonText2={buttonText2}
            /> 
          ))
          : ""}
      </div>
    </div>
  );
}