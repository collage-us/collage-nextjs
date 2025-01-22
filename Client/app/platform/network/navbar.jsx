import React, { Children } from "react";
import Link from "next/link";
import NavLink from "./navlink";
import "./network-navbar.css";

export default function Navbar({ children }) {
  return(
    <div className="network-navbar-wrapper">
      <nav className="network-navbar">
        <NavLink href="/platform/network/discover" color="red">Discover</NavLink>
        <NavLink href="/platform/network/requests" color="blue">Requests</NavLink>
        <NavLink href="/platform/network/connections" color="green">Connections</NavLink>
      </nav>
      <div className="content-area">{children}</div>
    </div>
  );
}