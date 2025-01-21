import React from 'react'
import Navbar from './navbar'
export default function RootLayout({ children }) {
    return (
      <div>
        <Navbar/>
        {children}
      </div>
    );
  }