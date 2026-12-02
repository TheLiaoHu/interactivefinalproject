# No One Can Drive Out Alone

Interactive journalism feature by Chugui Liao, Chinatown Business Beat. V1 follows Qian Jiang's rideshare experience and uses a hypothetical earnings calculator to explain hidden labor and costs.

## Existing deployment
- Project: `no-one-can-drive-out-alone`
- Production URL: https://no-one-can-drive-out-alone-triggerturtleliao-5004.vercel.app
- Original deployment: `dpl_4L6KfFsiwiUgbGq4ihoQAsEkCgXd`
- Vercel dashboard: https://vercel.com/triggerturtleliao-5004/no-one-can-drive-out-alone
- GitHub target (not created yet): https://github.com/TheLiaoHu/no-one-can-drive-out-alone

## Recover the baseline first
This handoff does not contain index.html because the source retrieval was truncated and the working environment could not reach the deployment. Do not build a replacement from memory. Run `bash recover-source.sh` on your own computer; it downloads the immutable deployment URL and checks for key markers. If deployment authentication blocks it, sign in to Vercel and open the deployment's Source view, download the original HTML file, and save it as `index.html` at the repository root. Alternatively use browser View Page Source on the immutable deployment and save the raw HTML, not a rendered DOM or complete webpage. Review the file before committing. The marker check is not a byte-for-byte integrity guarantee.

## Local development
Once index.html is recovered, run `python3 -m http.server 8000` in this directory and visit http://localhost:8000. No dependencies or build step needed. Read AGENTS.md before making changes.

## GitHub and Codex
Create a new private repository named `no-one-can-drive-out-alone` under TheLiaoHu (private recommended; the published website can still be public). Do not initialize with a README if pushing this directory as the initial commit. Upload or push the recovered index.html, AGENTS.md, README.md, ROADMAP.md and .gitignore to main. Open this repository in Codex. Keep editorial changes on branches and review diffs before merging.

## Vercel
Use the existing project rather than creating another one: Settings → Git → connect the new repository. Select main as production branch; framework Other, root directory repository root, no custom install or build command; serve static HTML. Review deployment protection to confirm production is accessible to intended readers while previews remain protected. Test a branch preview before any production update. Keep the existing project domains. If connection is unavailable, leave the current deployment unchanged until access is resolved.

## Editorial status
Prototype, not a finished reported feature. Original contact list and confidential reporting files are intentionally excluded. See AGENTS.md for verification and privacy requirements.
