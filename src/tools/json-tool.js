/**
 * Pure JSON formatting, minification, key sorting, and validation helpers.
 * No DOM dependencies so unit tests run directly with node --test.
 */

const textEncoder = new TextEncoder();

export const SAMPLE_JSON = `{
  "toolkit": "open-source-toolkit",
  "license": "MIT",
  "localOnly": true,
  "tools": ["json", "base64", "url", "diff", "uuid"],
  "preferences": {
    "theme": "system",
    "indent": 2
  }
}`;

export function sortKeysDeep(value) {
  if (Array.isArray(value)) {
    return value.map(sortKeysDeep);
  }
  if (value !== null && typeof value === 'object') {
    const sorted = {};
    for (const key of Object.keys(value).sort()) {
      Object.defineProperty(sorted, key, {
        value: sortKeysDeep(value[key]),
        enumerable: true,
        configurable: true,
        writable: true,
      });
    }
    return sorted;
  }
  return value;
}

export function getLineAndColumnFromIndex(source, index) {
  const safeIndex = Math.max(0, Math.min(index, source.length));
  let line = 1;
  let column = 1;

  for (let i = 0; i < safeIndex; i += 1) {
    if (source[i] === '\n') {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }

  return { line, column };
}

export function findJsonErrorLocation(source) {
  let i = 0;
  const len = source.length;

  const skipWs = () => {
    while (i < len && (source[i] === ' ' || source[i] === '\t' || source[i] === '\n' || source[i] === '\r')) {
      i += 1;
    }
  };

  const failAt = (index = i) => {
    throw { index };
  };

  const parseString = () => {
    if (source[i] !== '"') {
      failAt();
    }
    i += 1;
    while (i < len) {
      const ch = source[i];
      if (ch === '"') {
        i += 1;
        return;
      }
      if (ch === '\\') {
        i += 1;
        if (i >= len) {
          failAt();
        }
        const esc = source[i];
        if (esc === 'u') {
          i += 1;
          for (let k = 0; k < 4; k += 1) {
            if (i >= len || !/[0-9a-fA-F]/.test(source[i])) {
              failAt();
            }
            i += 1;
          }
          continue;
        }
        if (!'"\\/bfnrt'.includes(esc)) {
          failAt();
        }
        i += 1;
        continue;
      }
      if (ch.charCodeAt(0) < 0x20) {
        failAt();
      }
      i += 1;
    }
    failAt(len);
  };

  const parseNumber = () => {
    const start = i;
    if (source[i] === '-') {
      i += 1;
    }
    if (source[i] === '0') {
      i += 1;
    } else if (source[i] >= '1' && source[i] <= '9') {
      while (i < len && source[i] >= '0' && source[i] <= '9') {
        i += 1;
      }
    } else {
      failAt(start);
    }
    if (source[i] === '.') {
      i += 1;
      if (!(source[i] >= '0' && source[i] <= '9')) {
        failAt();
      }
      while (i < len && source[i] >= '0' && source[i] <= '9') {
        i += 1;
      }
    }
    if (source[i] === 'e' || source[i] === 'E') {
      i += 1;
      if (source[i] === '+' || source[i] === '-') {
        i += 1;
      }
      if (!(source[i] >= '0' && source[i] <= '9')) {
        failAt();
      }
      while (i < len && source[i] >= '0' && source[i] <= '9') {
        i += 1;
      }
    }
  };

  const parseLiteral = (literal) => {
    if (source.startsWith(literal, i)) {
      i += literal.length;
    } else {
      failAt();
    }
  };

  const parseValue = () => {
    skipWs();
    if (i >= len) {
      failAt(len);
    }
    const ch = source[i];
    if (ch === '{') {
      i += 1;
      skipWs();
      if (source[i] === '}') {
        i += 1;
        return;
      }
      while (true) {
        skipWs();
        parseString();
        skipWs();
        if (source[i] !== ':') {
          failAt();
        }
        i += 1;
        parseValue();
        skipWs();
        if (source[i] === ',') {
          i += 1;
          continue;
        }
        if (source[i] === '}') {
          i += 1;
          return;
        }
        failAt();
      }
    }
    if (ch === '[') {
      i += 1;
      skipWs();
      if (source[i] === ']') {
        i += 1;
        return;
      }
      while (true) {
        parseValue();
        skipWs();
        if (source[i] === ',') {
          i += 1;
          continue;
        }
        if (source[i] === ']') {
          i += 1;
          return;
        }
        failAt();
      }
    }
    if (ch === '"') {
      parseString();
      return;
    }
    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      parseNumber();
      return;
    }
    if (ch === 't') {
      parseLiteral('true');
      return;
    }
    if (ch === 'f') {
      parseLiteral('false');
      return;
    }
    if (ch === 'n') {
      parseLiteral('null');
      return;
    }
    failAt();
  };

  try {
    parseValue();
    skipWs();
    if (i < len) {
      failAt(i);
    }
    return null;
  } catch (err) {
    if (err && typeof err.index === 'number') {
      return getLineAndColumnFromIndex(source, err.index);
    }
    return null;
  }
}

