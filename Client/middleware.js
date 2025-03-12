import { NextResponse } from 'next/server';

export function middleware(request) {
  if (request.nextUrl.pathname === '/') {
    const token = request.cookies.get("access_token_cookie");
    if (token) {
      return NextResponse.redirect(new URL('/platform', request.url));
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/'],
};