import { createIcon } from './icons.js';
import { clearChildren, el } from './dom.js';

const STORAGE_KEY = 'ost-theme';
const THEME_COLORS = {
  light: '#f7f6f3',
  dark: '#111317',
};

function readStoredTheme() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function getCurrentTheme() {
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'dark' ? 'dark' : 'light';
}

export function applyTheme(theme, { persist = false } = {}) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', normalized);

  const meta = document.getElementById('meta-theme-color');
  if (meta) {
    meta.setAttribute('content', THEME_COLORS[normalized]);
  }

  if (persist) {
    saveTheme(normalized);
  }
}

export function renderThemeButton(button) {
  const current = getCurrentTheme();
  const next = current === 'dark' ? 'light' : 'dark';
  clearChildren(button);
  button.appendChild(createIcon(current === 'dark' ? 'sun' : 'moon'));
  button.appendChild(el('span', { className: 'theme-label' }, current === 'dark' ? 'Light' : 'Dark'));
  button.setAttribute('aria-label', `Switch to ${next} theme`);
  button.setAttribute('aria-pressed', current === 'dark' ? 'true' : 'false');
}

export function initThemeToggle(button, onAnnounce) {
  renderThemeButton(button);

  button.addEventListener('click', () => {
    const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next, { persist: true });
    renderThemeButton(button);
    if (onAnnounce) {
      onAnnounce(`Switched to ${next} theme`);
    }
  });

  if (window.matchMedia) {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', (event) => {
      // Only follow OS changes when the user hasn't picked a manual preference.
      if (!readStoredTheme()) {
        applyTheme(event.matches ? 'dark' : 'light');
        renderThemeButton(button);
      }
    });
  }
}
