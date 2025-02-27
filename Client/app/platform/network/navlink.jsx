'use client'

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./network-navbar.css";

export default function NavLink({ href, color, children }) {
  const pathname = usePathname();
  const isActive = (pathname === href);

  return (
    <Link href={href} className={isActive ? `nav-button ${color}-highlight` : "nav-button"}>
      {children}
    </Link>
  );
}