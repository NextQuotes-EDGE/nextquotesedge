// Minimal frontmatter parser for the portfolio's project MDX files.
// Replaces gray-matter: the project frontmatter is a small, controlled YAML
// subset (flat scalars, booleans, and arrays), which this parser handles
// without gray-matter's eval-based engine detection. Used by both the client
// (src/lib/projects.ts) and the server (shared/github-content.js) so the
// static fallback and live API produce identical shapes.

export function parseFrontmatter(raw) {
  const text = String(raw).replace(/^\uFEFF/, '');
  const lines = text.split(/\r?\n/);

  if (lines.length === 0 || lines[0].trim() !== '---') {
    return { data: {}, content: text };
  }

  let closingIdx = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === '---') {
      closingIdx = i;
      break;
    }
  }

  if (closingIdx === -1) {
    return { data: {}, content: text };
  }

  const data = {};
  let currentKey = null;

  for (let i = 1; i < closingIdx; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) continue;

    const keyMatch = trimmed.match(/^([A-Za-z][A-Za-z0-9_]*):(?:\s*(.*))?$/);
    if (keyMatch) {
      const key = keyMatch[1];
      const rawValue = (keyMatch[2] || '').trim();
      currentKey = key;
      if (rawValue === '') {
        // Empty value: expect a block list of `- item` lines below.
        data[key] = [];
      } else {
        data[key] = parseValue(rawValue);
      }
      continue;
    }

    // Block list item belonging to the current key.
    if (currentKey !== null && Array.isArray(data[currentKey]) && /^-[\s]/.test(trimmed)) {
      data[currentKey].push(parseScalar(unquote(trimmed.slice(1).trim())));
    }
  }

  const content = lines.slice(closingIdx + 1).join('\n');
  return { data, content };
}

function parseValue(value) {
  if (value.startsWith('[') && value.endsWith(']')) {
    return parseInlineArray(value.slice(1, -1));
  }
  return parseScalar(unquote(value));
}

function parseInlineArray(inner) {
  const items = [];
  let current = '';
  let inDouble = false;
  let inSingle = false;

  for (let i = 0; i < inner.length; i += 1) {
    const char = inner[i];
    if (char === '"' && !inSingle) {
      inDouble = !inDouble;
      current += char;
    } else if (char === "'" && !inDouble) {
      inSingle = !inSingle;
      current += char;
    } else if (char === ',' && !inDouble && !inSingle) {
      const token = current.trim();
      if (token) items.push(parseScalar(unquote(token)));
      current = '';
    } else {
      current += char;
    }
  }

  const last = current.trim();
  if (last) items.push(parseScalar(unquote(last)));

  return items;
}

function parseScalar(value) {
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null' || value === '~') return null;
  if (/^-?\d+$/.test(value)) return parseInt(value, 10);
  if (/^-?\d+\.\d+$/.test(value)) return parseFloat(value);
  return value;
}

function unquote(value) {
  const v = value.trim();
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
    return v.slice(1, -1).replace(/\\(["\\])/g, '$1');
  }
  if (v.length >= 2 && v.startsWith("'") && v.endsWith("'")) {
    return v.slice(1, -1).replace(/''/g, "'");
  }
  return v;
}