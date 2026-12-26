import {
  MAX_UUID_COUNT,
  MIN_UUID_COUNT,
  formatUuidBatch,
  generateUuids,
  validateUuid,
} from '../tools/uuid-tool.js';
import { clearChildren, el } from './dom.js';
import { createIcon } from './icons.js';
import { announce, copyText } from './clipboard.js';

export function renderUuidView() {
  let latestItems = [];

  const countInput = el('input', {
    id: 'uuid-count',
    className: 'number-input',
    type: 'number',
    min: String(MIN_UUID_COUNT),
    max: String(MAX_UUID_COUNT),
    value: '5',
    'aria-label': 'Number of UUIDs to generate',
  });

  const uppercaseToggle = el('input', { id: 'uuid-uppercase', type: 'checkbox' });
  const hyphensToggle = el('input', { id: 'uuid-hyphens', type: 'checkbox', checked: true });
  const wrapSelect = el(
    'select',
    { id: 'uuid-wrap', className: 'select-input', 'aria-label': 'Copy format' },
    el('option', { value: 'plain', selected: true }, 'Plain lines'),
    el('option', { value: 'csv' }, 'Quoted CSV'),
    el('option', { value: 'json' }, 'JSON array')
  );

  const listNode = el('ul', { id: 'uuid-list', className: 'uuid-list', 'aria-label': 'Generated UUIDs' });
  const genBanner = el('div', {
    id: 'uuid-gen-status',
    className: 'status-banner',
    role: 'status',
    'aria-live': 'polite',
    hidden: true,
  });

  const setBanner = (target, variant, title, detail) => {
    target.hidden = false;
    target.className = `status-banner is-${variant}`;
    clearChildren(target);
    target.appendChild(createIcon(variant === 'success' ? 'check' : variant === 'warning' ? 'warning' : 'alert'));
    target.appendChild(el('div', {}, el('strong', {}, `${title}: `), detail));
  };

  const runGenerate = () => {
    const result = generateUuids({
      count: countInput.value,
      uppercase: uppercaseToggle.checked,
      hyphens: hyphensToggle.checked,
      wrap: wrapSelect.value,
    });

    if (!result.ok) {
      setBanner(genBanner, 'error', 'Invalid count', result.error.message);
      announce(result.error.message);
      return;
    }

    latestItems = result.items;
    genBanner.hidden = true;
    clearChildren(listNode);

    result.items.forEach((uuid, index) => {
      listNode.appendChild(
        el(
          'li',
          { className: 'uuid-item' },
          el('span', { className: 'uuid-value' }, uuid),
          el(
            'button',
            {
              className: 'btn btn-ghost btn-sm',
              type: 'button',
              'aria-label': `Copy UUID ${index + 1}`,
              onClick: () => copyText(uuid, 'UUID copied'),
            },
            createIcon('copy'),
            'Copy'
          )
        )
      );
    });

    announce(`Generated ${result.items.length} UUID ${result.items.length === 1 ? 'value' : 'values'}.`);
  };

  // UUID Validator section
  const validatorInput = el('input', {
    id: 'uuid-validate-input',
    className: 'text-input',
    type: 'text',
    placeholder: 'Paste a UUID to validate, e.g. 550e8400-e29b-41d4-a716-446655440000',
    spellcheck: 'false',
    'aria-label': 'UUID to validate',
  });

  const validatorBanner = el('div', {
    id: 'uuid-validate-status',
    className: 'status-banner',
    role: 'status',
    'aria-live': 'polite',
    style: 'margin: 0 16px 16px;',
    hidden: true,
  });

  const runValidate = () => {
    const res = validateUuid(validatorInput.value);
    if (!res.valid) {
      setBanner(validatorBanner, res.empty ? 'warning' : 'error', res.empty ? 'Empty input' : 'Invalid UUID', res.message);
      announce(res.message);
      return;
    }
    const formatNote = res.hyphenated ? 'Hyphenated' : 'Compact 32-hex';
    setBanner(
      validatorBanner,
      'success',
      'Valid UUID',
      `${res.version} · ${res.variant} · ${formatNote}.`
    );
    announce(`Valid UUID: ${res.version}, ${res.variant}.`);
  };

  validatorInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      runValidate();
    }
  });

  // Populate initial batch on load so the tool is immediately useful.
  runGenerate();

  const view = el(
    'section',
    {},
    el(
      'div',
      { className: 'tool-header' },
      el(
        'div',
        {},
        el('h1', { className: 'tool-title' }, 'UUID Generator & Validator'),
        el(
          'p',
          { className: 'tool-description' },
          'Generate cryptographically random UUID v4 values using the Web Crypto API and inspect existing UUIDs.'
        )
      ),
      el('span', { className: 'shortcut-hint' }, el('kbd', {}, 'Ctrl'), '+', el('kbd', {}, 'Enter'), ' to generate')
    ),
    el(
      'div',
      { className: 'toolbar' },
      el(
        'div',
        { className: 'toolbar-group' },
        el('button', { id: 'uuid-generate-btn', className: 'btn btn-primary btn-sm', type: 'button', onClick: runGenerate }, createIcon('refresh'), 'Generate'),
        el(
          'button',
          {
            id: 'uuid-copy-all-btn',
            className: 'btn btn-secondary btn-sm',
            type: 'button',
            onClick: () => copyText(formatUuidBatch(latestItems, wrapSelect.value), 'All UUIDs copied'),
          },
          createIcon('copy'),
          'Copy all'
        )
      ),
      el(
        'div',
        { className: 'toolbar-group' },
        el('label', { className: 'field-group', htmlFor: 'uuid-count' }, 'Count', countInput),
        el('label', { className: 'field-group', htmlFor: 'uuid-wrap' }, 'Format', wrapSelect),
        el('label', { className: 'checkbox-label', htmlFor: 'uuid-uppercase' }, uppercaseToggle, 'Uppercase'),
        el('label', { className: 'checkbox-label', htmlFor: 'uuid-hyphens' }, hyphensToggle, 'Hyphens')
      )
    ),
    genBanner,
    el(
      'section',
      { className: 'panel-section', 'aria-labelledby': 'uuid-generated-heading' },
      el(
        'div',
        { className: 'pane-header' },
        el('h2', { id: 'uuid-generated-heading', className: 'pane-label', style: 'margin:0' }, 'Generated UUID v4 values'),
        el('span', { className: 'pane-label' }, 'crypto.randomUUID()')
      ),
      listNode
    ),
    el(
      'section',
      { className: 'panel-section', 'aria-labelledby': 'uuid-validator-heading' },
      el(
        'div',
        { className: 'pane-header' },
        el('h2', { id: 'uuid-validator-heading', className: 'pane-label', style: 'margin:0' }, 'Validate a UUID')
      ),
      el(
        'div',
        { className: 'uuid-validator-row' },
        validatorInput,
        el('button', { id: 'uuid-validate-btn', className: 'btn btn-secondary', type: 'button', onClick: runValidate }, 'Validate')
      ),
      validatorBanner
    )
  );

  return { node: view, onPrimaryAction: runGenerate };
}
