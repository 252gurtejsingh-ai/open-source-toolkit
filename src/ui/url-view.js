import { SAMPLE_URL, decodeUrl, encodeUrl, parseQueryParams } from '../tools/url-tool.js';
import { clearChildren, el } from './dom.js';
import { createIcon } from './icons.js';
import { announce, copyText } from './clipboard.js';

export function renderUrlView() {
  let action = 'encode';
  let mode = 'component';

  const inputArea = el('textarea', {
    id: 'url-input',
    className: 'code-input compact',
    placeholder: 'Paste a URL, query string, or parameter value',
    spellcheck: 'false',
    'aria-label': 'URL input',
  });

  const outputArea = el('textarea', {
    id: 'url-output',
    className: 'code-input compact',
    placeholder: 'Encoded or decoded result will appear here',
    readOnly: true,
    spellcheck: 'false',
    'aria-label': 'URL output',
  });

  const encodeBtn = el('button', { id: 'url-action-encode', type: 'button', 'aria-pressed': 'true' }, 'Encode');
  const decodeBtn = el('button', { id: 'url-action-decode', type: 'button', 'aria-pressed': 'false' }, 'Decode');
  const componentBtn = el('button', { id: 'url-mode-component', type: 'button', 'aria-pressed': 'true' }, 'Component');
  const fullBtn = el('button', { id: 'url-mode-full', type: 'button', 'aria-pressed': 'false' }, 'Full URL');
  const plusCheckbox = el('input', { id: 'url-space-plus', type: 'checkbox' });
  const plusWrap = el('label', { className: 'checkbox-label', htmlFor: 'url-space-plus' }, plusCheckbox, 'Spaces as +');
  const runBtn = el('button', { id: 'url-run-btn', className: 'btn btn-primary btn-sm', type: 'button' }, 'Encode');
  const inputMeta = el('span', {}, '0 chars');
  const outputMeta = el('span', {}, '0 chars');
  const statusBanner = el('div', {
    id: 'url-status',
    className: 'status-banner',
    role: 'status',
    'aria-live': 'polite',
    hidden: true,
  });

  const paramsContainer = el('div', { id: 'url-params-body' });

  const updateMeta = () => {
    inputMeta.textContent = `${inputArea.value.length} chars`;
    outputMeta.textContent = `${outputArea.value.length} chars`;
  };

  const renderQueryTable = () => {
    clearChildren(paramsContainer);
    const { params } = parseQueryParams(inputArea.value);
    if (params.length === 0) {
      paramsContainer.appendChild(
        el(
          'p',
          { className: 'empty-state' },
          'No query parameters detected. Paste a URL with ?key=value pairs to inspect them here.'
        )
      );
      return;
    }

    const tbody = el(
      'tbody',
      {},
      params.map((entry, idx) =>
        el(
          'tr',
          {},
          el('td', { className: 'mono-cell' }, String(idx + 1)),
          el('td', { className: 'mono-cell' }, entry.key),
          el('td', { className: 'mono-cell' }, entry.value)
        )
      )
    );

    paramsContainer.appendChild(
      el(
        'div',
        { className: 'table-scroll' },
        el(
          'table',
          { className: 'data-table' },
          el(
            'thead',
            {},
            el('tr', {}, el('th', { scope: 'col' }, '#'), el('th', { scope: 'col' }, 'Key'), el('th', { scope: 'col' }, 'Decoded value'))
          ),
          tbody
        )
      )
    );
  };

  const setBanner = (variant, title, detail) => {
    statusBanner.hidden = false;
    statusBanner.className = `status-banner is-${variant}`;
    clearChildren(statusBanner);
    statusBanner.appendChild(createIcon(variant === 'success' ? 'check' : variant === 'warning' ? 'warning' : 'alert'));
    statusBanner.appendChild(el('div', {}, el('strong', {}, `${title}: `), detail));
  };

  const setAction = (nextAction) => {
    action = nextAction;
    encodeBtn.setAttribute('aria-pressed', action === 'encode' ? 'true' : 'false');
    decodeBtn.setAttribute('aria-pressed', action === 'decode' ? 'true' : 'false');
    runBtn.textContent = action === 'encode' ? 'Encode' : 'Decode';
  };

  const setMode = (nextMode) => {
    mode = nextMode;
    componentBtn.setAttribute('aria-pressed', mode === 'component' ? 'true' : 'false');
    fullBtn.setAttribute('aria-pressed', mode === 'full' ? 'true' : 'false');
    plusWrap.hidden = mode !== 'component';
  };

  const runTransform = () => {
    const options = { mode, spaceAsPlus: plusCheckbox.checked };
    const result = action === 'encode' ? encodeUrl(inputArea.value, options) : decodeUrl(inputArea.value, options);

    if (!result.ok) {
      outputArea.value = '';
      updateMeta();
      setBanner(result.error.empty ? 'warning' : 'error', result.error.empty ? 'Nothing to process' : 'URL error', result.error.message);
      announce(result.error.message);
      return;
    }

    outputArea.value = result.output;
    updateMeta();
    const label = action === 'encode' ? 'Encoded successfully' : 'Decoded successfully';
    const detail = mode === 'full' ? 'Used full URL mode (reserved delimiters preserved).' : 'Used component mode.';
    setBanner('success', label, detail);
    renderQueryTable();
    announce(label);
  };

  encodeBtn.addEventListener('click', () => setAction('encode'));
  decodeBtn.addEventListener('click', () => setAction('decode'));
  componentBtn.addEventListener('click', () => setMode('component'));
  fullBtn.addEventListener('click', () => setMode('full'));
  runBtn.addEventListener('click', runTransform);

  inputArea.addEventListener('input', () => {
    updateMeta();
    renderQueryTable();
  });

  renderQueryTable();

  const view = el(
    'section',
    {},
    el(
      'div',
      { className: 'tool-header' },
      el(
        'div',
        {},
        el('h1', { className: 'tool-title' }, 'URL Encoder & Decoder'),
        el(
          'p',
          { className: 'tool-description' },
          'Encode or decode query components and full URLs, handle form + spaces, and inspect query parameters.'
        )
      ),
      el('span', { className: 'shortcut-hint' }, el('kbd', {}, 'Ctrl'), '+', el('kbd', {}, 'Enter'), ' to run')
    ),
    el(
      'div',
      { className: 'toolbar' },
      el(
        'div',
        { className: 'toolbar-group' },
        el('div', { className: 'segmented', role: 'group', 'aria-label': 'Operation' }, encodeBtn, decodeBtn),
        runBtn,
        el(
          'button',
          {
            id: 'url-swap-btn',
            className: 'btn btn-secondary btn-sm',
            type: 'button',
            onClick: () => {
              const nextInput = outputArea.value;
              outputArea.value = '';
              inputArea.value = nextInput;
              setAction(action === 'encode' ? 'decode' : 'encode');
              updateMeta();
              renderQueryTable();
              if (nextInput) {
                runTransform();
              } else {
                inputArea.focus();
              }
            },
          },
          createIcon('swap'),
          'Swap'
        )
      ),
      el(
        'div',
        { className: 'toolbar-group' },
        el('div', { className: 'segmented', role: 'group', 'aria-label': 'Encoding mode' }, componentBtn, fullBtn),
        plusWrap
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
          el('label', { className: 'pane-label', htmlFor: 'url-input' }, 'Input'),
          el(
            'div',
            { className: 'pane-actions' },
            el(
              'button',
              {
                id: 'url-sample-btn',
                className: 'btn btn-ghost btn-sm',
                type: 'button',
                onClick: () => {
                  inputArea.value = SAMPLE_URL;
                  setMode('full');
                  setAction('decode');
                  updateMeta();
                  runTransform();
                },
              },
              'Sample'
            ),
            el(
              'button',
              {
                id: 'url-clear-btn',
                className: 'btn btn-ghost btn-sm',
                type: 'button',
                onClick: () => {
                  inputArea.value = '';
                  outputArea.value = '';
                  updateMeta();
                  renderQueryTable();
                  statusBanner.hidden = true;
                  inputArea.focus();
                },
              },
              'Clear'
            )
          )
        ),
        inputArea,
        el('div', { className: 'pane-footer' }, inputMeta, el('span', {}, 'RFC 3986'))
      ),
      el(
        'div',
        { className: 'pane' },
        el(
          'div',
          { className: 'pane-header' },
          el('label', { className: 'pane-label', htmlFor: 'url-output' }, 'Output'),
          el(
            'div',
            { className: 'pane-actions' },
            el(
              'button',
              {
                id: 'url-copy-btn',
                className: 'btn btn-ghost btn-sm',
                type: 'button',
                onClick: () => copyText(outputArea.value, 'URL result copied'),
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
    el(
      'section',
      { className: 'panel-section', 'aria-labelledby': 'url-params-heading' },
      el('div', { className: 'pane-header' }, el('h2', { id: 'url-params-heading', className: 'pane-label', style: 'margin:0' }, 'Query parameter inspector')),
      paramsContainer
    )
  );

  return { node: view, onPrimaryAction: runTransform };
}
