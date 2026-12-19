# Deploying the Collage landing page (demo mode)

This deploys only the public landing page and demo video. No backend, database,
or API keys are needed.

## Vercel setup (about 10 minutes)

1. Sign in at https://vercel.com, then go to **Add New → Project**.
2. Import the `collage-us/collage-nextjs` GitHub repository.
3. Configure the project:
   - **Root Directory:** `Client` (click "Edit" next to the field to change it)
   - **Framework Preset:** Next.js (detected automatically)
   - Build / output settings: leave the defaults
4. Under **Environment Variables**, add:

   | Name                    | Value  |
   | ----------------------- | ------ |
   | `NEXT_PUBLIC_DEMO_MODE` | `true` |

5. Click **Deploy**. The site will be live at `https://<project-name>.vercel.app`.

Optional: add a custom domain under **Project → Settings → Domains**.

## What demo mode does

Controlled by `NEXT_PUBLIC_DEMO_MODE` (see `Client/config/demo-mode.js`):

- "Get Started" / "Login" are replaced by a **Watch the Demo** button that scrolls to the video.
- The pricing section and the Terms/Privacy footer links are hidden.
- `/login`, `/signup`, `/platform/*`, and `/legal/*` redirect to `/` (`Client/middleware.js`),
  since those pages need the backend, which is offline.

Because the flag is inlined at build time, **redeploy after changing it**.
Remove the variable (or set it to anything other than `true`) to restore the full app.

## Run locally

```bash
cd Client
npm ci
NEXT_PUBLIC_DEMO_MODE=true npm run build
npm start   # http://localhost:3000
```
