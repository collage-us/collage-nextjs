import { NextResponse } from "next/server";
import { DEMO_MODE, DEMO_BLOCKED_PREFIXES } from "@/config/demo-mode";

export function middleware(request) {
  if (!DEMO_MODE) return NextResponse.next();

  const { pathname } = request.nextUrl;
  const blocked = DEMO_BLOCKED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (!blocked) return NextResponse.next();

  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: ["/login/:path*", "/signup/:path*", "/platform/:path*", "/legal/:path*"],
};
