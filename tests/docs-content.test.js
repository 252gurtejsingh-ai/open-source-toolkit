import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DOC_ARTICLES, DOC_CATEGORIES, filterDocs } from '../src/docs/content.js';

describe('docs content', () => {
  it('contains unique IDs and valid categories for every article', () => {
    const ids = DOC_ARTICLES.map((a) => a.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const article of DOC_ARTICLES) {
      assert.ok(DOC_CATEGORIES.includes(article.category), `Unknown category: ${article.category}`);
      assert.ok(article.title.length > 0);
      assert.ok(article.summary.length > 0);
    }
  });

  it('filters by category and full-text query', () => {
    const cheatSheets = filterDocs(DOC_ARTICLES, { category: 'Cheat Sheets' });
    assert.ok(cheatSheets.length >= 2);
    assert.ok(cheatSheets.every((a) => a.category === 'Cheat Sheets'));

    const httpMatch = filterDocs(DOC_ARTICLES, { query: '429' });
    assert.ok(httpMatch.some((a) => a.id === 'http-status-codes'));

    const none = filterDocs(DOC_ARTICLES, { query: 'nonexistent-keyword-xyz-999' });
    assert.equal(none.length, 0);
  });
});
