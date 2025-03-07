import React from "react";
import Link from "next/link";
import "./network/network-list.css";

const parseEmail = (email) => {
  return email ? email.split("@")[0] : "";
};

export default function StudentBox({user, handleButton1, handleButton2, buttonText1, buttonText2, linkOff}) {

  return (
    <div className='user-result-row'>
      <img
        src={user.profileImage || "/images/box-logo-white.png"}
        alt=''
        className='network-profile-image'
        onError={(e) => (e.target.src="/images/box-logo-white.png")}
      />
      {linkOff ? 
        <div className='user-info'> 
          <div className='user-name'>{user.name}</div>
          <div className='user-details'>
            {" "}
            <strong> @{parseEmail(user.email)}</strong> {user.major} '
            {user.gradYear}
          </div>
        </div> : 
        <Link href={`/platform/profile/${user.email}`} className='user-info'>
          <div className='user-name'>{user.name}</div>
          <div className='user-details'>
            {" "}
            <strong> @{parseEmail(user.email)}</strong> {user.major} '
            {user.gradYear}
          </div>
        </Link>
      }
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
    </div>
  );
};