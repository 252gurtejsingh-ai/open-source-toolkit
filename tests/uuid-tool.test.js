import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatUuidBatch,
  generateUuidV4,
  generateUuidV4BytesFallback,
  generateUuids,
  validateUuid,
} from '../src/tools/uuid-tool.js';

const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('uuid-tool', () => {
  it('generates valid RFC 9562/4122 v4 UUIDs with both primary and fallback paths', () => {
    const primary = generateUuidV4();
    assert.match(primary, UUID_V4_REGEX);

    const fallback = generateUuidV4BytesFallback();
    assert.match(fallback, UUID_V4_REGEX);
  });

  it('generates unique batches and respects uppercase, hyphen, and wrap options', () => {
    const batch = generateUuids({ count: 25, uppercase: true, hyphens: false, wrap: 'json' });
    assert.equal(batch.ok, true);
    assert.equal(batch.items.length, 25);
    assert.equal(new Set(batch.items).size, 25);

    for (const id of batch.items) {
      assert.match(id, /^[0-9A-F]{32}$/);
    }

    assert.deepEqual(JSON.parse(batch.formattedText), batch.items);
    assert.equal(formatUuidBatch(['a', 'b'], 'csv'), '"a", "b"');
    assert.equal(formatUuidBatch(['a', 'b'], 'plain'), 'a\nb');
  });

  it('rejects out-of-range or non-integer batch counts', () => {
    assert.equal(generateUuids({ count: 0 }).ok, false);
    assert.equal(generateUuids({ count: 101 }).ok, false);
    assert.equal(generateUuids({ count: 2.5 }).ok, false);
    assert.equal(generateUuids({ count: 'abc' }).ok, false);
    assert.equal(generateUuids({ count: true }).ok, false);
    assert.equal(generateUuids({ count: '   ' }).ok, false);
  });

  it('validates standard, compact, Nil, and Max UUIDs accurately', () => {
    const v4 = validateUuid(generateUuidV4());
    assert.equal(v4.valid, true);
    assert.equal(v4.version, 'v4');
    assert.equal(v4.variant, 'RFC 9562 / RFC 4122');

    const compact = validateUuid('550e8400e29b41d4a716446655440000');
    assert.equal(compact.valid, true);
    assert.equal(compact.hyphenated, false);
    assert.equal(compact.canonical, '550e8400-e29b-41d4-a716-446655440000');
    assert.equal(compact.version, 'v4');

    const nil = validateUuid('00000000-0000-0000-0000-000000000000');
    assert.equal(nil.valid, true);
    assert.equal(nil.version, 'Nil (all zeros)');

    const max = validateUuid('FFFFFFFF-FFFF-FFFF-FFFF-FFFFFFFFFFFF');
    assert.equal(max.valid, true);
    assert.equal(max.version, 'Max (all ones)');
  });

  it('rejects empty and malformed UUID strings', () => {
    assert.equal(validateUuid('   ').empty, true);
    assert.equal(validateUuid('not-a-uuid').valid, false);
    assert.equal(validateUuid('550e8400-e29b-41d4-a716-44665544000g').valid, false);
    assert.equal(validateUuid('550e8400-e29b-41d4-a716-44665544000').valid, false);
  });
});
