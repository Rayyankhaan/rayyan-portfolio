# RAYYAN® portfolio

## Run it
    npm install
    npm run dev        # http://localhost:3000

## Deploy
- Vercel: push this folder to GitHub, then "Add New Project" in Vercel and import it. No settings needed.
- Any static host: `npm run build`, then upload the `out/` folder.

## Edit
- Text, projects, skills, links: `lib/data.ts`
- Colour worlds: `components/Motion.tsx`
- Particle engine: `particles/` (device tiers, sampling, shaders, physics, pointer)
- Portrait: `public/portrait/` (face region used for denser sampling is set in `particles/sample.ts`)
