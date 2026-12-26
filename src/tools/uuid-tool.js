/**
 * Pure cryptographically secure UUID v4 generator and RFC 9562/4122 validator.
 * Uses Web Crypto API exclusively (no Math.random).
 */

export const MIN_UUID_COUNT = 1;
export const MAX_UUID_COUNT = 100;

const NIL_UUID = '00000000-0000-0000-0000-000000000000';
const MAX_UUID = 'ffffffff-ffff-ffff-ffff-ffffffffffff';
const HYPHENATED_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COMPACT_REGEX = /^[0-9a-f]{32}$/i;

function bytesToUuid(bytes) {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

export function generateUuidV4BytesFallback(cryptoObj = globalThis.crypto) {
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Web Crypto API is unavailable in this environment.');
  }
  const bytes = new Uint8Array(16);
  cryptoObj.getRandomValues(bytes);
  // Set version 4 (0100xxxx) and RFC 9562/4122 variant (10xxxxxx).
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return bytesToUuid(bytes);
}

export function generateUuidV4(cryptoObj = globalThis.crypto) {
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID();
  }
  return generateUuidV4BytesFallback(cryptoObj);
}

export function formatUuid(uuid, { uppercase = false, hyphens = true } = {}) {
  let formatted = hyphens ? uuid : uuid.replaceAll('-', '');
  return uppercase ? formatted.toUpperCase() : formatted.toLowerCase();
}

export function formatUuidBatch(uuids, wrap = 'plain') {
  if (wrap === 'json') {
    return JSON.stringify(uuids, null, 2);
  }
  if (wrap === 'csv') {
    return uuids.map((id) => `"${id}"`).join(', ');
  }
  return uuids.join('\n');
}

export function generateUuids({
  count = 5,
  uppercase = false,
  hyphens = true,
  wrap = 'plain',
} = {}) {
  const invalidType =
    typeof count === 'boolean' || (typeof count === 'string' && count.trim() === '');
  const parsedCount = invalidType ? Number.NaN : Number(count);
  if (!Number.isInteger(parsedCount) || parsedCount < MIN_UUID_COUNT || parsedCount > MAX_UUID_COUNT) {
    return {
      ok: false,
      error: {
        message: `Count must be a whole number between ${MIN_UUID_COUNT} and ${MAX_UUID_COUNT}.`,
      },
    };
  }

  try {
    const items = Array.from({ length: parsedCount }, () =>
      formatUuid(generateUuidV4(), { uppercase, hyphens })
    );
    return {
      ok: true,
      items,
      formattedText: formatUuidBatch(items, wrap),
    };
  } catch (err) {
    return {
      ok: false,
      error: {
        message: err instanceof Error ? err.message : 'Failed to generate UUIDs.',
      },
    };
  }
}

function detectVariant(variantNibbleHex) {
  const value = Number.parseInt(variantNibbleHex, 16);
  if ((value & 0b1000) === 0) {
    return 'NCS backward compatibility';
  }
  if ((value & 0b1100) === 0b1000) {
    return 'RFC 9562 / RFC 4122';
  }
  if ((value & 0b1110) === 0b1100) {
    return 'Microsoft GUID';
  }
  return 'Reserved / future';
}

export function validateUuid(input) {
  if (typeof input !== 'string' || input.trim().length === 0) {
    return {
      valid: false,
      empty: true,
      message: 'Enter a UUID string to validate.',
    };
  }

  const trimmed = input.trim();
  const isHyphenated = HYPHENATED_REGEX.test(trimmed);
  const isCompact = !isHyphenated && COMPACT_REGEX.test(trimmed);

  if (!isHyphenated && !isCompact) {
    return {
      valid: false,
      empty: false,
      message: 'Expected 32 hexadecimal characters (with optional 8-4-4-4-12 hyphens).',
    };
  }

  const lower = trimmed.toLowerCase();
  const canonical = isHyphenated
    ? lower
    : `${lower.slice(0, 8)}-${lower.slice(8, 12)}-${lower.slice(12, 16)}-${lower.slice(16, 20)}-${lower.slice(20, 32)}`;

  if (canonical === NIL_UUID) {
    return {
      valid: true,
      canonical,
      hyphenated: isHyphenated,
      version: 'Nil (all zeros)',
      variant: 'Special value',
      message: 'Valid Nil UUID.',
    };
  }

  if (canonical === MAX_UUID) {
    return {
      valid: true,
      canonical,
      hyphenated: isHyphenated,
      version: 'Max (all ones)',
      variant: 'Special value',
      message: 'Valid Max UUID.',
    };
  }

  const versionChar = canonical[14];
  const variantChar = canonical[19];
  const versionNum = Number.parseInt(versionChar, 16);
  const versionLabel = versionNum >= 1 && versionNum <= 8 ? `v${versionNum}` : `Non-standard (0x${versionChar})`;
  const variantLabel = detectVariant(variantChar);

  return {
    valid: true,
    canonical,
    hyphenated: isHyphenated,
    version: versionLabel,
    variant: variantLabel,
    message: `Valid UUID (${versionLabel}, ${variantLabel}).`,
  };
}
