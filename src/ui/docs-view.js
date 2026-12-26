import { DOC_ARTICLES, DOC_CATEGORIES, filterDocs } from '../docs/content.js';
import { clearChildren, el } from './dom.js';
import { createIcon } from './icons.js';
import { copyText } from './clipboard.js';

function renderArticleCard(article) {
  const parts = [
    el('div', { className: 'doc-card-meta' }, el('span', { className: 'doc-category' }, article.category)),
    el('h2', {}, article.title),
    el('p', {}, article.summary),
  ];

  if (article.bullets && article.bullets.length > 0) {
    parts.push(el('ul', {}, article.bullets.map((item) => el('li', {}, item))));
  }

  if (article.table) {
    parts.push(
      el(
        'div',
        { className: 'table-scroll', style: 'margin-top: 12px;' },
        el(
          'table',
          { className: 'data-table' },
          el(
            'thead',
            {},
            el('tr', {}, article.table.headers.map((header) => el('th', { scope: 'col' }, header)))
          ),
          el(
            'tbody',
            {},
            article.table.rows.map((row) =>
              el(
                'tr',
                {},
                row.map((cell, index) => el('td', { className: index === 0 ? 'mono-cell' : '' }, cell))
              )
            )
          )
        )
      )
    );
  }

  if (article.code) {
    parts.push(
      el(
        'div',
        { className: 'doc-code-wrap' },
        el(
          'div',
          { className: 'doc-code-header' },
          el('span', {}, article.code.label),
          el(
            'button',
            {
              className: 'btn btn-ghost btn-sm',
              type: 'button',
              onClick: () => copyText(article.code.content, 'Snippet copied'),
            },
            createIcon('copy'),
            'Copy'
          )
        ),
        el('pre', {}, el('code', {}, article.code.content))
      )
    );
  }

  return el('article', { className: 'doc-card', id: `doc-${article.id}` }, parts);
}

export function renderDocsView() {
  let activeCategory = 'All';

  const searchInput = el('input', {
    id: 'docs-search-input',
    className: 'docs-search',
    type: 'search',
    placeholder: 'Search guides, status codes, JSON tips, or contributing steps…',
    'aria-label': 'Search developer documentation',
  });

  const categoryButtons = DOC_CATEGORIES.map((category) =>
    el(
      'button',
      {
        type: 'button',
        'aria-pressed': category === activeCategory ? 'true' : 'false',
        onClick: () => {
          activeCategory = category;
          categoryButtons.forEach((btn, idx) => {
            btn.setAttribute('aria-pressed', DOC_CATEGORIES[idx] === activeCategory ? 'true' : 'false');
          });
          renderList();
        },
      },
      category
    )
  );

  const countLabel = el('span', { className: 'meta-chip', id: 'docs-result-count' });
  const listContainer = el('div', { className: 'docs-grid', id: 'docs-list' });

  const renderList = () => {
    const matches = filterDocs(DOC_ARTICLES, {
      query: searchInput.value,
      category: activeCategory,
    });
    countLabel.textContent = `${matches.length} ${matches.length === 1 ? 'article' : 'articles'}`;
    clearChildren(listContainer);

    if (matches.length === 0) {
      listContainer.appendChild(
        el(
          'div',
          { className: 'panel-section' },
          el('p', { className: 'empty-state' }, 'No documentation entries match your search. Try another keyword or select "All".')
        )
      );
      return;
    }

    matches.forEach((article) => listContainer.appendChild(renderArticleCard(article)));
  };

  searchInput.addEventListener('input', renderList);
  renderList();

  const view = el(
    'section',
    {},
    el(
      'div',
      { className: 'tool-header' },
      el(
        'div',
        {},
        el('h1', { className: 'tool-title' }, 'Developer Documentation'),
        el(
          'p',
          { className: 'tool-description' },
          'Offline-ready guides, quick reference tables, and a step-by-step walkthrough for adding new tools.'
        )
      ),
      countLabel
    ),
    el(
      'div',
      { className: 'docs-controls' },
      searchInput,
      el('div', { className: 'segmented', role: 'group', 'aria-label': 'Filter by category' }, categoryButtons)
    ),
    listContainer
  );

  return { node: view, onPrimaryAction: null };
}
