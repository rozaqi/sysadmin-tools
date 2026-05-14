# SysAdmin Tools

A modern, responsive web app providing a curated collection of professional tools for **SysAdmins, DevOps, Network Engineers, and Security Engineers**. Built with Next.js (App Router), TypeScript, Tailwind CSS, and a small set of in-repo UI primitives. Most tools run entirely client-side; a few network-dependent ones are backed by lightweight Next.js API route placeholders.

## Features

- 30+ tools across **Network**, **Security**, **Database**, **Server**, and **Utilities**
- Searchable, category-filtered home page
- Dark / light mode (system aware)
- Copy-to-clipboard on every output
- Production-friendly config/script generators (Nginx, Apache, systemd, UFW, IPTables, Firewalld, Certbot, MySQL/PostgreSQL dumps, etc.)
- Client-side cryptography for password / hash / Base64 / AES-256-GCM / WireGuard key generation
- Mobile friendly, modern dashboard look

## Tech stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS 3 + tailwindcss-animate
- next-themes for dark mode
- lucide-react for icons

## Getting started

Requirements: Node.js 18.17+ (or 20+).

```bash
# install dependencies
npm install

# run the dev server (http://localhost:3000)
npm run dev

# production build
npm run build
npm run start
```

## Project structure

```
app/
  layout.tsx              # Root layout, header, footer, theme provider
  page.tsx                # Home page (hero, search, filter, grid)
  globals.css             # Tailwind + theme tokens
  api/                    # Server-side API routes (whois, dns, ssl, mail, my-ip, security-headers)
  tools/<slug>/page.tsx   # Each tool has its own page
components/
  ui/                     # Button, Input, Card, Select, Checkbox, Label, Textarea (shadcn-style primitives)
  tool-card.tsx           # Card on home page
  tool-layout.tsx         # Standard layout for each tool page
  category-filter.tsx     # Pill filter for categories
  search-input.tsx        # Reusable search input
  code-output.tsx         # Output box with copy
  copy-button.tsx         # Copy-to-clipboard button
  theme-provider.tsx      # next-themes wrapper
  theme-toggle.tsx        # Sun/moon toggle
  site-header.tsx
  site-footer.tsx
lib/
  tools.ts                # Tool registry (used to render the grid)
  utils.ts                # `cn` helper
  apr1.ts                 # APR1 (Apache MD5) htpasswd hashing
  x25519.ts               # Curve25519 keypair generation for WireGuard
```

## Notes about server-side tools

The following tools talk to external networks and therefore use Next.js API routes (Node runtime):

| Tool | Endpoint | What it does |
| --- | --- | --- |
| WHOIS Lookup | `/api/whois` | Direct port-43 WHOIS query |
| DNS Lookup | `/api/dns` | Uses `node:dns/promises` |
| SSL/TLS Checker | `/api/ssl` | Uses `node:tls` to inspect a peer cert |
| Mail Server Checker | `/api/mail-checker` | Resolves MX/SPF/DMARC |
| Security Headers Analyzer | `/api/security-headers` | Fetches a URL and inspects response headers |
| What Is My IP | `/api/my-ip` | Reads `x-forwarded-for` / `x-real-ip` |

These routes are kept intentionally small as **placeholders**, ready to be extended (e.g. with caching, RDAP fallback, full TLS handshake analysis, etc.) without changing the front-end.

## Deployment

Any Node.js host works (Vercel, Fly.io, Railway, your own server). Some hosts (e.g. serverless functions with restrictive egress) may block raw TCP connections used by the WHOIS/SSL routes — switch to RDAP/HTTP-based fallbacks if needed.

## License

© 2026 SysAdmin Tools. All rights reserved.
