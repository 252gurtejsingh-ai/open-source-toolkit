import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_URL,
  decodeUrl,
  encodeUrl,
  parseQueryParams,
} from '../src/tools/url-tool.js';

describe('url-tool', () => {
  it('encodes and decodes URI components including reserved and Unicode characters', () => {
    const raw = 'hello world & café=100%';
    const encoded = encodeUrl(raw, { mode: 'component' });
    assert.equal(encoded.ok, true);
    assert.equal(encoded.output, 'hello%20world%20%26%20caf%C3%A9%3D100%25');

    const decoded = decodeUrl(encoded.output, { mode: 'component' });
    assert.equal(decoded.ok, true);
    assert.equal(decoded.output, raw);
  });

  it('preserves URL structure in full URL mode', () => {
    const raw = 'https://example.com/my docs/page?name=Ada Lovelace#top';
    const encoded = encodeUrl(raw, { mode: 'full' });
    assert.equal(encoded.ok, true);
    assert.equal(encoded.output, 'https://example.com/my%20docs/page?name=Ada%20Lovelace#top');

    const decoded = decodeUrl(encoded.output, { mode: 'full' });
    assert.equal(decoded.ok, true);
    assert.equal(decoded.output, raw);
  });

  it('supports form-style + as space in component mode', () => {
    const encoded = encodeUrl('a b c', { mode: 'component', spaceAsPlus: true });
    assert.equal(encoded.output, 'a+b+c');

    const decoded = decodeUrl('a+b+c', { mode: 'component', spaceAsPlus: true });
    assert.equal(decoded.output, 'a b c');
  });

  it('reports clear errors for empty input and malformed percent sequences', () => {
    assert.equal(encodeUrl('').error.empty, true);
    assert.equal(decodeUrl('').error.empty, true);

    const badHex = decodeUrl('%ZZ');
    assert.equal(badHex.ok, false);
    assert.match(badHex.error.message, /percent-encoding/i);

    const truncatedUtf8 = decodeUrl('%E0%A4%A');
    assert.equal(truncatedUtf8.ok, false);
  });

  it('parses query parameters from full URLs and bare query strings while preserving repeated keys', () => {
    const parsed = parseQueryParams(SAMPLE_URL);
    assert.equal(parsed.ok, true);
    assert.deepEqual(parsed.params, [
      { key: 'q', value: 'open source toolkit' },
      { key: 'tag', value: 'json' },
      { key: 'tag', value: 'dev tools' },
      { key: 'lang', value: 'en' },
    ]);

    assert.deepEqual(parseQueryParams('a=1&b=two%20three').params, [
      { key: 'a', value: '1' },
      { key: 'b', value: 'two three' },
    ]);

    assert.deepEqual(parseQueryParams('https://example.com/no-params').params, []);
  });
});
