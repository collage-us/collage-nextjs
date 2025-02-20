'use client'
import React, { useEffect } from 'react'
import Navbar from './navbar'
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';

export default function RootLayout({ children }) {
  const router = useRouter();
  const { user, loading } = useAuth();

  // Prevent access of platform if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.replace('/');
    }
  }, [user, loading, router]);
  if (loading || !user) {
    return (
      <div>
        Loading...
      </div>
    )
  }
  return (
    <div>
      <Navbar/>
      {children}
    </div>
  );
}