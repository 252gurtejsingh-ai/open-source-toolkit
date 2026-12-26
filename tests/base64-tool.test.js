import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_BASE64_TEXT,
  decodeBase64,
  encodeBase64,
} from '../src/tools/base64-tool.js';

describe('base64-tool', () => {
  it('encodes and decodes ASCII text accurately', () => {
    const encoded = encodeBase64('hello world');
    assert.equal(encoded.ok, true);
    assert.equal(encoded.output, 'aGVsbG8gd29ybGQ=');

    const decoded = decodeBase64(encoded.output);
    assert.equal(decoded.ok, true);
    assert.equal(decoded.output, 'hello world');
  });

  it('round-trips UTF-8 text, accented characters, Devanagari, and emojis', () => {
    const encoded = encodeBase64(SAMPLE_BASE64_TEXT);
    assert.equal(encoded.ok, true);

    const decoded = decodeBase64(encoded.output);
    assert.equal(decoded.ok, true);
    assert.equal(decoded.output, SAMPLE_BASE64_TEXT);
  });

  it('supports URL-safe Base64 with and without padding', () => {
    const input = 'subjects?_d=1>>>???';
    const std = encodeBase64(input);
    assert.equal(std.ok, true);
    assert.match(std.output, /[+/]/);

    const urlSafe = encodeBase64(input, { urlSafe: true, omitPadding: true });
    assert.equal(urlSafe.ok, true);
    assert.doesNotMatch(urlSafe.output, /[+/=]/);

    const decoded = decodeBase64(urlSafe.output, { urlSafe: true });
    assert.equal(decoded.ok, true);
    assert.equal(decoded.output, input);
  });

  it('handles wrapped whitespace when ignoreWhitespace is enabled and rejects it when disabled', () => {
    const wrapped = 'aGVs\nbG8g d29y\r\nbGQ=';
    assert.equal(decodeBase64(wrapped, { ignoreWhitespace: true }).output, 'hello world');
    assert.equal(decodeBase64(wrapped, { ignoreWhitespace: false }).ok, false);
  });

  it('rejects empty input, invalid characters, misplaced padding, and bad length', () => {
    assert.equal(encodeBase64('').error.empty, true);
    assert.equal(decodeBase64('   ').error.empty, true);
    assert.equal(decodeBase64('not!valid@base64').ok, false);
    assert.equal(decodeBase64('aGVsbG8=').ok, true);
    assert.equal(decodeBase64('aGVsbG8==').ok, false);
    assert.equal(decodeBase64('abcde').ok, false);
    assert.equal(decodeBase64('a=bc').ok, false);
  });

  it('rejects valid Base64 whose decoded bytes are not valid UTF-8', () => {
    // 0xFF 0xFE is invalid UTF-8
    const invalidUtf8 = decodeBase64('//4=');
    assert.equal(invalidUtf8.ok, false);
    assert.match(invalidUtf8.error.message, /UTF-8/);
  });
});
