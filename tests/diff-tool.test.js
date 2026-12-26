import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSideBySideRows,
  computeDiff,
  diffInlineTokens,
} from '../src/tools/diff-tool.js';

describe('diff-tool', () => {
  it('detects identical texts and empty inputs as having no differences', () => {
    const empty = computeDiff('', '');
    assert.equal(empty.ok, true);
    assert.deepEqual(empty.stats, { added: 0, removed: 0, unchanged: 0, hasDifferences: false });

    const same = computeDiff('alpha\nbeta', 'alpha\nbeta');
    assert.equal(same.ok, true);
    assert.equal(same.stats.unchanged, 2);
    assert.equal(same.stats.hasDifferences, false);
  });

  it('tracks insertions, deletions, and unchanged lines using LCS', () => {
    const left = 'line1\nline2\nline3\nline4';
    const right = 'line1\nline2-edited\nline3\nline4\nline5';
    const result = computeDiff(left, right);

    assert.equal(result.ok, true);
    assert.deepEqual(result.stats, {
      added: 2,
      removed: 1,
      unchanged: 3,
      hasDifferences: true,
    });
  });

  it('handles ignoreCase and ignoreWhitespace options accurately', () => {
    const left = '  Hello World  \nSecond Line';
    const right = 'hello world\nsecond line';

    const strict = computeDiff(left, right);
    assert.equal(strict.stats.hasDifferences, true);

    const relaxed = computeDiff(left, right, { ignoreCase: true, ignoreWhitespace: true });
    assert.equal(relaxed.stats.hasDifferences, false);
    assert.equal(relaxed.stats.unchanged, 2);
  });

  it('normalizes CRLF line endings against LF', () => {
    const result = computeDiff('a\r\nb\r\nc', 'a\nb\nc');
    assert.equal(result.ok, true);
    assert.equal(result.stats.hasDifferences, false);
    assert.equal(result.stats.unchanged, 3);
  });

  it('pairs modified lines and highlights changed inline tokens', () => {
    const diff = computeDiff('theme: light\nkeep: yes', 'theme: dark\nkeep: yes');
    const rows = buildSideBySideRows(diff.entries);
    assert.equal(rows.length, 2);
    assert.equal(rows[0].type, 'change');

    const inline = diffInlineTokens('theme: light', 'theme: dark');
    assert.deepEqual(
      inline.leftSegments.filter((seg) => seg.changed).map((seg) => seg.text),
      ['light']
    );
    assert.deepEqual(
      inline.rightSegments.filter((seg) => seg.changed).map((seg) => seg.text),
      ['dark']
    );
  });

  it('guards against excessively large DP tables', () => {
    const left = Array.from({ length: 20 }, (_, i) => `left-${i}`).join('\n');
    const right = Array.from({ length: 20 }, (_, i) => `right-${i}`).join('\n');
    const result = computeDiff(left, right, { maxCells: 50 });
    assert.equal(result.ok, false);
    assert.equal(result.error.tooLarge, true);
  });
});
