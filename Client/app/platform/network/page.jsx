import React from 'react';
import { redirect } from 'next/navigation';

export default function NetworkPage() {
  redirect('/platform/network/discover'); // Automatically redirect to Discover
  return null; // Don't need to render anything b/c of redirect
}