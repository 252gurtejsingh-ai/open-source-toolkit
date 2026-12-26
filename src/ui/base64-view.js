import { SAMPLE_BASE64_TEXT, decodeBase64, encodeBase64 } from '../tools/base64-tool.js';
import { clearChildren, countUtf8Bytes, el, formatBytes } from './dom.js';
import { createIcon } from './icons.js';
import { announce, copyText } from './clipboard.js';

export function renderBase64View() {
  let mode = 'encode';

  const inputArea = el('textarea', {
    id: 'base64-input',
    className: 'code-input',
    placeholder: 'Enter plain text to encode as Base64',
    spellcheck: 'false',
    'aria-label': 'Base64 input',
  });

  const outputArea = el('textarea', {
    id: 'base64-output',
    className: 'code-input',
    placeholder: 'Result will appear here',
    readOnly: true,
    spellcheck: 'false',
    'aria-label': 'Base64 output',
  });

  const encodeBtn = el('button', { id: 'b64-mode-encode', type: 'button', 'aria-pressed': 'true' }, 'Encode');
  const decodeBtn = el('button', { id: 'b64-mode-decode', type: 'button', 'aria-pressed': 'false' }, 'Decode');
  const urlSafeToggle = el('input', { id: 'b64-url-safe', type: 'checkbox' });
  const omitPaddingToggle = el('input', { id: 'b64-omit-padding', type: 'checkbox' });
  const whitespaceToggle = el('input', { id: 'b64-whitespace', type: 'checkbox', checked: true });
  const omitPaddingWrap = el('label', { className: 'checkbox-label', htmlFor: 'b64-omit-padding' }, omitPaddingToggle, 'Omit padding (=)');
  const whitespaceWrap = el('label', { className: 'checkbox-label', htmlFor: 'b64-whitespace', hidden: true }, whitespaceToggle, 'Ignore whitespace');

  const inputLabel = el('label', { className: 'pane-label', htmlFor: 'base64-input' }, 'Plain text');
  const outputLabel = el('label', { className: 'pane-label', htmlFor: 'base64-output' }, 'Base64 output');
  const runBtn = el('button', { id: 'b64-run-btn', className: 'btn btn-primary btn-sm', type: 'button' }, 'Encode');
  const inputMeta = el('span', {}, '0 chars · 0 B');
  const outputMeta = el('span', {}, '0 chars · 0 B');
  const statusBanner = el('div', {
    id: 'b64-status',
    className: 'status-banner',
    role: 'status',
    'aria-live': 'polite',
    hidden: true,
  });

  const updateMeta = () => {
    inputMeta.textContent = `${inputArea.value.length} chars · ${formatBytes(countUtf8Bytes(inputArea.value))}`;
    outputMeta.textContent = `${outputArea.value.length} chars · ${formatBytes(countUtf8Bytes(outputArea.value))}`;
  };

  const setBanner = (variant, title, detail) => {
    statusBanner.hidden = false;
    statusBanner.className = `status-banner is-${variant}`;
    clearChildren(statusBanner);
    statusBanner.appendChild(createIcon(variant === 'success' ? 'check' : variant === 'warning' ? 'warning' : 'alert'));
    statusBanner.appendChild(el('div', {}, el('strong', {}, `${title}: `), detail));
  };

  const setMode = (nextMode) => {
    mode = nextMode;
    encodeBtn.setAttribute('aria-pressed', mode === 'encode' ? 'true' : 'false');
    decodeBtn.setAttribute('aria-pressed', mode === 'decode' ? 'true' : 'false');
    omitPaddingWrap.hidden = mode !== 'encode';
    whitespaceWrap.hidden = mode !== 'decode';
    inputLabel.textContent = mode === 'encode' ? 'Plain text' : 'Base64 input';
    outputLabel.textContent = mode === 'encode' ? 'Base64 output' : 'Decoded UTF-8 text';
    inputArea.placeholder =
      mode === 'encode'
        ? 'Enter plain text to encode as Base64'
        : 'Paste a Base64 string to decode';
    runBtn.textContent = mode === 'encode' ? 'Encode' : 'Decode';
    statusBanner.hidden = true;
  };

  const runConvert = () => {
    const result =
      mode === 'encode'
        ? encodeBase64(inputArea.value, {
            urlSafe: urlSafeToggle.checked,
            omitPadding: omitPaddingToggle.checked,
          })
        : decodeBase64(inputArea.value, {
            urlSafe: urlSafeToggle.checked,
            ignoreWhitespace: whitespaceToggle.checked,
          });

    if (!result.ok) {
      outputArea.value = '';
      updateMeta();
      setBanner(result.error.empty ? 'warning' : 'error', result.error.empty ? 'Nothing to process' : 'Base64 error', result.error.message);
      announce(result.error.message);
      return;
    }

    outputArea.value = result.output;
    updateMeta();
    const action = mode === 'encode' ? 'Encoded to Base64' : 'Decoded UTF-8 text';
    setBanner('success', action, `${formatBytes(result.stats.inputBytes)} → ${formatBytes(result.stats.outputBytes)}.`);
    announce(`${action}.`);
  };

  encodeBtn.addEventListener('click', () => setMode('encode'));
  decodeBtn.addEventListener('click', () => setMode('decode'));
  runBtn.addEventListener('click', runConvert);
  inputArea.addEventListener('input', updateMeta);

  const handleSwap = () => {
    const nextInput = outputArea.value;
    outputArea.value = '';
    inputArea.value = nextInput;
    setMode(mode === 'encode' ? 'decode' : 'encode');
    updateMeta();
    if (nextInput) {
      runConvert();
    } else {
      inputArea.focus();
    }
  };

  const view = el(
    'section',
    {},
    el(
      'div',
      { className: 'tool-header' },
      el(
        'div',
        {},
        el('h1', { className: 'tool-title' }, 'Base64 Encoder & Decoder'),
        el(
          'p',
          { className: 'tool-description' },
          'UTF-8-safe encoding and decoding with standard or URL-safe Base64 and strict validation.'
        )
      ),
      el('span', { className: 'shortcut-hint' }, el('kbd', {}, 'Ctrl'), '+', el('kbd', {}, 'Enter'), ' to convert')
    ),
    el(
      'div',
      { className: 'toolbar' },
      el(
        'div',
        { className: 'toolbar-group' },
        el('div', { className: 'segmented', role: 'group', 'aria-label': 'Conversion mode' }, encodeBtn, decodeBtn),
        runBtn,
        el('button', { id: 'b64-swap-btn', className: 'btn btn-secondary btn-sm', type: 'button', onClick: handleSwap }, createIcon('swap'), 'Swap')
      ),
      el(
        'div',
        { className: 'toolbar-group' },
        el('label', { className: 'checkbox-label', htmlFor: 'b64-url-safe' }, urlSafeToggle, 'URL-safe (- / _)'),
        omitPaddingWrap,
        whitespaceWrap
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
          inputLabel,
          el(
            'div',
            { className: 'pane-actions' },
            el(
              'button',
              {
                id: 'b64-sample-btn',
                className: 'btn btn-ghost btn-sm',
                type: 'button',
                onClick: () => {
                  setMode('encode');
                  inputArea.value = SAMPLE_BASE64_TEXT;
                  updateMeta();
                  runConvert();
                },
              },
              'Sample'
            ),
            el(
              'button',
              {
                id: 'b64-clear-btn',
                className: 'btn btn-ghost btn-sm',
                type: 'button',
                onClick: () => {
                  inputArea.value = '';
                  outputArea.value = '';
                  updateMeta();
                  statusBanner.hidden = true;
                  inputArea.focus();
                },
              },
              'Clear'
            )
          )
        ),
        inputArea,
        el('div', { className: 'pane-footer' }, inputMeta, el('span', {}, 'UTF-8'))
      ),
      el(
        'div',
        { className: 'pane' },
        el(
          'div',
          { className: 'pane-header' },
          outputLabel,
          el(
            'div',
            { className: 'pane-actions' },
            el(
              'button',
              {
                id: 'b64-copy-btn',
                className: 'btn btn-ghost btn-sm',
                type: 'button',
                onClick: () => copyText(outputArea.value, 'Base64 result copied'),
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
    statusBanner
  );

  return { node: view, onPrimaryAction: runConvert };
}
