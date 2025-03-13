import React, { Suspense } from 'react';
import Signup from './signup';

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Signup />
    </Suspense>
  );
}