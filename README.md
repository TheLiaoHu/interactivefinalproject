# No One Can Drive Out Alone

A standalone interactive journalism feature by Chugui Liao, built with React, TypeScript and Vite.

## Develop locally

Use Node.js 22.12 or later and npm.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To type-check and build the static site, run `npm run build`. Run `npm run preview` to check the production output locally.

## Deploy after editorial approval

Import the repository into Vercel and select the Vite preset. Use `npm ci` to install, `npm run build` to build and `dist` as the output directory. The site requires no environment variables or external services. Review the story before enabling any public deployment.

## Reporting and illustrations

The story unfolds in accessible HTML inside a simulated phone. The exterior is a Chicago-inspired illustration. Its street, buildings, vehicles and sedan interior use original procedural geometry, and all textures are generated locally by the scene code.

The renderer uses Three.js (MIT). The two WebP fallback frames in `public/` are stills from the project's original renderer. No third-party models, texture packs, or game assets are bundled. The supplied images guided the design as references.

The WebGL renderer loads separately from the article. Seven reusable street blocks supply the driving loop. The renderer caps pixel density, can lower resolution on slower devices, and omits dynamic shadows on narrow screens. The scenery can be paused. Reduced-motion preferences keep the street and lighting still and shorten camera transitions. Without WebGL, the fallback frames preserve access to the full story.

The story uses the supplied briefs. The V2 brief provides the reconstructed schedule and closing quotation. The source article, documentary photographs, specific vehicle eligibility rule and rental quotation remain pending. The ride decision, simulator and notification scenarios are illustrative.
