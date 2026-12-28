import { ProblemEntry } from '../types/studio';

export interface BuildResult {
  srcDoc: string;
  standaloneHtml: string;
  byteSize: number;
  htmlBytes: number;
  cssBytes: number;
  jsBytes: number;
  isFullDocument: boolean;
}

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

export function byteLength(str: string): number {
  return new TextEncoder().encode(str).length;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function escapeClosingScript(code: string): string {
  return code.replace(/<\/script/gi, '<\\/script');
}

function escapeClosingStyle(code: string): string {
  return code.replace(/<\/style/gi, '<\\/style');
}

function createSandboxBridge(runId: string): string {
  return `
<script data-html-studio-bridge="true">
(function() {
  const RUN_ID = ${JSON.stringify(runId)};
  const send = function(payload) {
    try {
      window.parent.postMessage(Object.assign({ __htmlStudio: true, runId: RUN_ID }, payload), '*');
    } catch (_) {}
  };

  const serialize = function(value, depth) {
    depth = depth || 0;
    if (depth > 3) return '[Object]';
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    const type = typeof value;
    if (type === 'string') return value;
    if (type === 'number' || type === 'boolean' || type === 'bigint') return String(value);
    if (type === 'symbol') return value.toString();
    if (type === 'function') return '[Function: ' + (value.name || 'anonymous') + ']';
    if (value instanceof Error) {
      return value.stack ? value.name + ': ' + value.message : String(value);
    }
    if (typeof Element !== 'undefined' && value instanceof Element) {
      const id = value.id ? '#' + value.id : '';
      const cls = value.className && typeof value.className === 'string'
        ? '.' + value.className.trim().split(/\\s+/).slice(0, 2).join('.')
        : '';
      return '<' + value.tagName.toLowerCase() + id + cls + '>';
    }
    if (Array.isArray(value)) {
      const items = value.slice(0, 20).map(function(v) { return serialize(v, depth + 1); });
      if (value.length > 20) items.push('… +' + (value.length - 20) + ' more');
      return '[' + items.join(', ') + ']';
    }
    try {
      const seen = new WeakSet();
      return JSON.stringify(value, function(_, v) {
        if (typeof v === 'object' && v !== null) {
          if (seen.has(v)) return '[Circular]';
          seen.add(v);
        }
        if (typeof v === 'function') return '[Function]';
        if (typeof v === 'bigint') return String(v) + 'n';
        return v;
      }, 2);
    } catch (_) {
      return Object.prototype.toString.call(value);
    }
  };

  ['log', 'info', 'warn', 'error', 'debug'].forEach(function(level) {
    const orig = console[level] ? console[level].bind(console) : function() {};
    console[level] = function() {
      const args = Array.prototype.slice.call(arguments);
      send({
        type: 'console',
        level: level === 'debug' ? 'log' : level,
        messages: args.map(function(arg) { return serialize(arg, 0); }),
        timestamp: Date.now()
      });
      try { orig.apply(console, args); } catch (_) {}
    };
  });

  window.addEventListener('error', function(event) {
    if (event.target && event.target !== window) {
      const tag = event.target.tagName ? event.target.tagName.toLowerCase() : 'resource';
      const src = event.target.src || event.target.href || '';
      send({
        type: 'console',
        level: 'warn',
        messages: ['Failed to load ' + tag + (src ? ': ' + src : '')],
        timestamp: Date.now()
      });
      return;
    }
    send({
      type: 'console',
      level: 'runtime',
      messages: [event.message || 'Uncaught runtime error'],
      line: event.lineno || undefined,
      column: event.colno || undefined,
      source: event.filename ? 'script.js' : undefined,
      timestamp: Date.now()
    });
  }, true);

  window.addEventListener('unhandledrejection', function(event) {
    const reason = event.reason;
    const msg = reason instanceof Error
      ? reason.name + ': ' + reason.message
      : serialize(reason, 0);
    send({
      type: 'console',
      level: 'runtime',
      messages: ['Unhandled Promise Rejection: ' + msg],
      timestamp: Date.now()
    });
  });

  const origClear = console.clear ? console.clear.bind(console) : null;
  console.clear = function() {
    send({ type: 'clear' });
    if (origClear) { try { origClear(); } catch (_) {} }
  };

  window.addEventListener('DOMContentLoaded', function() {
    send({ type: 'ready', title: document.title || '', timestamp: Date.now() });
  });
})();
<\/script>`;
}

export function buildExecutionDocument(
  html: string,
  css: string,
  js: string,
  title: string,
  runId: string
): BuildResult {
  const safeHtml = html || '';
  const safeCss = css || '';
  const safeJs = js || '';
  const trimmed = safeHtml.trim();
  const isFullDocument = /<!doctype\s+html/i.test(trimmed) || /<html[\s>]/i.test(trimmed);

  const bridge = createSandboxBridge(runId);
  const styleBlock = safeCss.trim()
    ? `<style data-html-studio-css="true">\n${escapeClosingStyle(safeCss)}\n</style>`
    : '';
  const scriptBlock = safeJs.trim()
    ? `<script data-html-studio-js="true">\n${escapeClosingScript(safeJs)}\n<\/script>`
    : '';
  const standaloneStyle = safeCss.trim()
    ? `<style>\n${escapeClosingStyle(safeCss)}\n</style>`
    : '';
  const standaloneScript = safeJs.trim()
    ? `<script>\n${escapeClosingScript(safeJs)}\n<\/script>`
    : '';

  const emptyStateMarkup =
    !trimmed && !safeCss.trim() && !safeJs.trim()
      ? `<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;color:#64748b;background:#f8fafc;padding:24px;text-align:center;">
          <div>
            <p style="font-size:15px;font-weight:600;color:#334155;margin:0 0 6px;">Ready to render</p>
            <p style="font-size:13px;margin:0;">Add HTML, CSS, or JavaScript in the editor and click Run.</p>
          </div>
        </div>`
      : safeHtml;

  let srcDoc = '';
  let standaloneHtml = '';

  if (isFullDocument) {
    srcDoc = safeHtml;
    standaloneHtml = safeHtml;

    if (/<head[\s>]/i.test(srcDoc)) {
      srcDoc = srcDoc.replace(/<head([^>]*)>/i, `<head$1>\n${bridge}`);
    } else {
      srcDoc = srcDoc.replace(/<html([^>]*)>/i, `<html$1><head>${bridge}</head>`);
    }

    if (styleBlock) {
      if (/<\/head>/i.test(srcDoc)) {
        srcDoc = srcDoc.replace(/<\/head>/i, `${styleBlock}\n</head>`);
        standaloneHtml = standaloneHtml.replace(/<\/head>/i, `${standaloneStyle}\n</head>`);
      } else {
        srcDoc = `${styleBlock}\n${srcDoc}`;
        standaloneHtml = `${standaloneStyle}\n${standaloneHtml}`;
      }
    }

    if (scriptBlock) {
      if (/<\/body>/i.test(srcDoc)) {
        srcDoc = srcDoc.replace(/<\/body>/i, `${scriptBlock}\n</body>`);
        standaloneHtml = standaloneHtml.replace(/<\/body>/i, `${standaloneScript}\n</body>`);
      } else {
        srcDoc = `${srcDoc}\n${scriptBlock}`;
        standaloneHtml = `${standaloneHtml}\n${standaloneScript}`;
      }
    }
  } else {
    const escapedTitle = title.replace(/[<>&"]/g, (ch) => {
      switch (ch) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '"': return '&quot;';
        default: return ch;
      }
    });

    srcDoc = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapedTitle}</title>
  ${bridge}
  ${styleBlock}
</head>
<body>
${emptyStateMarkup}
${scriptBlock}
</body>
</html>`;

    standaloneHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapedTitle}</title>
  ${standaloneStyle}
</head>
<body>
${safeHtml}
${standaloneScript}
</body>
</html>`;
  }

  const htmlBytes = byteLength(safeHtml);
  const cssBytes = byteLength(safeCss);
  const jsBytes = byteLength(safeJs);

  return {
    srcDoc,
    standaloneHtml,
    byteSize: byteLength(standaloneHtml),
    htmlBytes,
    cssBytes,
    jsBytes,
    isFullDocument,
  };
}

