/**
 * Pure line-level Longest Common Subsequence (LCS) text diff engine
 * with optional inline token highlighting for paired modified lines.
 */

export const MAX_LCS_CELLS = 1_000_000;
export const MAX_INLINE_TOKENS = 260;

export const SAMPLE_LEFT_TEXT = `name: open-source-toolkit
license: MIT
theme: light
features:
  - json formatter
  - base64 encoder
  - url encoder
notes: Run locally in your browser.`;

export const SAMPLE_RIGHT_TEXT = `name: open-source-toolkit
license: MIT
theme: dark
features:
  - json formatter
  - base64 encoder
  - url encoder
  - text comparison
  - uuid generator
notes: Run locally in your browser with zero tracking.`;

function splitLines(text) {
  if (text.length === 0) {
    return [];
  }
  return text.replace(/\r\n?/g, '\n').split('\n');
}

function normalizeForCompare(line, { ignoreCase = false, ignoreWhitespace = false } = {}) {
  let normalized = ignoreWhitespace ? line.trim() : line;
  if (ignoreCase) {
    normalized = normalized.toLowerCase();
  }
  return normalized;
}

function computeLcsOps(leftKeys, rightKeys, maxCells) {
  const n = leftKeys.length;
  const m = rightKeys.length;

  let prefix = 0;
  while (prefix < n && prefix < m && leftKeys[prefix] === rightKeys[prefix]) {
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < n - prefix &&
    suffix < m - prefix &&
    leftKeys[n - 1 - suffix] === rightKeys[m - 1 - suffix]
  ) {
    suffix += 1;
  }

  const midLeftLen = n - prefix - suffix;
  const midRightLen = m - prefix - suffix;

  if (midLeftLen * midRightLen > maxCells) {
    return { tooLarge: true };
  }

  const ops = [];
  for (let i = 0; i < prefix; i += 1) {
    ops.push({ type: 'equal', leftIndex: i, rightIndex: i });
  }

  const width = midRightLen + 1;
  const dp = new Int32Array((midLeftLen + 1) * width);

  for (let i = midLeftLen - 1; i >= 0; i -= 1) {
    const leftVal = leftKeys[prefix + i];
    const rowOffset = i * width;
    const nextRowOffset = (i + 1) * width;
    for (let j = midRightLen - 1; j >= 0; j -= 1) {
      if (leftVal === rightKeys[prefix + j]) {
        dp[rowOffset + j] = dp[nextRowOffset + j + 1] + 1;
      } else {
        const down = dp[nextRowOffset + j];
        const right = dp[rowOffset + j + 1];
        dp[rowOffset + j] = down >= right ? down : right;
      }
    }
  }

  let i = 0;
  let j = 0;
  while (i < midLeftLen && j < midRightLen) {
    if (leftKeys[prefix + i] === rightKeys[prefix + j]) {
      ops.push({ type: 'equal', leftIndex: prefix + i, rightIndex: prefix + j });
      i += 1;
      j += 1;
    } else if (dp[(i + 1) * width + j] >= dp[i * width + (j + 1)]) {
      ops.push({ type: 'remove', leftIndex: prefix + i, rightIndex: null });
      i += 1;
    } else {
      ops.push({ type: 'add', leftIndex: null, rightIndex: prefix + j });
      j += 1;
    }
  }

  while (i < midLeftLen) {
    ops.push({ type: 'remove', leftIndex: prefix + i, rightIndex: null });
    i += 1;
  }
  while (j < midRightLen) {
    ops.push({ type: 'add', leftIndex: null, rightIndex: prefix + j });
    j += 1;
  }

  for (let k = 0; k < suffix; k += 1) {
    ops.push({
      type: 'equal',
      leftIndex: n - suffix + k,
      rightIndex: m - suffix + k,
    });
  }

  return { tooLarge: false, ops };
}

function tokenizeInline(line) {
  return line.match(/\s+|\w+|[^\s\w]+/g) ?? [];
}

function mergeSegments(segments) {
  const merged = [];
  for (const seg of segments) {
    if (seg.text.length === 0) {
      continue;
    }
    const prev = merged[merged.length - 1];
    if (prev && prev.changed === seg.changed) {
      prev.text += seg.text;
    } else {
      merged.push({ text: seg.text, changed: seg.changed });
    }
  }
  return merged;
}

