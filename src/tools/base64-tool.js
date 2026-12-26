/**
 * Pure UTF-8-safe Base64 encoder and decoder with standard and URL-safe support.
 * Uses standard Web APIs available in both modern browsers and Node.js >= 20.
 */

const textEncoder = new TextEncoder();
const utf8Decoder = new TextDecoder('utf-8', { fatal: true });

export const SAMPLE_BASE64_TEXT = 'Hello, open-source-toolkit! नमस्ते 🚀';

function bytesToBinaryString(bytes) {
  let result = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    result += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return result;
}

function binaryStringToBytes(binary) {
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeBase64(input, { urlSafe = false, omitPadding = false } = {}) {
  if (typeof input !== 'string' || input.length === 0) {
    return {
      ok: false,
      error: {
        message: 'Input is empty. Enter text to encode as Base64.',
        empty: true,
      },
    };
  }

  const inputBytes = textEncoder.encode(input);
  let encoded = btoa(bytesToBinaryString(inputBytes));

  if (urlSafe) {
    encoded = encoded.replaceAll('+', '-').replaceAll('/', '_');
  }
  if (omitPadding) {
    encoded = encoded.replace(/=+$/, '');
  }

  return {
    ok: true,
    output: encoded,
    stats: {
      inputBytes: inputBytes.length,
      outputBytes: textEncoder.encode(encoded).length,
      chars: encoded.length,
    },
  };
}

export function decodeBase64(input, { urlSafe = false, ignoreWhitespace = true } = {}) {
  if (typeof input !== 'string' || input.trim().length === 0) {
    return {
      ok: false,
      error: {
        message: 'Input is empty. Paste a Base64 string to decode.',
        empty: true,
      },
    };
  }

  const cleaned = ignoreWhitespace ? input.replace(/\s+/g, '') : input;

  if (/\s/.test(cleaned)) {
    return {
      ok: false,
      error: {
        message: 'Input contains whitespace. Enable "Ignore whitespace" to decode wrapped Base64.',
        empty: false,
      },
    };
  }

  const validPattern = urlSafe
    ? /^[A-Za-z0-9_-]+={0,2}$/
    : /^[A-Za-z0-9+/]+={0,2}$/;

  if (!validPattern.test(cleaned)) {
    return {
      ok: false,
      error: {
        message: urlSafe
          ? 'Input contains characters invalid for URL-safe Base64 (expected A-Z, a-z, 0-9, -, _).'
          : 'Input contains characters invalid for standard Base64 (expected A-Z, a-z, 0-9, +, /, =).',
        empty: false,
      },
    };
  }

  const firstPad = cleaned.indexOf('=');
  if (firstPad !== -1 && /[^=]/.test(cleaned.slice(firstPad))) {
    return {
      ok: false,
      error: {
        message: 'Padding "=" characters may only appear at the end of a Base64 string.',
        empty: false,
      },
    };
  }

  const unpadded = cleaned.replace(/=+$/, '');
  if (unpadded.length % 4 === 1) {
    return {
      ok: false,
      error: {
        message: 'Invalid Base64 length. A Base64 string cannot have length mod 4 equal to 1.',
        empty: false,
      },
    };
  }

  let normalized = unpadded;
  if (urlSafe) {
    normalized = normalized.replaceAll('-', '+').replaceAll('_', '/');
  }

  const padNeeded = (4 - (normalized.length % 4)) % 4;
  if (cleaned.includes('=') && cleaned.length % 4 !== 0) {
    return {
      ok: false,
      error: {
        message: 'Invalid Base64 padding length. Padded strings must have length divisible by 4.',
        empty: false,
      },
    };
  }
  normalized += '='.repeat(padNeeded);

  try {
    const binary = atob(normalized);
    const bytes = binaryStringToBytes(binary);
    const decoded = utf8Decoder.decode(bytes);
    return {
      ok: true,
      output: decoded,
      stats: {
        inputBytes: textEncoder.encode(input).length,
        outputBytes: bytes.length,
        chars: decoded.length,
      },
    };
  } catch (err) {
    if (err instanceof TypeError) {
      return {
        ok: false,
        error: {
          message: 'Decoded bytes are not valid UTF-8 text.',
          empty: false,
        },
      };
    }
    return {
      ok: false,
      error: {
        message: 'Failed to decode Base64 input.',
        empty: false,
      },
    };
  }
}
