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

V2 stages the story as a linear documentary inside one simulated phone. The opening and closing use a canvas driving illustration textured with the original AI-generated illustration. Reduced-motion preferences pause the driving scene and shorten transitions.

The story uses the supplied briefs. The V2 brief provides the reconstructed schedule and closing quotation. The source article, documentary photographs, specific vehicle eligibility rule, rental quotation and additional interview excerpts remain pending. The ride decision and simulator are hypothetical. The map and community interface illustrate the reporting.
