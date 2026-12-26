import {
  SAMPLE_LEFT_TEXT,
  SAMPLE_RIGHT_TEXT,
  buildSideBySideRows,
  computeDiff,
} from '../tools/diff-tool.js';
import { clearChildren, el } from './dom.js';
import { createIcon } from './icons.js';
import { announce } from './clipboard.js';

function renderSegments(segments, markClass) {
  return segments.map((segment) =>
    segment.changed ? el('mark', { className: markClass }, segment.text) : segment.text
  );
}

export function renderDiffView() {
  let layoutMode = 'split';

  const leftArea = el('textarea', {
    id: 'diff-left-input',
    className: 'code-input compact',
    placeholder: 'Paste original text here',
    spellcheck: 'false',
    'aria-label': 'Original text',
  });

  const rightArea = el('textarea', {
    id: 'diff-right-input',
    className: 'code-input compact',
    placeholder: 'Paste modified text here',
    spellcheck: 'false',
    'aria-label': 'Modified text',
  });

  const splitBtn = el('button', { id: 'diff-view-split', type: 'button', 'aria-pressed': 'true' }, 'Side by side');
  const unifiedBtn = el('button', { id: 'diff-view-unified', type: 'button', 'aria-pressed': 'false' }, 'Unified');
  const ignoreCaseToggle = el('input', { id: 'diff-ignore-case', type: 'checkbox' });
  const ignoreWsToggle = el('input', { id: 'diff-ignore-ws', type: 'checkbox' });
  const summaryBar = el('div', { id: 'diff-summary', className: 'diff-summary' });
  const outputContainer = el('div', { id: 'diff-output-body' });
  const statusBanner = el('div', {
    id: 'diff-status',
    className: 'status-banner',
    role: 'status',
    'aria-live': 'polite',
    hidden: true,
  });

  const setBanner = (variant, title, detail) => {
    statusBanner.hidden = false;
    statusBanner.className = `status-banner is-${variant}`;
    clearChildren(statusBanner);
    statusBanner.appendChild(createIcon(variant === 'success' ? 'check' : variant === 'warning' ? 'warning' : 'alert'));
    statusBanner.appendChild(el('div', {}, el('strong', {}, `${title}: `), detail));
  };

  const renderUnifiedTable = (entries) => {
    const tbody = el(
      'tbody',
      {},
      entries.map((entry) => {
        const rowClass =
          entry.type === 'add' ? 'diff-row-add' : entry.type === 'remove' ? 'diff-row-del' : '';
        const sign = entry.type === 'add' ? '+' : entry.type === 'remove' ? '−' : ' ';
        return el(
          'tr',
          { className: rowClass },
          el('td', { className: 'diff-gutter' }, entry.leftNo ?? ''),
          el('td', { className: 'diff-gutter' }, entry.rightNo ?? ''),
          el('td', { className: 'diff-sign', 'aria-hidden': 'true' }, sign),
          el('td', {}, entry.text.length > 0 ? entry.text : ' ')
        );
      })
    );

    return el(
      'div',
      { className: 'table-scroll' },
      el('table', { className: 'diff-table', 'aria-label': 'Unified text diff' }, tbody)
    );
  };

  const renderSplitTable = (entries, options) => {
    const rows = buildSideBySideRows(entries, options);
    const tbody = el(
      'tbody',
      {},
      rows.map((row) => {
        const leftGutterClass =
          row.left === null
            ? 'diff-gutter diff-cell-empty'
            : row.type === 'remove' || row.type === 'change'
              ? 'diff-gutter diff-cell-del'
              : 'diff-gutter';
        const leftTextClass =
          row.left === null
            ? 'diff-cell-empty'
            : row.type === 'remove' || row.type === 'change'
              ? 'diff-cell-del'
              : '';
        const rightGutterClass =
          row.right === null
            ? 'diff-gutter diff-divider diff-cell-empty'
            : row.type === 'add' || row.type === 'change'
              ? 'diff-gutter diff-divider diff-cell-add'
              : 'diff-gutter diff-divider';
        const rightTextClass =
          row.right === null
            ? 'diff-cell-empty'
            : row.type === 'add' || row.type === 'change'
              ? 'diff-cell-add'
              : '';

        return el(
          'tr',
          {},
          el('td', { className: leftGutterClass }, row.left ? row.left.lineNo : ''),
          el(
            'td',
            { className: leftTextClass },
            row.left ? renderSegments(row.left.segments, 'diff-mark-del') : ''
          ),
          el('td', { className: rightGutterClass }, row.right ? row.right.lineNo : ''),
          el(
            'td',
            { className: rightTextClass },
            row.right ? renderSegments(row.right.segments, 'diff-mark-add') : ''
          )
        );
      })
    );

    return el(
      'div',
      { className: 'table-scroll' },
      el('table', { className: 'diff-table', 'aria-label': 'Side-by-side text diff' }, tbody)
    );
  };

  const runCompare = () => {
    const options = {
      ignoreCase: ignoreCaseToggle.checked,
      ignoreWhitespace: ignoreWsToggle.checked,
    };

    const result = computeDiff(leftArea.value, rightArea.value, options);
    clearChildren(summaryBar);
    clearChildren(outputContainer);

    if (!result.ok) {
      setBanner('error', 'Comparison limit reached', result.error.message);
      announce(result.error.message);
      return;
    }

    summaryBar.appendChild(el('span', { className: 'diff-badge is-add' }, `+${result.stats.added} added`));
    summaryBar.appendChild(el('span', { className: 'diff-badge is-del' }, `−${result.stats.removed} removed`));
    summaryBar.appendChild(el('span', { className: 'diff-badge is-same' }, `${result.stats.unchanged} unchanged`));

    if (leftArea.value.length === 0 && rightArea.value.length === 0) {
      statusBanner.hidden = true;
      outputContainer.appendChild(
        el('p', { className: 'empty-state' }, 'Enter original and modified text above, then click Compare.')
      );
      return;
    }

    if (!result.stats.hasDifferences) {
      setBanner('success', 'No differences', 'Both texts match under the current comparison options.');
    } else {
      statusBanner.hidden = true;
    }

    outputContainer.appendChild(
      layoutMode === 'unified'
        ? renderUnifiedTable(result.entries)
        : renderSplitTable(result.entries, options)
    );

    announce(
      `Diff complete: ${result.stats.added} added, ${result.stats.removed} removed, ${result.stats.unchanged} unchanged.`
    );
  };

  splitBtn.addEventListener('click', () => {
    layoutMode = 'split';
    splitBtn.setAttribute('aria-pressed', 'true');
    unifiedBtn.setAttribute('aria-pressed', 'false');
    if (leftArea.value.length > 0 || rightArea.value.length > 0) {
      runCompare();
    }
  });

  unifiedBtn.addEventListener('click', () => {
    layoutMode = 'unified';
    splitBtn.setAttribute('aria-pressed', 'false');
    unifiedBtn.setAttribute('aria-pressed', 'true');
    if (leftArea.value.length > 0 || rightArea.value.length > 0) {
      runCompare();
    }
  });

  ignoreCaseToggle.addEventListener('change', () => {
    if (leftArea.value.length > 0 || rightArea.value.length > 0) {
      runCompare();
    }
  });

  ignoreWsToggle.addEventListener('change', () => {
    if (leftArea.value.length > 0 || rightArea.value.length > 0) {
      runCompare();
    }
  });

  outputContainer.appendChild(
    el('p', { className: 'empty-state' }, 'Enter original and modified text above, then click Compare.')
  );

  const view = el(
    'section',
    {},
    el(
      'div',
      { className: 'tool-header' },
      el(
        'div',
        {},
        el('h1', { className: 'tool-title' }, 'Text Compare'),
        el(
          'p',
          { className: 'tool-description' },
          'Compare two snippets line by line using LCS diffing with inline changed-token highlights.'
        )
      ),
      el('span', { className: 'shortcut-hint' }, el('kbd', {}, 'Ctrl'), '+', el('kbd', {}, 'Enter'), ' to compare')
    ),
    el(
      'div',
      { className: 'toolbar' },
      el(
        'div',
        { className: 'toolbar-group' },
        el('button', { id: 'diff-compare-btn', className: 'btn btn-primary btn-sm', type: 'button', onClick: runCompare }, 'Compare'),
        el(
          'button',
          {
            id: 'diff-sample-btn',
            className: 'btn btn-secondary btn-sm',
            type: 'button',
            onClick: () => {
              leftArea.value = SAMPLE_LEFT_TEXT;
              rightArea.value = SAMPLE_RIGHT_TEXT;
              runCompare();
            },
          },
          'Sample'
        ),
        el(
          'button',
          {
            id: 'diff-swap-btn',
            className: 'btn btn-secondary btn-sm',
            type: 'button',
            onClick: () => {
              const temp = leftArea.value;
              leftArea.value = rightArea.value;
              rightArea.value = temp;
              if (leftArea.value || rightArea.value) {
                runCompare();
              }
            },
          },
          createIcon('swap'),
          'Swap'
        ),
        el(
          'button',
          {
            id: 'diff-clear-btn',
            className: 'btn btn-ghost btn-sm',
            type: 'button',
            onClick: () => {
              leftArea.value = '';
              rightArea.value = '';
              runCompare();
              leftArea.focus();
            },
          },
          'Clear'
        )
      ),
      el(
        'div',
        { className: 'toolbar-group' },
        el('div', { className: 'segmented', role: 'group', 'aria-label': 'Diff layout' }, splitBtn, unifiedBtn),
        el('label', { className: 'checkbox-label', htmlFor: 'diff-ignore-case' }, ignoreCaseToggle, 'Ignore case'),
        el('label', { className: 'checkbox-label', htmlFor: 'diff-ignore-ws' }, ignoreWsToggle, 'Trim whitespace')
      )
    ),
    el(
      'div',
      { className: 'split-grid' },
      el(
        'div',
        { className: 'pane' },
        el('div', { className: 'pane-header' }, el('label', { className: 'pane-label', htmlFor: 'diff-left-input' }, 'Original text')),
        leftArea,
        el('div', { className: 'pane-footer' }, el('span', {}, 'Line endings normalized (CRLF → LF)'))
      ),
      el(
        'div',
        { className: 'pane' },
        el('div', { className: 'pane-header' }, el('label', { className: 'pane-label', htmlFor: 'diff-right-input' }, 'Modified text')),
        rightArea,
        el('div', { className: 'pane-footer' }, el('span', {}, 'LCS line diff'))
      )
    ),
    statusBanner,
    el(
      'section',
      { className: 'panel-section', 'aria-labelledby': 'diff-result-heading' },
      el(
        'div',
        { className: 'pane-header' },
        el('h2', { id: 'diff-result-heading', className: 'pane-label', style: 'margin:0' }, 'Comparison result'),
        summaryBar
      ),
      outputContainer
    )
  );

  return { node: view, onPrimaryAction: runCompare };
}
