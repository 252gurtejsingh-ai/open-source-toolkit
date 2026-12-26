import { clearChildren } from './ui/dom.js';
import { createIcon } from './ui/icons.js';
import { initThemeToggle } from './ui/theme.js';
import { announce } from './ui/clipboard.js';
import { renderHomeView } from './ui/home-view.js';
import { renderJsonView } from './ui/json-view.js';
import { renderBase64View } from './ui/base64-view.js';
import { renderUrlView } from './ui/url-view.js';
import { renderDiffView } from './ui/diff-view.js';
import { renderUuidView } from './ui/uuid-view.js';
import { renderDocsView } from './ui/docs-view.js';

const APP_NAME = 'open-source-toolkit';

const ROUTES = new Map([
  ['/', { title: 'Developer Productivity Toolkit', render: renderHomeView }],
  ['/json', { title: 'JSON Formatter & Validator', render: renderJsonView }],
  ['/base64', { title: 'Base64 Encoder & Decoder', render: renderBase64View }],
  ['/url', { title: 'URL Encoder & Decoder', render: renderUrlView }],
  ['/diff', { title: 'Text Compare', render: renderDiffView }],
  ['/uuid', { title: 'UUID Generator & Validator', render: renderUuidView }],
  ['/docs', { title: 'Developer Documentation', render: renderDocsView }],
]);

let activePrimaryAction = null;

function normalizeRoute(hash) {
  const cleaned = hash.replace(/^#/, '') || '/';
  const [pathOnly] = cleaned.split('?');
  const withSlash = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`;
  return ROUTES.has(withSlash) ? withSlash : '/';
}

function hydrateStaticIcons() {
  const brandMark = document.querySelector('.brand-mark');
  if (brandMark) {
    brandMark.appendChild(createIcon('logo'));
  }

  const githubLink = document.getElementById('github-link');
  if (githubLink) {
    githubLink.appendChild(createIcon('github'));
  }

  const menuToggle = document.getElementById('menu-toggle');
  if (menuToggle) {
    menuToggle.appendChild(createIcon('menu'));
  }

  document.querySelectorAll('[data-icon]').forEach((slot) => {
    const iconName = slot.getAttribute('data-icon');
    if (iconName) {
      slot.appendChild(createIcon(iconName));
    }
  });
}

function setupMobileDrawer() {
  const menuToggle = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (!menuToggle || !sidebar || !backdrop) {
    return { close: () => {} };
  }

  const setOpen = (isOpen, { restoreFocus = false } = {}) => {
    sidebar.classList.toggle('is-open', isOpen);
    backdrop.hidden = !isOpen;
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    clearChildren(menuToggle);
    menuToggle.appendChild(createIcon(isOpen ? 'close' : 'menu'));

    if (!isOpen && restoreFocus) {
      menuToggle.focus();
    }
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = sidebar.classList.contains('is-open');
    setOpen(!isOpen);
  });

  backdrop.addEventListener('click', () => setOpen(false, { restoreFocus: true }));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
      setOpen(false, { restoreFocus: true });
    }
  });

  const media = window.matchMedia('(min-width: 861px)');
  media.addEventListener('change', (event) => {
    if (event.matches) {
      setOpen(false);
    }
  });

  return { close: () => setOpen(false) };
}

function renderActiveRoute({ focusMain = false } = {}) {
  const routeKey = normalizeRoute(window.location.hash);
  const route = ROUTES.get(routeKey);
  const root = document.getElementById('view-root');
  if (!root || !route) {
    return;
  }

  document.querySelectorAll('.nav-link[data-route]').forEach((link) => {
    if (link.dataset.route === routeKey) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  clearChildren(root);
  const result = route.render();
  root.appendChild(result.node);
  activePrimaryAction = typeof result.onPrimaryAction === 'function' ? result.onPrimaryAction : null;
  document.title = `${route.title} — ${APP_NAME}`;

  if (focusMain) {
    const main = document.getElementById('main-content');
    if (main) {
      main.focus({ preventScroll: false });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
}

function init() {
  hydrateStaticIcons();

  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    initThemeToggle(themeToggle, announce);
  }

  const drawer = setupMobileDrawer();

  window.addEventListener('hashchange', () => {
    drawer.close();
    renderActiveRoute({ focusMain: true });
  });

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => drawer.close());
  });

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && activePrimaryAction) {
      event.preventDefault();
      activePrimaryAction();
    }
  });

  renderActiveRoute({ focusMain: false });
}

init();
