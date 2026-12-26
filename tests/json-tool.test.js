import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_JSON,
  extractJsonErrorLocation,
  formatJson,
  minifyJson,
  parseJson,
  sortKeysDeep,
  validateJson,
} from '../src/tools/json-tool.js';

describe('json-tool', () => {
  it('formats compact JSON with 2-space, 4-space, and tab indentation', () => {
    const compact = '{"b":1,"a":[true,null]}';

    const two = formatJson(compact, { indent: 2 });
    assert.equal(two.ok, true);
    assert.equal(two.output, '{\n  "b": 1,\n  "a": [\n    true,\n    null\n  ]\n}');

    const four = formatJson(compact, { indent: 4 });
    assert.equal(four.ok, true);
    assert.match(four.output, /\n    "b": 1/);

    const tabbed = formatJson(compact, { indent: 'tab' });
    assert.equal(tabbed.ok, true);
    assert.match(tabbed.output, /\n\t"b": 1/);
  });

  it('sorts object keys recursively without reordering array elements', () => {
    const input = { z: [{ b: 1, a: 2 }], a: { d: 4, c: 3 } };
    assert.deepEqual(Object.keys(sortKeysDeep(input)), ['a', 'z']);
    const formatted = formatJson(JSON.stringify(input), { indent: 2, sortKeys: true });
    assert.equal(formatted.ok, true);
    assert.equal(
      formatted.output,
      '{\n  "a": {\n    "c": 3,\n    "d": 4\n  },\n  "z": [\n    {\n      "a": 2,\n      "b": 1\n    }\n  ]\n}'
    );

    const protoSorted = formatJson('{"__proto__":{"safe":true},"a":1}', { indent: 2, sortKeys: true });
    assert.equal(protoSorted.ok, true);
    assert.equal(
      protoSorted.output,
      '{\n  "__proto__": {\n    "safe": true\n  },\n  "a": 1\n}'
    );
  });

  it('minifies JSON and handles Unicode accurately for byte counts', () => {
    const input = '{\n  "greeting": "नमस्ते 🌍"\n}';
    const result = minifyJson(input);
    assert.equal(result.ok, true);
    assert.equal(result.output, '{"greeting":"नमस्ते 🌍"}');
    assert.equal(result.stats.rootType, 'object');
    assert.equal(result.stats.topLevelCount, 1);
    assert.ok(result.stats.bytes > result.stats.chars);
  });

  it('validates JSON primitives including null, boolean, number, and array', () => {
    assert.equal(validateJson('null').stats.rootType, 'null');
    assert.equal(validateJson('null').stats.topLevelCount, null);
    assert.equal(validateJson('true').stats.rootType, 'boolean');
    assert.equal(validateJson('42').stats.rootType, 'number');
    assert.equal(validateJson('[1, 2, 3]').stats.topLevelCount, 3);
    assert.equal(validateJson(SAMPLE_JSON).ok, true);
  });

  it('reports clear errors for empty or malformed JSON', () => {
    const empty = parseJson('   ');
    assert.equal(empty.ok, false);
    assert.equal(empty.error.empty, true);

    const invalid = formatJson('{\n  "name": "Ada",\n}');
    assert.equal(invalid.ok, false);
    assert.equal(invalid.error.empty, false);
    assert.ok(invalid.error.message.length > 0);
  });

  it('extracts line and column from runtime messages and falls back to the RFC 8259 locator', () => {
    const src = '{\n  "a": 1,\n  "b": ]';
    assert.deepEqual(extractJsonErrorLocation('Unexpected token ] in JSON at position 19', src), {
      line: 3,
      column: 8,
    });
    assert.deepEqual(extractJsonErrorLocation('JSON.parse: expected value at line 3 column 8 of the JSON data', src), {
      line: 3,
      column: 8,
    });
    // Modern V8 / Chromium omits position and line/column in SyntaxError messages.
    assert.deepEqual(extractJsonErrorLocation('Unexpected token \'}\', "{"a": }" is not valid JSON', '{"a": }'), {
      line: 1,
      column: 7,
    });
    assert.deepEqual(extractJsonErrorLocation('Unknown parse failure', src), {
      line: 3,
      column: 8,
    });
    assert.equal(extractJsonErrorLocation('Unknown parse failure', '{"ok": true}'), null);

    const trailingComma = formatJson('{\n  "name": "Ada",\n}');
    assert.equal(trailingComma.ok, false);
    assert.equal(trailingComma.error.line, 3);
    assert.equal(trailingComma.error.column, 1);
  });
});
