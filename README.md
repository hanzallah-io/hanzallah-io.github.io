# Muhammad Hanzallah | Blue Team · SOC Analyst

Personal portfolio of **Muhammad Hanzallah** (`hanzallah-io`), built on a Neovim-inspired developer portfolio template.

**Live site:** https://hanzallah-io.github.io/

---

## About

Data Science student at UET Lahore building a career in defensive security. Built a multi-VM SOC lab during a 90-day internship and runs a Proxmox homelab where I build, break and document real services.

- **Title:** Blue Team · SOC Analyst
- **Location:** Lahore, Pakistan
- **Status:** Open to SOC Analyst internships and junior blue team roles

---

## Featured Projects

| Project | Description |
|---------|-------------|
| **[SOC Blue Team Lab](https://github.com/hanzallah-io/soc-blue-team-lab)** | Multi-VM SOC lab built during a 90-day internship. Follows an attack through the full pipeline: Telemetry → Detection → Investigation → Threat Intel → Incident Response → Forensics. Stack: Wazuh, Suricata, pfSense, Volatility 3, MITRE ATT&CK, NIST SP 800-61. |
| **[Proxmox Homelab](https://github.com/hanzallah-io/homelab)** | Proxmox VE homelab: Pi-hole + Unbound DNS, Samba NAS, vzdump backups, reverse proxy with a private CA, Tailscale subnet router. Each project documents what broke and how I fixed it. |

---

## Quick Start (Local Preview)

```bash
git clone https://github.com/hanzallah-io/hanzallah-io.github.io.git
cd hanzallah-io.github.io

# Regenerate site files from the config (offline)
node scripts/build-data.mjs

# Or with live GitHub data (needs the `gh` CLI, authenticated)
node scripts/build-data.mjs --fetch-github

# Preview
python3 serve.py
# http://localhost:8767/       (intro)
# http://localhost:8767/site/  (editor)
```

---

## Project Structure

| Path | Purpose |
|------|---------|
| `portfolio.config.json` | Single source of truth: identity, about, links, work, projects, certifications |
| `scripts/build-data.mjs` | Syncs the config into HTML/JS/JSON (optional `--fetch-github`) |
| `index.html`, `glimpse.js`, `glimpse.css` | Landing intro with animated code wall and `:theme` switcher |
| `site/` | Interactive Neovim/terminal-style portfolio (`/site/`) |
| `site/shots/` | Project screenshots, referenced as `"shots/name.png"` in the config |
| `assets/resume.pdf` | Resume |
| `serve.py` | Local dev server with `Cache-Control: no-store` |
| `robots.txt`, `sitemap.xml` | SEO files for https://hanzallah-io.github.io/ |

---

## Customization

1. **Content:** edit `portfolio.config.json` (`identity`, `about`, `links`, `work`, `projects`, `certifications`), then rebuild.
2. **Screenshots:** drop images into `site/shots/` and list them under a project's `"shots"` in the config.
3. **Logo:** the logo is `assets/logo.png` and the favicon files (`favicon.png`, `favicon.ico`).
4. **Rebuild:** `node scripts/build-data.mjs --fetch-github`
5. **Stats:** LinkedIn followers, lab days, homelab projects, certs, and tools are set manually in `portfolio.config.json` under `stats`. Rebuild after editing.

---

## Deploy

Zero-build static site. Currently served by GitHub Pages from the `main` branch, root folder. Works unchanged on Vercel, Netlify or Cloudflare Pages.

---

## Credits

Based on [dev-portfolio-template](https://github.com/pavanjoshi914/dev-portfolio-template) by Pavan Joshi (MIT License), customized for a Blue Team / SOC Analyst portfolio.

## License

MIT License, see [LICENSE](LICENSE). Copyright (c) 2026 Pavan Joshi, Copyright (c) 2026 Muhammad Hanzallah.