export function diffInlineTokens(leftText, rightText, options = {}) {
  const leftTokens = tokenizeInline(leftText);
  const rightTokens = tokenizeInline(rightText);

  if (leftTokens.length === 0 && rightTokens.length === 0) {
    return { leftSegments: [], rightSegments: [] };
  }

  if (leftTokens.length > MAX_INLINE_TOKENS || rightTokens.length > MAX_INLINE_TOKENS) {
    return {
      leftSegments: [{ text: leftText, changed: true }],
      rightSegments: [{ text: rightText, changed: true }],
    };
  }

  const leftKeys = leftTokens.map((tok) => normalizeForCompare(tok, options));
  const rightKeys = rightTokens.map((tok) => normalizeForCompare(tok, options));
  const lcs = computeLcsOps(leftKeys, rightKeys, MAX_INLINE_TOKENS * MAX_INLINE_TOKENS);

  if (lcs.tooLarge) {
    return {
      leftSegments: [{ text: leftText, changed: true }],
      rightSegments: [{ text: rightText, changed: true }],
    };
  }

  const leftSegments = [];
  const rightSegments = [];
  for (const op of lcs.ops) {
    if (op.type === 'equal') {
      leftSegments.push({ text: leftTokens[op.leftIndex], changed: false });
      rightSegments.push({ text: rightTokens[op.rightIndex], changed: false });
    } else if (op.type === 'remove') {
      leftSegments.push({ text: leftTokens[op.leftIndex], changed: true });
    } else {
      rightSegments.push({ text: rightTokens[op.rightIndex], changed: true });
    }
  }

  return {
    leftSegments: mergeSegments(leftSegments),
    rightSegments: mergeSegments(rightSegments),
  };
}

export function computeDiff(leftText, rightText, options = {}) {
  const leftLines = splitLines(typeof leftText === 'string' ? leftText : '');
  const rightLines = splitLines(typeof rightText === 'string' ? rightText : '');

  const maxCells = options.maxCells ?? MAX_LCS_CELLS;
  const leftKeys = leftLines.map((line) => normalizeForCompare(line, options));
  const rightKeys = rightLines.map((line) => normalizeForCompare(line, options));

  const lcs = computeLcsOps(leftKeys, rightKeys, maxCells);
  if (lcs.tooLarge) {
    return {
      ok: false,
      error: {
        tooLarge: true,
        message:
          'Inputs are too large to diff directly in the browser without slowing down the tab. Try comparing smaller sections.',
      },
    };
  }

  let added = 0;
  let removed = 0;
  let unchanged = 0;

  const entries = lcs.ops.map((op) => {
    if (op.type === 'equal') {
      unchanged += 1;
      return {
        type: 'equal',
        leftNo: op.leftIndex + 1,
        rightNo: op.rightIndex + 1,
        text: rightLines[op.rightIndex],
        leftText: leftLines[op.leftIndex],
        rightText: rightLines[op.rightIndex],
      };
    }
    if (op.type === 'remove') {
      removed += 1;
      return {
        type: 'remove',
        leftNo: op.leftIndex + 1,
        rightNo: null,
        text: leftLines[op.leftIndex],
      };
    }
    added += 1;
    return {
      type: 'add',
      leftNo: null,
      rightNo: op.rightIndex + 1,
      text: rightLines[op.rightIndex],
    };
  });

  return {
    ok: true,
    entries,
    stats: {
      added,
      removed,
      unchanged,
      hasDifferences: added > 0 || removed > 0,
    },
  };
}

export function buildSideBySideRows(entries, options = {}) {
  const rows = [];
  let idx = 0;

  while (idx < entries.length) {
    const current = entries[idx];
    if (current.type === 'equal') {
      rows.push({
        type: 'equal',
        left: { lineNo: current.leftNo, segments: [{ text: current.leftText ?? current.text, changed: false }] },
        right: { lineNo: current.rightNo, segments: [{ text: current.rightText ?? current.text, changed: false }] },
      });
      idx += 1;
      continue;
    }

    const removes = [];
    const adds = [];
    while (idx < entries.length && entries[idx].type === 'remove') {
      removes.push(entries[idx]);
      idx += 1;
    }
    while (idx < entries.length && entries[idx].type === 'add') {
      adds.push(entries[idx]);
      idx += 1;
    }

    const pairCount = Math.max(removes.length, adds.length);
    for (let k = 0; k < pairCount; k += 1) {
      const rem = removes[k] ?? null;
      const add = adds[k] ?? null;

      if (rem && add) {
        const inline = diffInlineTokens(rem.text, add.text, options);
        rows.push({
          type: 'change',
          left: { lineNo: rem.leftNo, segments: inline.leftSegments },
          right: { lineNo: add.rightNo, segments: inline.rightSegments },
        });
      } else if (rem) {
        rows.push({
          type: 'remove',
          left: { lineNo: rem.leftNo, segments: [{ text: rem.text, changed: false }] },
          right: null,
        });
      } else if (add) {
        rows.push({
          type: 'add',
          left: null,
          right: { lineNo: add.rightNo, segments: [{ text: add.text, changed: false }] },
        });
      }
    }
  }

  return rows;
}