export function extractJsonErrorLocation(errorMessage, source) {
  const lineColMatch = /line\s+(\d+)\s+column\s+(\d+)/i.exec(errorMessage);
  if (lineColMatch) {
    return {
      line: Number.parseInt(lineColMatch[1], 10),
      column: Number.parseInt(lineColMatch[2], 10),
    };
  }

  const posMatch = /position\s+(\d+)/i.exec(errorMessage);
  if (posMatch) {
    const index = Number.parseInt(posMatch[1], 10);
    return getLineAndColumnFromIndex(source, index);
  }

  return typeof source === 'string' && source.length > 0 ? findJsonErrorLocation(source) : null;
}

function getRootType(value) {
  if (value === null) {
    return 'null';
  }
  if (Array.isArray(value)) {
    return 'array';
  }
  return typeof value;
}

export function getJsonStats(parsedValue, serializedText) {
  const rootType = getRootType(parsedValue);
  let topLevelCount = null;
  if (rootType === 'array') {
    topLevelCount = parsedValue.length;
  } else if (rootType === 'object') {
    topLevelCount = Object.keys(parsedValue).length;
  }

  return {
    rootType,
    topLevelCount,
    bytes: textEncoder.encode(serializedText).length,
    chars: serializedText.length,
    lines: serializedText.length === 0 ? 0 : serializedText.split('\n').length,
  };
}

export function parseJson(input) {
  if (typeof input !== 'string' || input.trim().length === 0) {
    return {
      ok: false,
      error: {
        message: 'Input is empty. Paste JSON text to format or validate.',
        line: null,
        column: null,
        empty: true,
      },
    };
  }

  try {
    const value = JSON.parse(input);
    return { ok: true, value };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON syntax.';
    const location = extractJsonErrorLocation(message, input);
    return {
      ok: false,
      error: {
        message,
        line: location ? location.line : null,
        column: location ? location.column : null,
        empty: false,
      },
    };
  }
}

function resolveIndent(indent) {
  if (indent === 'tab' || indent === '\t') {
    return '\t';
  }
  if (indent === 4 || indent === '4') {
    return 4;
  }
  return 2;
}

export function formatJson(input, { indent = 2, sortKeys = false } = {}) {
  const parsed = parseJson(input);
  if (!parsed.ok) {
    return parsed;
  }

  const prepared = sortKeys ? sortKeysDeep(parsed.value) : parsed.value;
  const output = JSON.stringify(prepared, null, resolveIndent(indent));
  return {
    ok: true,
    output,
    value: prepared,
    stats: getJsonStats(prepared, output),
  };
}

export function minifyJson(input, { sortKeys = false } = {}) {
  const parsed = parseJson(input);
  if (!parsed.ok) {
    return parsed;
  }

  const prepared = sortKeys ? sortKeysDeep(parsed.value) : parsed.value;
  const output = JSON.stringify(prepared);
  return {
    ok: true,
    output,
    value: prepared,
    stats: getJsonStats(prepared, output),
  };
}

export function validateJson(input) {
  const parsed = parseJson(input);
  if (!parsed.ok) {
    return parsed;
  }
  return {
    ok: true,
    value: parsed.value,
    stats: getJsonStats(parsed.value, input),
  };
}
