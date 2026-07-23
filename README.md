# Velocity — Scroll-Driven Car Cinematic

A Node/Vite project built with Three.js and GSAP ScrollTrigger.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## What is included

- Close-up hood opening shot
- Camera crane/pullback reveal
- 180-degree rear orbit
- Animated garage door and lighting
- Car departure with wheel rotation
- Procedural city and curved road
- Chase-camera city drive
- Responsive UI and reduced-motion support

The included car and environment are procedural, so no external 3D assets are required. Replace `createCar()` in `src/main.js` with a GLB loader when you have a production model. Keep the wheel meshes exposed so the existing wheel animation can be reused.
