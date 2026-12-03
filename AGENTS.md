
# blen. development instructions

- Start Growth Engine work with [the engine runbook](growth-engine/README.md) and [approval policy](growth-engine/knowledge/APPROVAL_POLICY.md). Use the matching skills in `.agents/skills`.
- Use isolated growth branches based on the verified production source. Verify the effect of branch pushes on Cloudflare. Keep deploy hooks, merge, publishing, live inquiry submission and Life Skills changes outside pilot automation.
- Reuse the app's local preview and synthetic Playwright fixtures. Never collect customer records during audits or commit secrets, analytics exports, operational state or draft assets.
