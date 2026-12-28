import JSZip from 'jszip';
import { Project } from '../types/studio';
import { buildExecutionDocument } from './executionEngine';

export function sanitizeFileName(name: string): string {
  return (name || 'html-studio-project')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'html-studio-project';
}

interface SavePickerWindow extends Window {
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: Array<{ description: string; accept: Record<string, string[]> }>;
  }) => Promise<{
    createWritable: () => Promise<{
      write: (data: Blob | string) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
}

export type SaveOutcome = 'saved-fs' | 'downloaded' | 'cancelled';

async function triggerBlobDownload(blob: Blob, filename: string): Promise<void> {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 400);
}

export async function saveTextFile(
  content: string,
  filename: string,
  mimeType: string,
  extension: string,
  description: string
): Promise<SaveOutcome> {
  const win = window as SavePickerWindow;
  if (typeof win.showSaveFilePicker === 'function') {
    try {
      const handle = await win.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description, accept: { [mimeType]: [extension] } }],
      });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
      return 'saved-fs';
    } catch (err) {
      const error = err as DOMException;
      if (error?.name === 'AbortError') return 'cancelled';
      // Fall back to standard download if File System Access API is blocked in an iframe.
    }
  }

  await triggerBlobDownload(new Blob([content], { type: mimeType }), filename);
  return 'downloaded';
}

export async function exportStandaloneHtml(project: Project): Promise<SaveOutcome> {
  const { standaloneHtml } = buildExecutionDocument(
    project.html,
    project.css,
    project.js,
    project.name,
    'export'
  );
  const filename = `${sanitizeFileName(project.name)}.html`;
  return saveTextFile(standaloneHtml, filename, 'text/html', '.html', 'HTML Document');
}

export async function exportProjectZip(project: Project): Promise<SaveOutcome> {
  const zip = new JSZip();
  const folderName = sanitizeFileName(project.name);
  const isFullDoc = /<!doctype\s+html/i.test(project.html) || /<html[\s>]/i.test(project.html);

  let indexHtml = project.html;
  if (!isFullDoc) {
    indexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${project.name}</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
${project.html}
  <script src="script.js"></script>
</body>
</html>
`;
  }

  const readme = `# ${project.name}

Created with HTML Studio.

## Files
- \`index.html\` — Main HTML document
- \`styles.css\` — Stylesheet
- \`script.js\` — JavaScript logic

Open \`index.html\` directly in any modern browser to view this project.
`;

  zip.file('index.html', indexHtml);
  zip.file('styles.css', project.css);
  zip.file('script.js', project.js);
  zip.file('README.md', readme);

  const blob = await zip.generateAsync({ type: 'blob' });
  const filename = `${folderName}.zip`;

  const win = window as SavePickerWindow;
  if (typeof win.showSaveFilePicker === 'function') {
    try {
      const handle = await win.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: 'ZIP Archive', accept: { 'application/zip': ['.zip'] } }],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return 'saved-fs';
    } catch (err) {
      const error = err as DOMException;
      if (error?.name === 'AbortError') return 'cancelled';
    }
  }

  await triggerBlobDownload(blob, filename);
  return 'downloaded';
}

export interface ImportedProjectData {
  name?: string;
  html?: string;
  css?: string;
  js?: string;
  importedFiles: string[];
}

export async function readImportedFiles(fileList: FileList | File[]): Promise<ImportedProjectData> {
  const files = Array.from(fileList);
  const result: ImportedProjectData = { importedFiles: [] };
  const cssParts: string[] = [];
  const jsParts: string[] = [];

  for (const file of files) {
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.html') || lower.endsWith('.htm')) {
      const text = await file.text();
      if (!result.html || lower === 'index.html') {
        result.html = text;
        if (!result.name && lower !== 'index.html') {
          result.name = file.name.replace(/\.(html|htm)$/i, '');
        }
      }
      result.importedFiles.push(file.name);
    } else if (lower.endsWith('.css')) {
      const text = await file.text();
      cssParts.push(files.length > 1 && cssParts.length > 0 ? `/* ${file.name} */\n${text}` : text);
      result.importedFiles.push(file.name);
    } else if (lower.endsWith('.js') || lower.endsWith('.mjs')) {
      const text = await file.text();
      jsParts.push(files.length > 1 && jsParts.length > 0 ? `/* ${file.name} */\n${text}` : text);
      result.importedFiles.push(file.name);
    }
  }

  if (cssParts.length > 0) result.css = cssParts.join('\n\n');
  if (jsParts.length > 0) result.js = jsParts.join('\n\n');

  if (!result.name && files.length > 0) {
    const rel = (files[0] as File & { webkitRelativePath?: string }).webkitRelativePath;
    if (rel && rel.includes('/')) {
      result.name = rel.split('/')[0];
    }
  }

  return result;
}
