# Contributing to open-source-toolkit

Thank you for considering a contribution. This repository is intentionally simple—plain HTML, Vanilla CSS, native ES Modules, and Node's built-in test runner—so it stays approachable for first-time and experienced contributors alike.

## Ways to Contribute

- **Report a bug** using the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.yml).
- **Suggest a feature or tool** using the [Feature Request template](.github/ISSUE_TEMPLATE/feature_request.yml).
- **Improve documentation** in `README.md`, `CONTRIBUTING.md`, or `src/docs/content.js`.
- **Add tests** covering tricky edge cases in `tests/`.
- **Fix an issue or add a new tool** following the architecture below.

## Local Development Setup

You need **Node.js 20+** and Git. There are no npm packages to install.

```bash
# 1. Fork the repository on GitHub, then clone your fork
git clone https://github.com/<your-username>/open-source-toolkit.git
cd open-source-toolkit

# 2. Create a descriptive branch
git checkout -b fix/json-error-message

# 3. Run the local server
npm run dev
```

Visit `http://127.0.0.1:3000` to test your changes in the browser.

## Before Opening a Pull Request

Run both commands and make sure they pass:

```bash
npm run check
npm test
```

GitHub Actions automatically runs these checks on every push to `main` and every pull request against Node.js 20 and 22.

## Adding a New Tool

To keep the codebase easy to review and maintain, every tool follows a three-file pattern:

1. **Pure logic (`src/tools/<name>-tool.js`)**
   - Keep computation completely DOM-free so it runs in both browsers and `node --test`.
   - Return structured results (for example, `{ ok: true, output }` or `{ ok: false, error: { message } }`) rather than throwing unhandled errors for invalid user input.
   - Prefer standard Web APIs (such as `TextEncoder`, `URLSearchParams`, and `crypto.randomUUID()`).

2. **Unit tests (`tests/<name>-tool.test.js`)**
   - Use `node:test` and `node:assert/strict`.
   - Cover normal inputs, Unicode/empty inputs, boundary values, and invalid inputs.

3. **Accessible view (`src/ui/<name>-view.js`)**
   - Reuse existing CSS classes and design tokens from `src/styles/`.
   - Associate every `<label>` with its control via `htmlFor`/`id`.
   - Announce important results and errors with `announce()` from `src/ui/clipboard.js`.
   - Verify the view works in **both light and dark themes** and on narrow mobile widths.

4. **Register the tool**
   - Add the route in `src/app.js`.
   - Add a navigation link in `index.html` and a card in `src/ui/home-view.js`.
   - Optionally add a short reference entry in `src/docs/content.js`.

## Guidelines

- Keep pull requests focused on one change or fix.
- Do not add external dependencies, tracking, or remote API calls without discussing it in an issue first.
- Never paste real secrets, tokens, or private user data into issue reports or tests.
- Be respectful and constructive in reviews and issue discussions.