/**
 * Lightweight static diagnostics for HTML, CSS, and JavaScript editors.
 */
export function analyzeCodeProblems(html: string, css: string, js: string): ProblemEntry[] {
  const problems: ProblemEntry[] = [];

  // 1. JavaScript syntax validation (parse only, never executes)
  if (js.trim()) {
    try {
      // eslint-disable-next-line no-new-func
      new Function(js);
    } catch (err) {
      const error = err as Error;
      let line = 1;
      const match =
        error.stack?.match(/<anonymous>:(\d+):(\d+)/) ||
        error.message.match(/line\s+(\d+)/i);
      if (match) {
        const parsedLine = parseInt(match[1], 10);
        // `new Function` wraps the code with a header of 2 lines in V8.
        line = Math.max(1, error.stack?.includes('<anonymous>') ? parsedLine - 2 : parsedLine);
      }
      problems.push({
        id: `js-syntax-${line}`,
        severity: 'error',
        language: 'javascript',
        message: error.message || 'JavaScript syntax error',
        line,
      });
    }
  }

  // 2. CSS brace & comment balance check
  if (css.trim()) {
    let depth = 0;
    let inComment = false;
    let lastOpenLine = 1;
    let line = 1;
    let inQuote: string | null = null;

    for (let i = 0; i < css.length; i++) {
      const ch = css[i];
      const next = css[i + 1];
      if (ch === '\n') line++;

      if (inComment) {
        if (ch === '*' && next === '/') {
          inComment = false;
          i++;
        }
        continue;
      }

      if (inQuote) {
        if (ch === '\\') {
          i++;
        } else if (ch === inQuote) {
          inQuote = null;
        }
        continue;
      }

      if (ch === '/' && next === '*') {
        inComment = true;
        i++;
      } else if (ch === '"' || ch === "'") {
        inQuote = ch;
      } else if (ch === '{') {
        if (depth === 0) lastOpenLine = line;
        depth++;
      } else if (ch === '}') {
        depth--;
        if (depth < 0) {
          problems.push({
            id: `css-extra-brace-${line}`,
            severity: 'error',
            language: 'css',
            message: 'Unexpected closing brace "}" in CSS.',
            line,
          });
          depth = 0;
        }
      }
    }

    if (inComment) {
      problems.push({
        id: `css-unclosed-comment`,
        severity: 'warning',
        language: 'css',
        message: 'Unclosed CSS comment "/* ... */".',
        line,
      });
    }
    if (depth > 0) {
      problems.push({
        id: `css-unclosed-brace-${lastOpenLine}`,
        severity: 'error',
        language: 'css',
        message: `Missing ${depth} closing brace${depth > 1 ? 's' : ''} "}" in CSS.`,
        line: lastOpenLine,
      });
    }
  }

  // 3. HTML tag balance heuristic (ignores comments, script, style, void tags)
  if (html.trim()) {
    const cleaned = html
      .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '))
      .replace(/<(script|style)([^>]*)>([\s\S]*?)<\/\1>/gi, (m) => m.replace(/[^\n]/g, ' '));

    const stack: { tag: string; line: number }[] = [];
    const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^<>]*)?\/?>/g;
    let match: RegExpExecArray | null;

    while ((match = tagRegex.exec(cleaned)) !== null) {
      const full = match[0];
      const tag = match[1].toLowerCase();
      if (VOID_TAGS.has(tag) || full.endsWith('/>')) continue;

      const line = cleaned.slice(0, match.index).split('\n').length;
      if (full.startsWith('</')) {
        const lastIdx = [...stack].reverse().findIndex((item) => item.tag === tag);
        if (lastIdx === -1) {
          problems.push({
            id: `html-stray-close-${line}-${tag}`,
            severity: 'warning',
            language: 'html',
            message: `Closing tag </${tag}> has no matching opening tag.`,
            line,
          });
        } else {
          const stackPos = stack.length - 1 - lastIdx;
          const unclosed = stack.slice(stackPos + 1);
          unclosed.forEach((u) => {
            problems.push({
              id: `html-unclosed-${u.line}-${u.tag}`,
              severity: 'warning',
              language: 'html',
              message: `Tag <${u.tag}> appears unclosed before </${tag}>.`,
              line: u.line,
            });
          });
          stack.length = stackPos;
        }
      } else {
        stack.push({ tag, line });
      }
    }

    stack.slice(0, 5).forEach((item) => {
      if (item.tag !== 'html' && item.tag !== 'body' && item.tag !== 'head') {
        problems.push({
          id: `html-open-eof-${item.line}-${item.tag}`,
          severity: 'warning',
          language: 'html',
          message: `Unclosed HTML tag <${item.tag}>.`,
          line: item.line,
        });
      }
    });
  }

  return problems.slice(0, 25);
}
