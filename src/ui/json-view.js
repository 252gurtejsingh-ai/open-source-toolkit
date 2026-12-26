import { SAMPLE_JSON, formatJson, minifyJson, validateJson } from '../tools/json-tool.js';
import { clearChildren, countUtf8Bytes, el, formatBytes } from './dom.js';
import { createIcon } from './icons.js';
import { announce, copyText } from './clipboard.js';

export function renderJsonView() {
  const inputArea = el('textarea', {
    id: 'json-input',
    className: 'code-input',
    placeholder: 'Paste JSON here, for example {"hello": "world"}',
    spellcheck: 'false',
    'aria-label': 'JSON input',
  });

  const outputArea = el('textarea', {
    id: 'json-output',
    className: 'code-input',
    placeholder: 'Formatted or minified JSON will appear here',
    readOnly: true,
    spellcheck: 'false',
    'aria-label': 'JSON output',
  });

  const indentSelect = el(
    'select',
    { id: 'json-indent', className: 'select-input', 'aria-label': 'Indentation' },
    el('option', { value: '2', selected: true }, '2 spaces'),
    el('option', { value: '4' }, '4 spaces'),
    el('option', { value: 'tab' }, 'Tab')
  );

  const sortCheckbox = el('input', { id: 'json-sort-keys', type: 'checkbox' });
  const inputMeta = el('span', { id: 'json-input-meta' }, '0 chars · 0 B');
  const outputMeta = el('span', { id: 'json-output-meta' }, '0 chars · 0 B');
  const statusBanner = el('div', {
    id: 'json-status',
    className: 'status-banner',
    role: 'status',
    'aria-live': 'polite',
    hidden: true,
  });
  const statsStrip = el('div', { id: 'json-stats', className: 'meta-strip' });

  const updateInputMeta = () => {
    const val = inputArea.value;
    inputMeta.textContent = `${val.length} chars · ${formatBytes(countUtf8Bytes(val))}`;
  };

  const updateOutputMeta = () => {
    const val = outputArea.value;
    outputMeta.textContent = `${val.length} chars · ${formatBytes(countUtf8Bytes(val))}`;
  };

  const setBanner = (variant, title, detail) => {
    statusBanner.hidden = false;
    statusBanner.className = `status-banner is-${variant}`;
    clearChildren(statusBanner);
    statusBanner.appendChild(createIcon(variant === 'success' ? 'check' : variant === 'warning' ? 'warning' : 'alert'));
    statusBanner.appendChild(el('div', {}, el('strong', {}, `${title}: `), detail));
  };

  const renderStats = (stats) => {
    clearChildren(statsStrip);
    if (!stats) {
      return;
    }
    statsStrip.appendChild(el('span', { className: 'meta-chip' }, `Type: ${stats.rootType}`));
    if (stats.topLevelCount !== null) {
      const noun = stats.rootType === 'array' ? 'items' : 'keys';
      statsStrip.appendChild(el('span', { className: 'meta-chip' }, `Top-level ${noun}: ${stats.topLevelCount}`));
    }
    statsStrip.appendChild(el('span', { className: 'meta-chip' }, `Lines: ${stats.lines}`));
    statsStrip.appendChild(el('span', { className: 'meta-chip' }, `UTF-8 size: ${formatBytes(stats.bytes)}`));
  };

  const handleError = (error, { clearOutput = false } = {}) => {
    if (clearOutput) {
      outputArea.value = '';
      updateOutputMeta();
    }
    const location =
      error.line !== null && error.column !== null
        ? ` (line ${error.line}, column ${error.column})`
        : '';
    const title = error.empty ? 'Nothing to process' : `Invalid JSON${location}`;
    setBanner(error.empty ? 'warning' : 'error', title, error.message);
    renderStats(null);
    announce(`${title}: ${error.message}`);
  };

  const runFormat = () => {
    const result = formatJson(inputArea.value, {
      indent: indentSelect.value,
      sortKeys: sortCheckbox.checked,
    });
    if (!result.ok) {
      handleError(result.error, { clearOutput: true });
      return;
    }
    outputArea.value = result.output;
    updateOutputMeta();
    setBanner('success', 'Valid JSON', 'Formatted output is ready.');
    renderStats(result.stats);
    announce('Formatted valid JSON.');
  };

  const runMinify = () => {
    const result = minifyJson(inputArea.value, { sortKeys: sortCheckbox.checked });
    if (!result.ok) {
      handleError(result.error, { clearOutput: true });
      return;
    }
    outputArea.value = result.output;
    updateOutputMeta();
    setBanner('success', 'Valid JSON', 'Minified output is ready.');
    renderStats(result.stats);
    announce('Minified valid JSON.');
  };

  const runValidate = () => {
    const result = validateJson(inputArea.value);
    if (!result.ok) {
      handleError(result.error);
      return;
    }
    setBanner('success', 'Valid JSON', 'Syntax is valid with no errors detected.');
    renderStats(result.stats);
    announce('JSON syntax is valid.');
  };

  inputArea.addEventListener('input', updateInputMeta);

  const view = el(
    'section',
    {},
    el(
      'div',
      { className: 'tool-header' },
      el(
        'div',
        {},
        el('h1', { className: 'tool-title' }, 'JSON Formatter & Validator'),
        el(
          'p',
          { className: 'tool-description' },
          'Pretty-print, minify, sort keys, and catch syntax errors with line and column positions.'
        )
      ),
      el('span', { className: 'shortcut-hint' }, el('kbd', {}, 'Ctrl'), '+', el('kbd', {}, 'Enter'), ' to format')
    ),
    el(
      'div',
      { className: 'toolbar' },
      el(
        'div',
        { className: 'toolbar-group' },
        el('button', { id: 'json-format-btn', className: 'btn btn-primary btn-sm', type: 'button', onClick: runFormat }, 'Format'),
        el('button', { id: 'json-minify-btn', className: 'btn btn-secondary btn-sm', type: 'button', onClick: runMinify }, 'Minify'),
        el('button', { id: 'json-validate-btn', className: 'btn btn-secondary btn-sm', type: 'button', onClick: runValidate }, 'Validate')
      ),
      el(
        'div',
        { className: 'toolbar-group' },
        el('label', { className: 'field-group', htmlFor: 'json-indent' }, 'Indent', indentSelect),
        el('label', { className: 'checkbox-label', htmlFor: 'json-sort-keys' }, sortCheckbox, 'Sort keys')
      )
    ),
    el(
      'div',
      { className: 'split-grid' },
      el(
        'div',
        { className: 'pane' },
        el(
          'div',
          { className: 'pane-header' },
          el('label', { className: 'pane-label', htmlFor: 'json-input' }, 'Input JSON'),
          el(
            'div',
            { className: 'pane-actions' },
            el(
              'button',
              {
                id: 'json-sample-btn',
                className: 'btn btn-ghost btn-sm',
                type: 'button',
                onClick: () => {
                  inputArea.value = SAMPLE_JSON;
                  updateInputMeta();
                  runFormat();
                },
              },
              'Sample'
            ),
            el(
              'button',
              {
                id: 'json-clear-btn',
                className: 'btn btn-ghost btn-sm',
                type: 'button',
                onClick: () => {
                  inputArea.value = '';
                  outputArea.value = '';
                  updateInputMeta();
                  updateOutputMeta();
                  statusBanner.hidden = true;
                  renderStats(null);
                  inputArea.focus();
                },
              },
              'Clear'
            )
          )
        ),
        inputArea,
        el('div', { className: 'pane-footer' }, inputMeta, el('span', {}, 'RFC 8259 JSON'))
      ),
      el(
        'div',
        { className: 'pane' },
        el(
          'div',
          { className: 'pane-header' },
          el('label', { className: 'pane-label', htmlFor: 'json-output' }, 'Output JSON'),
          el(
            'div',
            { className: 'pane-actions' },
            el(
              'button',
              {
                id: 'json-copy-btn',
                className: 'btn btn-ghost btn-sm',
                type: 'button',
                onClick: () => copyText(outputArea.value, 'JSON output copied'),
              },
              createIcon('copy'),
              'Copy'
            )
          )
        ),
        outputArea,
        el('div', { className: 'pane-footer' }, outputMeta, el('span', {}, 'Read-only result'))
      )
    ),
    statusBanner,
    statsStrip
  );

  return { node: view, onPrimaryAction: runFormat };
}
