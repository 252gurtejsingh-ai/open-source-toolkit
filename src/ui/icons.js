/**
 * Minimal stroke-based SVG icon registry (zero external dependencies).
 * All paths are static, trusted constants rendered on a 24x24 viewBox.
 */

const ICON_PATHS = {
  logo: '<path d="M9 7l-5 5 5 5"/><path d="M15 7l5 5-5 5"/><path d="M13.5 5.5l-3 13"/>',
  home: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5"/>',
  braces:
    '<path d="M8 4H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1"/><path d="M16 4h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1"/>',
  binary:
    '<rect x="5" y="4" width="5" height="7" rx="1"/><path d="M15 4v7"/><path d="M13 4h2"/><path d="M13 11h4"/><path d="M6 14v6"/><path d="M4.5 14H6"/><path d="M4.5 20H8"/><rect x="13" y="13" width="5" height="7" rx="1"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11 4.93"/><path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07L13 19.07"/>',
  diff: '<path d="M12 4v16"/><path d="M5 8h4"/><path d="M7 6v4"/><path d="M5 16h4"/><path d="M15 10h4"/><path d="M15 14h4"/>',
  fingerprint:
    '<path d="M12 3a7 7 0 0 0-7 7v2"/><path d="M19 10a7 7 0 0 0-2.1-5"/><path d="M9 10a3 3 0 0 1 6 0v3c0 3-1 6-2 8"/><path d="M5.5 16c.5 1.8 1 3.3 1.7 4.5"/><path d="M12 10v4c0 2.5-.5 4.8-1.5 6.8"/><path d="M18.2 14c-.2 2.2-.8 4.4-1.7 6.3"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5V21"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',
  menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><path d="M12 16h.01"/>',
  warning: '<path d="M12 3L2.5 20h19z"/><path d="M12 9v5"/><path d="M12 17h.01"/>',
  swap: '<path d="M7 7h12l-3.5-3.5"/><path d="M17 17H5l3.5 3.5"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  refresh: '<path d="M20 11a8 8 0 1 0 2 5.3"/><path d="M20 4v7h-7"/>',
  github:
    '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
};

export function createIcon(name) {
  const paths = ICON_PATHS[name];
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.9');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.innerHTML = paths ?? '';
  return svg;
}
