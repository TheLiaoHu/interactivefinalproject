# Project instructions for Codex

## Mission
No One Can Drive Out Alone is an interactive journalism feature by Chugui Liao about a Chinese rideshare driver in Chicago. Preserve the narrative arc: aspiration, uncertainty, economics, solidarity. The simulator serves the reporting, not the reverse.

## Editorial integrity
- Treat original reporting as the authority. Do not invent scenes, quotations, ride offers, routes, statistics, immigration status, or dialogue.
- Distinguish reported facts, interview recollections, observed material, and illustrative assumptions. The $1,800–$2,100 weekly target is not verified actual income; $260 rental including insurance is historical, not necessarily current. The documented $2.06 ride lasted nine minutes. Verify distance against original screenshot before relying on it.
- Keep the airport encounter attributed to Jiang; it is not independently verified. Do not expose source contact details, private chats, personal identifiers or confidential notes. Seek editorial approval before adding sensitive material.
- Preserve the byline, quotation accuracy, and the solidarity ending. Do not imply one driver represents all immigrant drivers.

## Technical baseline
The deployed V1 is standalone HTML/CSS/JS, with inline SVG, seven sections, chapter navigation, ride choice, six calculator sliders, reset and a WeChat network diagram. Preserve the dark background, amber accents and mobile-first layout until a redesign is explicitly requested. Keep the site dependency-free unless a concrete need warrants a framework.

## Testing
Test all seven sections, back/next and progress navigation, both ride choices, all sliders and reset, narrow and wide viewports, keyboard focus, and accessible labels. Default model: $1,950 receipts minus $260 rental, $180 fuel and $50 other = $1,460 before tax; 6 × 12 = 72 hours, $20.28/hour. Check negative-net scenarios and preserve assumptions labels. Never claim actual earnings or tax-adjusted take-home from this model.

## Workflow
Work on a feature branch. Review diff and preview before merging to main. Do not deploy production, change domains, or alter project access without explicit authorization. Never commit credentials, raw interviews, source lists, or .vercel metadata. Keep changes small and document tests and editorial uncertainties.
