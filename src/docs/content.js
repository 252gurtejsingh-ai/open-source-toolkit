/**
 * Structured developer documentation and quick-reference content.
 * Pure module so search and category filtering can be unit tested.
 */

export const DOC_CATEGORIES = ['All', 'Guides', 'Tool Reference', 'Cheat Sheets', 'Contributing'];

export const DOC_ARTICLES = [
  {
    id: 'getting-started',
    category: 'Guides',
    title: 'Getting Started & Keyboard Shortcuts',
    summary:
      'Every tool in open-source-toolkit executes inside your browser tab using standard Web APIs. No data leaves your machine.',
    bullets: [
      'Press Ctrl + Enter (Cmd + Enter on macOS) to run the active tool action.',
      'Press Escape to close the navigation drawer on mobile screens.',
      'Use the top-right theme button to toggle light or dark mode; your choice persists locally.',
      'All sample buttons load self-contained example data so you can explore each tool immediately.',
    ],
    code: {
      label: 'Run locally with Node.js >= 20',
      content: 'npm run dev      # Start local server at http://127.0.0.1:3000\nnpm test         # Run unit tests with node --test\nnpm run check    # Verify syntax, local imports, and required files',
    },
  },
  {
    id: 'json-guide',
    category: 'Tool Reference',
    title: 'JSON Syntax & Common Errors',
    summary:
      'JSON follows RFC 8259, which is stricter than JavaScript object literals. Most parse errors come from one of four small mistakes.',
    bullets: [
      'Strings and property keys must use double quotes ("), never single quotes.',
      'Trailing commas after the last object property or array item are invalid.',
      'Comments (// or /* ... */) and undefined values are not part of standard JSON.',
      'Numbers cannot have leading zeros (use 0.5 instead of .5) or NaN/Infinity.',
    ],
    code: {
      label: 'Valid vs invalid JSON',
      content: '// Invalid\n{ name: \'Ada\', active: true, }\n\n// Valid\n{\n  "name": "Ada",\n  "active": true\n}',
    },
  },
  {
    id: 'base64-guide',
    category: 'Tool Reference',
    title: 'Base64 & UTF-8 Encoding Explained',
    summary:
      'Base64 converts binary bytes into ASCII text. Note that Base64 is an encoding for transport, not encryption—anyone can decode it.',
    bullets: [
      'Browser btoa() throws on characters outside Latin-1 (such as accented scripts, Devanagari, or emojis). This toolkit encodes text through TextEncoder into UTF-8 bytes first.',
      'URL-safe Base64 replaces "+" with "-" and "/" with "_" so tokens travel safely in URLs and JWTs.',
      'Optional padding removal omits trailing "=" characters; the decoder restores padding automatically.',
      'Enable "Ignore whitespace" when decoding MIME-wrapped Base64 split across multiple lines.',
    ],
    code: {
      label: 'UTF-8-safe encoding pattern',
      content: 'const bytes = new TextEncoder().encode("Hello नमस्ते");\nlet binary = "";\nfor (const b of bytes) binary += String.fromCharCode(b);\nconst encoded = btoa(binary);',
    },
  },
  {
    id: 'url-guide',
    category: 'Tool Reference',
    title: 'encodeURI vs encodeURIComponent',
    summary:
      'Choosing the wrong URL encoder either breaks query delimiters or leaves special characters unescaped.',
    bullets: [
      'Use Component mode (encodeURIComponent) for individual query parameter names, values, or path segments.',
      'Use Full URL mode (encodeURI) when encoding an entire URL while keeping delimiters like ://, /, ?, &, =, and # intact.',
      'Toggle "Spaces as +" when working with application/x-www-form-urlencoded payloads.',
    ],
    table: {
      headers: ['Character group', 'encodeURI (Full URL)', 'encodeURIComponent (Component)'],
      rows: [
        ['A-Z  a-z  0-9  - _ . ! ~ * \' ( )', 'Unchanged', 'Unchanged'],
        ['; , / ? : @ & = + $ #', 'Unchanged', 'Percent-encoded (%3B, %2F, ...)'],
        ['Space & non-ASCII UTF-8', 'Percent-encoded (%20, ...)', 'Percent-encoded (%20, ...)'],
      ],
    },
  },
  {
    id: 'diff-guide',
    category: 'Tool Reference',
    title: 'How Line-Level Diffing Works',
    summary:
      'The Text Compare tool uses a Longest Common Subsequence (LCS) algorithm to identify minimal insertions and deletions rather than comparing lines only by index.',
    bullets: [
      'CRLF (Windows) and CR line endings are normalized to LF before comparison.',
      'Common prefix and suffix lines are skipped upfront for faster diffing of localized edits.',
      'Paired modified lines in Side-by-side mode receive token-level inline highlighting.',
      'A matrix cell limit guards against freezing the browser tab on very large inputs.',
    ],
  },
  {
    id: 'uuid-guide',
    category: 'Tool Reference',
    title: 'UUID v4 Anatomy & Randomness',
    summary:
      'A canonical UUID v4 contains 128 bits formatted as 8-4-4-4-12 hexadecimal digits (36 characters with hyphens).',
    bullets: [
      'The 13th hex digit (first character of the 3rd group) is always "4" for version 4.',
      'The 17th hex digit (first character of the 4th group) is always 8, 9, a, or b for the RFC 9562/4122 variant.',
      'Generation uses crypto.randomUUID() with a crypto.getRandomValues() fallback—never Math.random().',
    ],
    code: {
      label: 'Example UUID v4 structure',
      content: 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx\n              ^    ^\n         version 4 variant (8, 9, a, or b)',
    },
  },
  {
    id: 'http-status-codes',
    category: 'Cheat Sheets',
    title: 'HTTP Status Codes Quick Reference',
    summary: 'Common HTTP response status codes encountered while building and debugging APIs.',
    table: {
      headers: ['Code', 'Name', 'Typical meaning'],
      rows: [
        ['200', 'OK', 'Request succeeded and response body carries the result.'],
        ['201', 'Created', 'New resource created (often returned after POST).'],
        ['204', 'No Content', 'Succeeded with no response body (common for DELETE).'],
        ['301 / 302', 'Moved / Found', 'Permanent or temporary redirect to another URL.'],
        ['304', 'Not Modified', 'Cached representation is still valid.'],
        ['400', 'Bad Request', 'Malformed syntax, invalid JSON, or missing parameters.'],
        ['401', 'Unauthorized', 'Authentication is required or credentials failed.'],
        ['403', 'Forbidden', 'Authenticated, but not permitted to access this resource.'],
        ['404', 'Not Found', 'The requested resource does not exist.'],
        ['409', 'Conflict', 'Request conflicts with current server state (e.g. duplicate key).'],
        ['422', 'Unprocessable Content', 'Syntax was valid, but semantic validation failed.'],
        ['429', 'Too Many Requests', 'Client exceeded the API rate limit.'],
        ['500', 'Internal Server Error', 'Unexpected server-side failure.'],
        ['502 / 503', 'Bad Gateway / Unavailable', 'Upstream error or server temporarily overloaded/down.'],
      ],
    },
  },
  {
    id: 'url-reserved-chars',
    category: 'Cheat Sheets',
    title: 'URL Reserved Characters (RFC 3986)',
    summary: 'Characters with special structural meaning inside URIs that should be percent-encoded inside data values.',
    table: {
      headers: ['Char', 'Encoded', 'Role in URI'],
      rows: [
        [':', '%3A', 'Separates scheme, host/port, or userinfo'],
        ['/', '%2F', 'Separates path segments'],
        ['?', '%3F', 'Starts the query string'],
        ['#', '%23', 'Starts the fragment identifier'],
        ['&', '%26', 'Separates query key/value pairs'],
        ['=', '%3D', 'Separates query key and value'],
        ['+', '%2B', 'Often interpreted as space in form query strings'],
        ['%', '%25', 'Introduces a percent-encoded byte sequence'],
      ],
    },
  },
  {
    id: 'adding-a-tool',
    category: 'Contributing',
    title: 'Adding a New Tool to This Toolkit',
    summary:
      'Every tool follows the same three-file pattern so logic stays easy to review, test, and maintain without build tooling.',
    bullets: [
      'Create pure, DOM-free logic in src/tools/<name>-tool.js with clear error objects.',
      'Write unit tests in tests/<name>-tool.test.js using node:test and node:assert/strict.',
      'Build an accessible view renderer in src/ui/<name>-view.js reusing existing CSS classes and tokens.',
      'Register the new route in src/app.js and add its navigation link in index.html.',
      'Run npm test && npm run check before opening a pull request.',
    ],
    code: {
      label: 'Minimal pure tool test template',
      content: 'import { describe, it } from \'node:test\';\nimport assert from \'node:assert/strict\';\n\ndescribe(\'my-tool\', () => {\n  it(\'handles expected input\', () => {\n    assert.equal(1 + 1, 2);\n  });\n});',
    },
  },
];

export function filterDocs(articles, { query = '', category = 'All' } = {}) {
  const normalizedQuery = query.trim().toLowerCase();

  return articles.filter((article) => {
    if (category !== 'All' && article.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystackParts = [
      article.title,
      article.category,
      article.summary,
      ...(article.bullets ?? []),
      article.code ? article.code.content : '',
      ...(article.table ? article.table.rows.flat() : []),
    ];

    return haystackParts.join(' ').toLowerCase().includes(normalizedQuery);
  });
}
