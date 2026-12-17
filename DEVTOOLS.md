# Free developer tools

This repository is a static HTML/CSS/JavaScript site. These tools are optional and do not change the live site unless you deliberately use them.

## Already automated in GitHub
- **Dependabot** — weekly GitHub Actions update proposals.
- **Gitleaks** — scans Git history for accidentally committed secrets.
- **Trivy** — scans repository files for known vulnerabilities and risky configuration.
- **CodeQL** — JavaScript static security analysis.
- **Playwright** — browser smoke tests run in GitHub Actions on pull requests and pushes.

## Free/open-source tools to install on your computer

| Tool | Purpose | Where it runs |
|---|---|---|
| OpenCode | Open-source AI coding agent; can use a local model or a provider you connect | Local terminal |
| Continue | Open-source AI coding assistant for supported IDEs | VS Code / JetBrains |
| Cline or Roo Code | Open-source agentic coding extensions | VS Code |
| Ollama | Run supported language models locally | Local computer |
| Tabby | Self-hosted coding assistant/server | Local computer or your server |
| Bruno | Open-source API client; keep requests and environments in Git | Local desktop |
| Playwright | Browser automation and UI regression tests | Local / GitHub Actions |
| DBeaver Community | Open-source database GUI; use read-only access unless a change is intentional | Local desktop |
| Coolify | Self-hosted deployment platform; not needed for GitHub Pages | Your own server |

Official sites:
- OpenCode: https://opencode.ai/
- Continue: https://www.continue.dev/
- Cline: https://cline.bot/
- Roo Code: https://roocode.com/
- Ollama: https://ollama.com/
- Tabby: https://tabby.tabbyml.com/
- Bruno: https://www.usebruno.com/
- Playwright: https://playwright.dev/
- DBeaver: https://dbeaver.io/
- Coolify: https://coolify.io/

## Important cost and security notes
- The software listed above is free/open-source, but some hosted AI models, API calls, servers, or cloud hosting can still cost money. Local AI inference needs suitable RAM/VRAM and disk space.
- Never paste production passwords, Supabase service-role keys, private keys, or customer data into an AI prompt or commit them to this repository.
- RUHA is currently deployed with GitHub Pages. Coolify is an optional alternative for a server you control, not a required dependency.
- PR-Agent is intentionally not enabled: automated AI reviews need a model endpoint/API key and can incur usage charges. It can be evaluated later with a local Ollama endpoint.
- No proprietary paid tool is being bypassed or redistributed.

## Run browser tests locally
Install Node.js, then run:

```bash
npm install --no-save --package-lock=false playwright
npx playwright install chromium
python3 -m http.server 4173
```

In a second terminal:

```bash
node --test tests/smoke.test.cjs
```
