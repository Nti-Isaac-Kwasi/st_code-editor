import { EditorLanguage } from '../types/studio';

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

export function formatHtml(code: string, tabSize = 2): string {
  const indent = ' '.repeat(tabSize);
  const tokens = code
    .replace(/\r\n/g, '\n')
    .replace(/>\s+</g, '>\n<')
    .split('\n');

  let level = 0;
  const out: string[] = [];

  for (const raw of tokens) {
    const line = raw.trim();
    if (!line) continue;

    if (/^<\//.test(line)) {
      level = Math.max(0, level - 1);
    }

    out.push(indent.repeat(level) + line);

    const isComment = line.startsWith('<!--') && line.endsWith('-->');
    const isDoctype = /^<!doctype/i.test(line);
    const isClosing = /^<\//.test(line);
    const isSelfClosing = /\/>$/.test(line);
    const openMatch = line.match(/^<([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^>]*)?>/);

    if (!isComment && !isDoctype && !isClosing && !isSelfClosing && openMatch) {
      const tag = openMatch[1].toLowerCase();
      const closesOnSameLine = new RegExp(`</${tag}>\\s*$`, 'i').test(line);
      if (!VOID_ELEMENTS.has(tag) && !closesOnSameLine) {
        level++;
      }
    }
  }

  return out.join('\n');
}

export function formatCss(code: string, tabSize = 2): string {
  const indent = ' '.repeat(tabSize);
  const normalized = code
    .replace(/\r\n/g, '\n')
    .replace(/\/\*[\s\S]*?\*\//g, (m) => `\n${m.trim()}\n`)
    .replace(/\s*{\s*/g, ' {\n')
    .replace(/\s*}\s*/g, '\n}\n')
    .replace(/;\s*/g, ';\n');

  let level = 0;
  const lines = normalized.split('\n');
  const out: string[] = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('}')) {
      level = Math.max(0, level - 1);
    }
    out.push(indent.repeat(level) + line);
    if (line.endsWith('{')) {
      level++;
    }
    if (line === '}' && level === 0) {
      out.push('');
    }
  }

  return out.join('\n').trim();
}

export function formatJavaScript(code: string, tabSize = 2): string {
  const indent = ' '.repeat(tabSize);
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  let level = 0;
  const out: string[] = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (out.length > 0 && out[out.length - 1] !== '') out.push('');
      continue;
    }

    if (/^[}\])]/.test(line)) {
      level = Math.max(0, level - 1);
    }

    out.push(indent.repeat(level) + line);

    const opens = (line.match(/[{([]/g) || []).length;
    const closes = (line.match(/[})\]]/g) || []).length;
    const startsWithClose = /^[}\])]/.test(line) ? 1 : 0;
    level = Math.max(0, level + opens - closes + startsWithClose);
  }

  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function formatCode(code: string, language: EditorLanguage, tabSize = 2): string {
  if (!code.trim()) return code;
  if (language === 'html') return formatHtml(code, tabSize);
  if (language === 'css') return formatCss(code, tabSize);
  return formatJavaScript(code, tabSize);
}
