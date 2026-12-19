/**
 * Demo mode: landing-page-only deployment with no backend.
 * Set NEXT_PUBLIC_DEMO_MODE=true at build time (e.g. in Vercel env vars).
 * Inlined by Next.js, so it works in both client components and middleware.
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/** Route prefixes that need the backend and are redirected to "/" in demo mode. */
export const DEMO_BLOCKED_PREFIXES = ["/login", "/signup", "/platform", "/legal"];
