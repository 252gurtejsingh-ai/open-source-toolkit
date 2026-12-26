/**
 * Pure URL encoding, decoding, and query parameter parsing utilities.
 */

export const SAMPLE_URL =
  'https://example.com/search?q=open+source+toolkit&tag=json&tag=dev%20tools&lang=en#results';

export function encodeUrl(input, { mode = 'component', spaceAsPlus = false } = {}) {
  if (typeof input !== 'string' || input.length === 0) {
    return {
      ok: false,
      error: {
        message: 'Input is empty. Enter text or a URL to encode.',
        empty: true,
      },
    };
  }

  try {
    let output = mode === 'full' ? encodeURI(input) : encodeURIComponent(input);
    if (spaceAsPlus && mode === 'component') {
      output = output.replaceAll('%20', '+');
    }
    return { ok: true, output, mode };
  } catch {
    return {
      ok: false,
      error: {
        message: 'Input contains a lone UTF-16 surrogate that cannot be URL-encoded.',
        empty: false,
      },
    };
  }
}

export function decodeUrl(input, { mode = 'component', spaceAsPlus = false } = {}) {
  if (typeof input !== 'string' || input.length === 0) {
    return {
      ok: false,
      error: {
        message: 'Input is empty. Paste an encoded string or URL to decode.',
        empty: true,
      },
    };
  }

  const prepared = spaceAsPlus && mode === 'component' ? input.replaceAll('+', '%20') : input;

  try {
    const output = mode === 'full' ? decodeURI(prepared) : decodeURIComponent(prepared);
    return { ok: true, output, mode };
  } catch {
    return {
      ok: false,
      error: {
        message:
          'Malformed percent-encoding detected. Check sequences like "%ZZ" or incomplete UTF-8 bytes.',
        empty: false,
      },
    };
  }
}

export function parseQueryParams(input) {
  if (typeof input !== 'string' || input.trim().length === 0) {
    return { ok: true, params: [], rawQuery: '' };
  }

  const trimmed = input.trim();
  const withoutHash = trimmed.split('#')[0];
  let rawQuery = '';

  const questionIndex = withoutHash.indexOf('?');
  if (questionIndex !== -1) {
    rawQuery = withoutHash.slice(questionIndex + 1);
  } else if (!withoutHash.includes('://') && withoutHash.includes('=')) {
    rawQuery = withoutHash;
  } else {
    return { ok: true, params: [], rawQuery: '' };
  }

  if (rawQuery.length === 0) {
    return { ok: true, params: [], rawQuery: '' };
  }

  const searchParams = new URLSearchParams(rawQuery);
  const params = [];
  for (const [key, value] of searchParams.entries()) {
    params.push({ key, value });
  }

  return { ok: true, params, rawQuery };
}
