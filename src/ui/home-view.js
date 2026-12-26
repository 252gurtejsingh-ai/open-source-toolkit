import { el } from './dom.js';
import { createIcon } from './icons.js';

const TOOL_CARDS = [
  {
    route: '#/json',
    icon: 'braces',
    title: 'JSON Formatter & Validator',
    description:
      'Pretty-print, minify, sort keys, and validate JSON with line and column error reporting.',
  },
  {
    route: '#/base64',
    icon: 'binary',
    title: 'Base64 Encoder & Decoder',
    description:
      'Convert UTF-8 text and Unicode safely with standard or URL-safe Base64 and strict validation.',
  },
  {
    route: '#/url',
    icon: 'link',
    title: 'URL Encoder & Decoder',
    description:
      'Encode full URLs or individual components, toggle form-space handling, and inspect query parameters.',
  },
  {
    route: '#/diff',
    icon: 'diff',
    title: 'Text Compare',
    description:
      'Compare two blocks of text with line-level LCS diffing, inline highlights, and side-by-side or unified views.',
  },
  {
    route: '#/uuid',
    icon: 'fingerprint',
    title: 'UUID Generator & Validator',
    description:
      'Generate cryptographically random UUID v4 values in bulk and validate existing UUID versions and variants.',
  },
  {
    route: '#/docs',
    icon: 'book',
    title: 'Developer Documentation',
    description:
      'Searchable references covering encodings, HTTP status codes, JSON errors, and contributing a new tool.',
  },
];

export function renderHomeView() {
  const hero = el(
    'section',
    { className: 'hero' },
    el('p', { className: 'hero-eyebrow' }, 'MIT Licensed · Browser-Only'),
    el('h1', { className: 'hero-title' }, 'Practical developer tools, zero clutter.'),
    el(
      'p',
      { className: 'hero-subtitle' },
      'A free, open-source toolkit for everyday formatting, encoding, comparing, and debugging. Everything runs locally in your browser with no accounts, no ads, and no server requests.'
    ),
    el(
      'div',
      { className: 'hero-actions' },
      el('a', { className: 'btn btn-primary', href: '#/json' }, 'Open JSON Formatter'),
      el('a', { className: 'btn btn-secondary', href: '#/docs' }, 'Browse Developer Docs')
    )
  );

  const grid = el(
    'div',
    { className: 'tool-grid' },
    TOOL_CARDS.map((card) =>
      el(
        'a',
        { className: 'tool-card', href: card.route },
        el(
          'div',
          { className: 'tool-card-top' },
          el('span', { className: 'tool-card-icon' }, createIcon(card.icon)),
          el('span', { className: 'tool-card-arrow', 'aria-hidden': 'true' }, '→')
        ),
        el(
          'div',
          {},
          el('h2', { className: 'tool-card-title' }, card.title),
          el('p', { className: 'tool-card-text' }, card.description)
        )
      )
    )
  );

  const principles = el(
    'section',
    { className: 'principles-row', 'aria-label': 'Project principles' },
    el(
      'div',
      { className: 'principle' },
      el('h3', {}, 'Local processing'),
      el(
        'p',
        {},
        'Paste JSON payloads, URLs, or text snippets knowing they stay inside your browser tab.'
      )
    ),
    el(
      'div',
      { className: 'principle' },
      el('h3', {}, 'Tested pure logic'),
      el(
        'p',
        {},
        'Each tool separates computation from DOM code so unit tests run directly with node --test.'
      )
    ),
    el(
      'div',
      { className: 'principle' },
      el('h3', {}, 'Beginner-friendly open source'),
      el(
        'p',
        {},
        'Built with plain HTML, CSS, and ES Modules—no heavy build step required to understand or contribute.'
      )
    )
  );

  return {
    node: el(
      'div',
      {},
      hero,
      el('section', { 'aria-labelledby': 'tools-directory-heading' }, el('h2', { id: 'tools-directory-heading', className: 'section-heading' }, 'Included tools & reference'), grid),
      principles
    ),
    onPrimaryAction: null,
  };
}
