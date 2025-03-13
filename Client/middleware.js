import { NextResponse } from 'next/server';

export function middleware(request) {
  console.log("Request URL:", request.url);
  console.log("Cookies:", request.cookies);
  if (request.nextUrl.pathname === '/') {
    const token = request.cookies.get("access_token_cookie");
    // if (token) {
    //   console.log("Token found, redirecting to /platform");
    //   return NextResponse.redirect(new URL('/platform', request.url));
    // }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/'],
};