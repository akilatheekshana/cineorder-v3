# Staging-only deployment

This repository is for the separate Cineorder V3 staging Worker. No production routes, custom domains, databases, or paid services are configured. The original cineorder repository is unchanged and remains the V2 backup and requirements reference.

## Workers Builds settings (not connected yet)
- Existing Worker: cineorder-v3-staging, account Cineorder.top.
- Git repository: akilatheekshana/cineorder-v3; branch main.
- Root directory: repository root.
- Build command: npm test && npm run build
- Deploy command: npm run deploy
- Disable non-main branch preview builds.
- Use Workers Free only; do not upgrade plans. Review build token permissions, ideally scoped to the staging Worker; never place credentials in source.

Cloudflare may call the selected branch the production branch; here it means the staging Worker's own deployment, not cineorder.top. Do not connect the existing live Worker.

## Validation
Install dependencies with npm install (a lockfile is not yet generated). Run npm test, npm run build, then npx cf deploy --prebuilt --dry-run. Review the target and any bindings before activating deployment. The staging homepage and /health must match the placeholder responses; unknown paths return 404. Do not deploy until the target is verified.

Public URL: https://cineorder-v3-staging.cineorder-top.workers.dev/
The noindex header is not authentication. Do not deploy private documents or secrets to the public Worker.
