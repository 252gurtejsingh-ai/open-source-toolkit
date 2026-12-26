# open-source-toolkit

A free, MIT-licensed, client-side **Developer Productivity Toolkit** built with plain HTML, Vanilla CSS, and native JavaScript ES Modules.

Every utility runs directly in your browser using standard Web APIs—no backend server, no accounts, no analytics, and zero runtime npm dependencies.

> **Project status:** Early initial release built as a genuine, beginner-friendly open-source project. Contributions, bug reports, and ideas are welcome.

---

## Features

- **JSON Formatter & Validator** — Format (2 spaces, 4 spaces, or tabs), minify, recursively sort object keys, inspect root type / UTF-8 size / line count, and locate syntax errors with line and column numbers.
- **Base64 Encoder & Decoder** — UTF-8-safe encoding and decoding (handles accented text, non-Latin scripts, and emojis) with standard or URL-safe Base64 (`-` / `_`), optional padding omission, whitespace handling, and strict validation.
- **URL Encoder & Decoder** — Switch between component (`encodeURIComponent`) and full URL (`encodeURI`) modes, toggle form-style `+` space handling, catch malformed percent-encoding, and inspect parsed query parameters (preserving repeated keys).
- **Text Compare** — Line-level Longest Common Subsequence (LCS) diffing with CRLF normalization, side-by-side and unified layouts, inline changed-token highlights, ignore-case and trim-whitespace options, and a size guard to keep the browser responsive.
- **UUID Generator & Validator** — Generate 1–100 cryptographically random UUID v4 values using `crypto.randomUUID()` (with a `crypto.getRandomValues()` RFC 9562/4122 fallback), format as plain lines / quoted CSV / JSON array, toggle uppercase or hyphens, and validate existing UUID versions and variants.
- **Developer Documentation** — Built-in, searchable offline reference covering tool behavior, keyboard shortcuts, HTTP status codes, URL reserved characters, and how to contribute a new tool.
- **Light & Dark Themes** — Follows your system preference by default, with a manual toggle persisted in `localStorage`.
- **Accessible & Responsive** — Semantic HTML landmarks, skip link, keyboard shortcuts (`Ctrl/Cmd + Enter`, `Escape`), visible focus rings, `aria-live` announcements, reduced-motion support, and a collapsible mobile navigation drawer.

---

## Architecture

The codebase separates **pure, DOM-free tool logic** from **UI views**, so both the browser and Node.js unit tests execute the exact same modules:

```text
open-source-toolkit/
├── .github/
│   ├── ISSUE_TEMPLATE/         # Bug report & feature request forms
│   ├── pull_request_template.md
│   └── workflows/ci.yml        # Automated Node 20 & 22 checks + unit tests
├── .gitignore                  # Ignores OS, editor, log, and .env files
├── .nojekyll                   # Serves static files directly on GitHub Pages
├── index.html                  # Semantic shell, SEO metadata, theme pre-boot
├── package.json                # ESM config & zero-dependency npm scripts
├── LICENSE                     # MIT License
├── CONTRIBUTING.md             # Contributor guide
├── scripts/
│   ├── dev-server.js           # Zero-dependency local static HTTP server
│   └── check.js                # Syntax, import, and required-file checks
├── src/
│   ├── app.js                  # Hash router, mobile drawer, shortcuts
│   ├── styles/                 # Design tokens (light/dark), layout, components
│   ├── tools/                  # Pure DOM-free tool modules (unit-tested)
│   ├── docs/content.js         # Searchable docs & quick-reference tables
│   └── ui/                     # Accessible DOM views & shared helpers
└── tests/                      # Unit tests using Node's built-in test runner
```

---

## Installation & Local Usage

### Prerequisites

- [Node.js](https://nodejs.org/) **20 or newer** (for the local dev server, static checks, and `node --test`).
- No `npm install` step is needed because this project has zero external dependencies.

### Run Locally

```bash
git clone https://github.com/252gurtejsingh-ai/open-source-toolkit.git
cd open-source-toolkit
npm run dev
```

Open `http://127.0.0.1:3000` in your browser. (ES Modules require serving over HTTP rather than opening `index.html` directly via `file://`.)

To use a custom port:

```bash
PORT=8080 npm run dev
```

### Run Tests & Checks

```bash
# Run all unit tests
npm test

# Re-run tests automatically when files change
npm run test:watch

# Verify required files, JS syntax, and relative imports
npm run check
```

### Keyboard Shortcuts

- `Ctrl + Enter` (or `Cmd + Enter` on macOS) — Run the active tool's primary action (format, convert, compare, or generate).
- `Escape` — Close the navigation drawer on narrow viewports.

---

## Hosting (GitHub Pages)

Because the app uses static HTML, CSS, and native ES Modules with relative paths, hash routing (`#/json`, `#/base64`, etc.), and a `.nojekyll` file, it works on GitHub Pages with **no build step**:

1. Open your repository **Settings → Pages**.
2. Set **Source** to **Deploy from a branch**.
3. Select `main` and `/ (root)`, then save.

---

## Contributing

Contributions of all sizes are welcome—bug fixes, documentation improvements, accessibility refinements, tests, and new developer utilities.

Read [CONTRIBUTING.md](CONTRIBUTING.md) for:

- Setting up your fork and branch
- Following the 3-file pattern for adding a new tool
- Running checks and unit tests before opening a pull request

To report a bug or suggest a feature, use the templates under **Issues → New issue**.

---

## Future Development Roadmap

Planned ideas for future iterations (open for community feedback and pull requests):

- **Timestamp Converter** — Unix epoch (seconds/milliseconds) ↔ ISO 8601 and local timezone conversion.
- **Hash Generator** — Client-side SHA-256 / SHA-512 checksums using Web Crypto `subtle.digest()`.
- **Regex Tester** — Live match highlighting and capture-group inspection with ReDoS safety considerations.
- **JWT Inspector** — Local-only header and payload decoding (read-only inspection, clearly noting it does not verify signatures unless a key is provided).
- **Color Contrast Checker** — WCAG AA/AAA contrast ratio calculator for hex/RGB colors.
- **Automated browser tests** — End-to-end Playwright checks in CI alongside the existing Node unit tests.

---

## License

Licensed under the OSI-approved [MIT License](LICENSE).
Copyright (c) 2026 252gurtejsingh-ai.
