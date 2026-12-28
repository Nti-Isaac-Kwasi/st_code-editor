import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PanelLeftOpen, PanelRightOpen } from 'lucide-react';
import {
  ConsoleEntry,
  ConsoleLevel,
  ConsoleTab,
  DEFAULT_SETTINGS,
  EditorLanguage,
  EditorSettings,
  OutputLog,
  PreviewDevice,
  ProblemEntry,
  Project,
  ProjectTemplate,
  ToastMessage,
  ViewportSize,
  WorkspaceLayout,
} from '../types/studio';
import {
  deleteProjectById,
  getActiveProjectId,
  getAllProjects,
  loadSettings,
  saveProject,
  saveSettings,
  setActiveProjectId,
} from '../lib/db';
import {
  analyzeCodeProblems,
  buildExecutionDocument,
  formatBytes,
} from '../lib/executionEngine';
import {
  exportProjectZip,
  exportStandaloneHtml,
  readImportedFiles,
  sanitizeFileName,
  saveTextFile,
} from '../lib/fileOperations';
import { formatCode } from '../lib/formatter';
import { DEFAULT_TEMPLATE, PROJECT_TEMPLATES } from '../data/templates';
import { TopBar } from './TopBar';
import { Sidebar } from './Sidebar';
import { EditorTabs } from './EditorTabs';
import { CodeEditor, CodeEditorHandle } from './CodeEditor';
import { PreviewPanel } from './PreviewPanel';
import { ConsolePanel } from './ConsolePanel';
import { SettingsModal } from './SettingsModal';
import { TemplateGallery } from './TemplateGallery';
import { ShortcutsModal } from './ShortcutsModal';
import { ConfirmDialog } from './ConfirmDialog';
import { ToastNotifications } from './ToastNotifications';

function createProjectFromTemplate(template: ProjectTemplate, customName?: string): Project {
  const now = Date.now();
  return {
    id: `proj-${now}-${Math.random().toString(36).slice(2, 7)}`,
    name: customName || template.name,
    description: template.description,
    templateId: template.id,
    html: template.html,
    css: template.css,
    js: template.js,
    createdAt: now,
    updatedAt: now,
  };
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AppShell() {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<EditorSettings>(DEFAULT_SETTINGS);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectIdState] = useState<string>('');
  const [activeTab, setActiveTab] = useState<EditorLanguage>('html');
  const [layout, setLayout] = useState<WorkspaceLayout>(DEFAULT_SETTINGS.defaultLayout);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(244);
  const [splitRatio, setSplitRatio] = useState(0.5);
  const [editorCollapsed, setEditorCollapsed] = useState(false);
  const [previewCollapsed, setPreviewCollapsed] = useState(false);
  const [consoleExpanded, setConsoleExpanded] = useState(DEFAULT_SETTINGS.consoleVisibleByDefault);
  const [consoleHeight, setConsoleHeight] = useState(188);
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('console');
  const [previewDevice, setPreviewDevice] = useState<PreviewDevice>(
    DEFAULT_SETTINGS.defaultPreviewDevice
  );
  const [customViewport, setCustomViewport] = useState<ViewportSize>({ width: 1024, height: 680 });
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });

  const [srcDoc, setSrcDoc] = useState('');
  const [runKey, setRunKey] = useState(0);
  const activeRunIdRef = useRef<string>('init');
  const runStartedAtRef = useRef<number>(Date.now());

  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>([]);
  const [problems, setProblems] = useState<ProblemEntry[]>([]);
  const [outputLogs, setOutputLogs] = useState<OutputLog[]>([]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    destructive: boolean;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm',
    destructive: false,
    onConfirm: () => {},
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [dragging, setDragging] = useState<'none' | 'sidebar' | 'split' | 'console'>('none');

  const editorRef = useRef<CodeEditorHandle>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const autoSaveTimerRef = useRef<number | null>(null);
  const autoRunTimerRef = useRef<number | null>(null);
  const analysisTimerRef = useRef<number | null>(null);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0] || null,
    [projects, activeProjectId]
  );

  const pushToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = makeId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const appendOutput = useCallback(
    (status: OutputLog['status'], message: string, detail?: string) => {
      setOutputLogs((prev) => [
        { id: makeId('out'), timestamp: Date.now(), status, message, detail },
        ...prev.slice(0, 49),
      ]);
    },
    []
  );

  const executeProject = useCallback(
    (project: Project, options?: { clearConsole?: boolean; announce?: boolean }) => {
      const runId = makeId('run');
      activeRunIdRef.current = runId;
      runStartedAtRef.current = performance.now();

      if (options?.clearConsole !== false) {
        setConsoleEntries([]);
      }

      const result = buildExecutionDocument(
        project.html,
        project.css,
        project.js,
        project.name,
        runId
      );

      setSrcDoc(result.srcDoc);
      setRunKey((k) => k + 1);

      const detected = analyzeCodeProblems(project.html, project.css, project.js);
      setProblems(detected);

      const errorCount = detected.filter((p) => p.severity === 'error').length;
      const summary = `HTML ${formatBytes(result.htmlBytes)} · CSS ${formatBytes(result.cssBytes)} · JS ${formatBytes(result.jsBytes)}`;

      if (errorCount > 0) {
        appendOutput(
          'warning',
          `Rendered with ${errorCount} detected syntax ${errorCount === 1 ? 'error' : 'errors'}.`,
          summary
        );
      } else {
        appendOutput('success', `Executed "${project.name}"`, summary);
      }

      if (options?.announce) {
        pushToast('info', 'Preview updated', `${formatBytes(result.byteSize)} combined document`);
      }
    },
    [appendOutput, pushToast]
  );

  // Sync theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  // Initial load from IndexedDB
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [storedSettings, storedProjects, lastActiveId] = await Promise.all([
        loadSettings(),
        getAllProjects(),
        getActiveProjectId(),
      ]);
      if (cancelled) return;

      setSettings(storedSettings);
      setLayout(storedSettings.defaultLayout);
      setPreviewDevice(storedSettings.defaultPreviewDevice);
      setConsoleExpanded(storedSettings.consoleVisibleByDefault);

      // Start with sidebar collapsed on compact viewports so editor & preview stay generous
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      }

      let initialProjects = storedProjects;
      if (initialProjects.length === 0) {
        const starter = createProjectFromTemplate(DEFAULT_TEMPLATE, 'Fieldwork Landing Page');
        await saveProject(starter);
        await setActiveProjectId(starter.id);
        initialProjects = [starter];
      }

      const selected =
        initialProjects.find((p) => p.id === lastActiveId) || initialProjects[0];

      setProjects(initialProjects);
      setActiveProjectIdState(selected.id);
      executeProject(selected, { clearConsole: true });
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Listen for sandboxed iframe console & lifecycle postMessages
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || !data.__htmlStudio || data.runId !== activeRunIdRef.current) return;

      if (data.type === 'clear') {
        setConsoleEntries([]);
        return;
      }

      if (data.type === 'ready') {
        const ms = Math.max(1, Math.round(performance.now() - runStartedAtRef.current));
        appendOutput('info', 'DOM ready inside sandboxed preview', `${ms} ms`);
        return;
      }

      if (data.type === 'console') {
        const level = (data.level || 'log') as ConsoleLevel;
        const entry: ConsoleEntry = {
          id: makeId('log'),
          level,
          messages: Array.isArray(data.messages) ? data.messages : [String(data.messages || '')],
          timestamp: data.timestamp || Date.now(),
          line: data.line,
          column: data.column,
          source: data.source,
        };
        setConsoleEntries((prev) => [...prev.slice(-199), entry]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [appendOutput]);

  // Update & persist settings
  const handleSettingsChange = useCallback((next: EditorSettings) => {
    setSettings(next);
    saveSettings(next).catch(() => {});
  }, []);

  // Update active project field + schedule auto-save, diagnostics, auto-preview
  const updateActiveCode = useCallback(
    (language: EditorLanguage, value: string) => {
      if (!activeProject) return;
      const key = language === 'html' ? 'html' : language === 'css' ? 'css' : 'js';
      const updated: Project = { ...activeProject, [key]: value, updatedAt: Date.now() };

      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setHasUnsavedChanges(true);

      // Static diagnostics debounce
      if (analysisTimerRef.current) window.clearTimeout(analysisTimerRef.current);
      analysisTimerRef.current = window.setTimeout(() => {
        setProblems(analyzeCodeProblems(updated.html, updated.css, updated.js));
      }, 260);

      // Auto-preview debounce
      if (settings.autoPreview) {
        if (autoRunTimerRef.current) window.clearTimeout(autoRunTimerRef.current);
        autoRunTimerRef.current = window.setTimeout(() => {
          executeProject(updated, { clearConsole: true });
        }, 480);
      }

      // Auto-save debounce
      if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = window.setTimeout(async () => {
        setIsSaving(true);
        await saveProject(updated);
        setIsSaving(false);
        setHasUnsavedChanges(false);
      }, 1200);
    },
    [activeProject, settings.autoPreview, executeProject]
  );

  // Manual save (with optional auto-format)
  const handleManualSave = useCallback(async () => {
    if (!activeProject) return;
    if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);

    let toSave = activeProject;
    if (settings.autoFormatOnSave) {
      toSave = {
        ...activeProject,
        html: formatCode(activeProject.html, 'html', settings.tabSize),
        css: formatCode(activeProject.css, 'css', settings.tabSize),
        js: formatCode(activeProject.js, 'javascript', settings.tabSize),
        updatedAt: Date.now(),
      };
      setProjects((prev) => prev.map((p) => (p.id === toSave.id ? toSave : p)));
    }

    setIsSaving(true);
    try {
      await saveProject(toSave);
      setHasUnsavedChanges(false);
      pushToast('success', 'Project saved', `"${toSave.name}" saved locally`);
    } catch {
      pushToast('error', 'Save failed', 'Could not write to browser storage.');
    } finally {
      setIsSaving(false);
    }
  }, [activeProject, settings.autoFormatOnSave, settings.tabSize, pushToast]);

  const handleRun = useCallback(() => {
    if (!activeProject) return;
    if (autoRunTimerRef.current) window.clearTimeout(autoRunTimerRef.current);
    executeProject(activeProject, { clearConsole: true, announce: false });
  }, [activeProject, executeProject]);

  const handleSelectProject = useCallback(
    async (id: string) => {
      const target = projects.find((p) => p.id === id);
      if (!target) return;
      setActiveProjectIdState(target.id);
      await setActiveProjectId(target.id);
      setHasUnsavedChanges(false);
      executeProject(target, { clearConsole: true });
      if (window.innerWidth < 1024) setSidebarOpen(false);
    },
    [projects, executeProject]
  );

  const handleNewProject = useCallback(async () => {
    const blank = PROJECT_TEMPLATES[0];
    const nextNum = projects.length + 1;
    const project = createProjectFromTemplate(blank, `Untitled Project ${nextNum}`);
    await saveProject(project);
    await setActiveProjectId(project.id);
    setProjects((prev) => [project, ...prev]);
    setActiveProjectIdState(project.id);
    setHasUnsavedChanges(false);
    setActiveTab('html');
    executeProject(project, { clearConsole: true });
    pushToast('success', 'New project created', project.name);
  }, [projects.length, executeProject, pushToast]);

  const handleSelectTemplate = useCallback(
    async (template: ProjectTemplate, mode: 'new' | 'replace') => {
      if (mode === 'new' || !activeProject) {
        const project = createProjectFromTemplate(template);
        await saveProject(project);
        await setActiveProjectId(project.id);
        setProjects((prev) => [project, ...prev]);
        setActiveProjectIdState(project.id);
        setHasUnsavedChanges(false);
        executeProject(project, { clearConsole: true });
        pushToast('success', 'Template loaded', `Created "${project.name}"`);
      } else {
        const updated: Project = {
          ...activeProject,
          html: template.html,
          css: template.css,
          js: template.js,
          templateId: template.id,
          updatedAt: Date.now(),
        };
        await saveProject(updated);
        setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        setHasUnsavedChanges(false);
        executeProject(updated, { clearConsole: true });
        pushToast('success', 'Template applied', `Replaced code with "${template.name}"`);
      }
      setTemplatesOpen(false);
    },
    [activeProject, executeProject, pushToast]
  );

  const handleRenameProject = useCallback(
    async (id: string, name: string) => {
      const target = projects.find((p) => p.id === id);
      if (!target) return;
      const updated: Project = { ...target, name, updatedAt: Date.now() };
      await saveProject(updated);
      setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
      pushToast('info', 'Project renamed', name);
    },
    [projects, pushToast]
  );

  const handleDuplicateProject = useCallback(
    async (id: string) => {
      const source = projects.find((p) => p.id === id);
      if (!source) return;
      const now = Date.now();
      const copy: Project = {
        ...source,
        id: makeId('proj'),
        name: `${source.name} (Copy)`,
        createdAt: now,
        updatedAt: now,
      };
      await saveProject(copy);
      await setActiveProjectId(copy.id);
      setProjects((prev) => [copy, ...prev]);
      setActiveProjectIdState(copy.id);
      executeProject(copy, { clearConsole: true });
      pushToast('success', 'Project duplicated', copy.name);
    },
    [projects, executeProject, pushToast]
  );

  const handleDeleteProject = useCallback(
    (id: string) => {
      const target = projects.find((p) => p.id === id);
      if (!target) return;
      setConfirmState({
        open: true,
        title: 'Delete project?',
        description: `Remove "${target.name}" from local storage? This action cannot be undone unless you have exported a copy.`,
        confirmLabel: 'Delete',
        destructive: true,
        onConfirm: async () => {
          setConfirmState((s) => ({ ...s, open: false }));
          await deleteProjectById(id);
          const remaining = projects.filter((p) => p.id !== id);
          if (remaining.length === 0) {
            const fallback = createProjectFromTemplate(PROJECT_TEMPLATES[0], 'Untitled Project');
            await saveProject(fallback);
            await setActiveProjectId(fallback.id);
            setProjects([fallback]);
            setActiveProjectIdState(fallback.id);
            executeProject(fallback, { clearConsole: true });
          } else {
            setProjects(remaining);
            if (activeProjectId === id) {
              await setActiveProjectId(remaining[0].id);
              setActiveProjectIdState(remaining[0].id);
              executeProject(remaining[0], { clearConsole: true });
            }
          }
          pushToast('info', 'Project deleted', target.name);
        },
      });
    },
    [projects, activeProjectId, executeProject, pushToast]
  );

  // Local file & folder imports
  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    try {
      const imported = await readImportedFiles(fileList);
      if (imported.importedFiles.length === 0) {
        pushToast('warning', 'No supported files found', 'Select .html, .css, or .js files.');
        return;
      }

      if (imported.html !== undefined && (fileList.length > 1 || !activeProject)) {
        const now = Date.now();
        const project: Project = {
          id: makeId('proj'),
          name: imported.name || 'Imported Project',
          html: imported.html,
          css: imported.css ?? '',
          js: imported.js ?? '',
          createdAt: now,
          updatedAt: now,
        };
        await saveProject(project);
        await setActiveProjectId(project.id);
        setProjects((prev) => [project, ...prev]);
        setActiveProjectIdState(project.id);
        executeProject(project, { clearConsole: true });
        pushToast(
          'success',
          'Imported project',
          `${imported.importedFiles.length} file${imported.importedFiles.length > 1 ? 's' : ''} loaded`
        );
      } else if (activeProject) {
        const updated: Project = {
          ...activeProject,
          html: imported.html ?? activeProject.html,
          css: imported.css ?? activeProject.css,
          js: imported.js ?? activeProject.js,
          updatedAt: Date.now(),
        };
        await saveProject(updated);
        setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        if (imported.html !== undefined) setActiveTab('html');
        else if (imported.css !== undefined) setActiveTab('css');
        else if (imported.js !== undefined) setActiveTab('javascript');
        executeProject(updated, { clearConsole: true });
        pushToast('success', 'Imported file', imported.importedFiles.join(', '));
      }
    } catch {
      pushToast('error', 'Import failed', 'Could not read the selected file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (folderInputRef.current) folderInputRef.current.value = '';
    }
  };

  // Exports
  const reportSaveOutcome = (outcome: string, label: string) => {
    if (outcome === 'saved-fs') {
      pushToast('success', `${label} saved`, 'Saved directly to your chosen folder.');
    } else if (outcome === 'downloaded') {
      pushToast('success', `${label} ready`, 'Download triggered by your browser.');
    }
  };

  const handleExportZip = async () => {
    if (!activeProject) return;
    try {
      const outcome = await exportProjectZip(activeProject);
      reportSaveOutcome(outcome, 'ZIP archive');
    } catch {
      pushToast('error', 'ZIP export failed', 'Unable to package project files.');
    }
  };

  const handleExportSingleHtml = async () => {
    if (!activeProject) return;
    try {
      const outcome = await exportStandaloneHtml(activeProject);
      reportSaveOutcome(outcome, 'Standalone HTML');
    } catch {
      pushToast('error', 'Export failed', 'Unable to export HTML document.');
    }
  };

  const handleSaveIndividual = async (lang: EditorLanguage) => {
    if (!activeProject) return;
    const base = sanitizeFileName(activeProject.name);
    const map = {
      html: { content: activeProject.html, name: `${base}.html`, mime: 'text/html', ext: '.html', desc: 'HTML File' },
      css: { content: activeProject.css, name: 'styles.css', mime: 'text/css', ext: '.css', desc: 'CSS File' },
      javascript: { content: activeProject.js, name: 'script.js', mime: 'text/javascript', ext: '.js', desc: 'JavaScript File' },
    }[lang];
    const outcome = await saveTextFile(map.content, map.name, map.mime, map.ext, map.desc);
    reportSaveOutcome(outcome, map.name);
  };

  const handleOpenInTab = () => {
    if (!activeProject) return;
    const { standaloneHtml } = buildExecutionDocument(
      activeProject.html,
      activeProject.css,
      activeProject.js,
      activeProject.name,
      'tab'
    );
    const blob = new Blob([standaloneHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    pushToast('info', 'Opened in new tab', 'Preview opened in a separate browser tab.');
  };

  // Editor toolbar helpers
  const activeCode = activeProject
    ? activeTab === 'html'
      ? activeProject.html
      : activeTab === 'css'
      ? activeProject.css
      : activeProject.js
    : '';

  const handleFormatActive = useCallback(() => {
    if (!activeProject) return;
    const formatted = formatCode(activeCode, activeTab, settings.tabSize);
    updateActiveCode(activeTab, formatted);
    pushToast('info', 'Code formatted', activeTab.toUpperCase());
  }, [activeProject, activeCode, activeTab, settings.tabSize, updateActiveCode, pushToast]);

  const handleCopyActive = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      pushToast('success', 'Copied to clipboard', activeTab.toUpperCase());
    } catch {
      pushToast('warning', 'Copy unavailable', 'Use Ctrl+C inside the editor.');
    }
  };

  const handlePasteActive = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) editorRef.current?.insertText(text);
    } catch {
      pushToast('warning', 'Paste blocked', 'Use Ctrl+V inside the editor.');
    }
  };

  const handleClearActive = () => {
    if (!activeCode.trim()) return;
    setConfirmState({
      open: true,
      title: `Clear ${activeTab.toUpperCase()} editor?`,
      description: 'This will remove all code in the active tab. You can still use Undo (Ctrl+Z) to restore it.',
      confirmLabel: 'Clear',
      destructive: true,
      onConfirm: () => {
        setConfirmState((s) => ({ ...s, open: false }));
        updateActiveCode(activeTab, '');
      },
    });
  };

  const handleJumpToProblem = (language: EditorLanguage, line: number) => {
    setEditorCollapsed(false);
    setActiveTab(language);
    window.setTimeout(() => {
      editorRef.current?.goToLine(line);
    }, 60);
  };

  // Panel resize mouse handlers
  useEffect(() => {
    if (dragging === 'none') return;

    const handleMove = (e: MouseEvent) => {
      if (dragging === 'sidebar') {
        setSidebarWidth(Math.max(190, Math.min(380, e.clientX)));
      } else if (dragging === 'console') {
        const nextH = window.innerHeight - e.clientY;
        setConsoleHeight(Math.max(110, Math.min(window.innerHeight * 0.6, nextH)));
      } else if (dragging === 'split' && workspaceRef.current) {
        const rect = workspaceRef.current.getBoundingClientRect();
        if (layout === 'horizontal') {
          const ratio = (e.clientX - rect.left) / rect.width;
          setSplitRatio(Math.max(0.2, Math.min(0.8, ratio)));
        } else {
          const ratio = (e.clientY - rect.top) / rect.height;
          setSplitRatio(Math.max(0.2, Math.min(0.8, ratio)));
        }
      }
    };

    const handleUp = () => setDragging('none');
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    document.body.style.userSelect = 'none';

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      document.body.style.userSelect = '';
    };
  }, [dragging, layout]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;

      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
        return;
      }

      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleManualSave();
      } else if (mod && e.key === 'Enter') {
        e.preventDefault();
        handleRun();
      } else if (mod && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNewProject();
      } else if (mod && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        fileInputRef.current?.click();
      } else if (mod && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarOpen((v) => !v);
      } else if (mod && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        editorRef.current?.openSearch();
      } else if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        handleFormatActive();
      } else if (mod && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        handleSettingsChange({ ...settings, fontSize: Math.min(22, settings.fontSize + 1) });
      } else if (mod && e.key === '-') {
        e.preventDefault();
        handleSettingsChange({ ...settings, fontSize: Math.max(11, settings.fontSize - 1) });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isFullscreen,
    handleManualSave,
    handleRun,
    handleNewProject,
    handleFormatActive,
    handleSettingsChange,
    settings,
  ]);

  const problemCounts = useMemo<Record<EditorLanguage, number>>(
    () => ({
      html: problems.filter((p) => p.language === 'html').length,
      css: problems.filter((p) => p.language === 'css').length,
      javascript: problems.filter((p) => p.language === 'javascript').length,
    }),
    [problems]
  );

  const compact = settings.density === 'compact';

  if (!ready || !activeProject) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[var(--bg-primary)] text-[var(--text-muted)] text-sm">
        Loading HTML Studio…
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Hidden native inputs for file & folder imports */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".html,.htm,.css,.js,.mjs"
        className="hidden"
        onChange={(e) => handleFilesSelected(e.target.files)}
      />
      <input
        ref={folderInputRef}
        type="file"
        multiple
        webkitdirectory=""
        className="hidden"
        onChange={(e) => handleFilesSelected(e.target.files)}
      />

      <TopBar
        projectName={activeProject.name}
        onRenameProject={(name) => handleRenameProject(activeProject.id, name)}
        hasUnsavedChanges={hasUnsavedChanges}
        isSaving={isSaving}
        theme={settings.theme}
        onToggleTheme={() =>
          handleSettingsChange({
            ...settings,
            theme: settings.theme === 'dark' ? 'light' : 'dark',
          })
        }
        layout={layout}
        onToggleLayout={() =>
          setLayout((l) => (l === 'horizontal' ? 'vertical' : 'horizontal'))
        }
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        onNewProject={handleNewProject}
        onOpenTemplates={() => setTemplatesOpen(true)}
        onOpenFile={() => fileInputRef.current?.click()}
        onSaveProject={handleManualSave}
        onExportZip={handleExportZip}
        onExportSingleHtml={handleExportSingleHtml}
        onSaveHtmlFile={() => handleSaveIndividual('html')}
        onSaveCssFile={() => handleSaveIndividual('css')}
        onSaveJsFile={() => handleSaveIndividual('javascript')}
        onUndo={() => editorRef.current?.undo()}
        onRedo={() => editorRef.current?.redo()}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        compact={compact}
      />

      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        {/* Sidebar */}
        {sidebarOpen && (
          <>
            <div className="hidden lg:flex h-full shrink-0">
              <Sidebar
                projects={projects}
                activeProjectId={activeProject.id}
                activeTab={activeTab}
                width={sidebarWidth}
                onSelectProject={handleSelectProject}
                onSelectTab={setActiveTab}
                onNewProject={handleNewProject}
                onOpenTemplates={() => setTemplatesOpen(true)}
                onImportFiles={() => fileInputRef.current?.click()}
                onImportFolder={() => folderInputRef.current?.click()}
                onRenameProject={handleRenameProject}
                onDuplicateProject={handleDuplicateProject}
                onDeleteProject={handleDeleteProject}
              />
            </div>

            {/* Mobile drawer overlay */}
            <div
              className="lg:hidden fixed inset-0 z-40 bg-black/50 flex"
              onClick={() => setSidebarOpen(false)}
            >
              <div className="h-full" onClick={(e) => e.stopPropagation()}>
                <Sidebar
                  projects={projects}
                  activeProjectId={activeProject.id}
                  activeTab={activeTab}
                  width={260}
                  onSelectProject={handleSelectProject}
                  onSelectTab={setActiveTab}
                  onNewProject={handleNewProject}
                  onOpenTemplates={() => setTemplatesOpen(true)}
                  onImportFiles={() => fileInputRef.current?.click()}
                  onImportFolder={() => folderInputRef.current?.click()}
                  onRenameProject={handleRenameProject}
                  onDuplicateProject={handleDuplicateProject}
                  onDeleteProject={handleDeleteProject}
                  onCloseMobile={() => setSidebarOpen(false)}
                />
              </div>
            </div>

            {/* Sidebar resize handle */}
            <div
              onMouseDown={() => setDragging('sidebar')}
              className="hidden lg:block w-[4px] -ml-[2px] cursor-col-resize z-10 hover:bg-[var(--accent)]/60 transition-colors shrink-0"
              aria-hidden="true"
            />
          </>
        )}

        {/* Right side: Split workspace + bottom console */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          {/* Split editor/preview container */}
          <div
            ref={workspaceRef}
            className={`flex-1 flex min-w-0 min-h-0 overflow-hidden ${
              layout === 'horizontal' ? 'flex-row' : 'flex-col'
            }`}
          >
            {/* Restore buttons if one panel is collapsed */}
            {editorCollapsed && (
              <button
                type="button"
                onClick={() => setEditorCollapsed(false)}
                className="flex items-center gap-1.5 px-2 py-2 bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer shrink-0"
                title="Expand code editor"
              >
                <PanelLeftOpen className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Editor</span>
              </button>
            )}

            {/* Code Editor Panel */}
            {!editorCollapsed && (
              <div
                style={
                  previewCollapsed
                    ? { flex: '1 1 100%' }
                    : layout === 'horizontal'
                    ? { width: `${splitRatio * 100}%` }
                    : { height: `${splitRatio * 100}%` }
                }
                className="flex flex-col min-w-0 min-h-0 overflow-hidden shrink-0"
              >
                <EditorTabs
                  activeTab={activeTab}
                  onSelectTab={setActiveTab}
                  problemCounts={problemCounts}
                  wordWrap={settings.wordWrap}
                  onToggleWrap={() =>
                    handleSettingsChange({ ...settings, wordWrap: !settings.wordWrap })
                  }
                  minimap={settings.minimap}
                  onToggleMinimap={() =>
                    handleSettingsChange({ ...settings, minimap: !settings.minimap })
                  }
                  onFormat={handleFormatActive}
                  onSearch={() => editorRef.current?.openSearch()}
                  onCopy={handleCopyActive}
                  onPaste={handlePasteActive}
                  onSelectAll={() => editorRef.current?.selectAll()}
                  onClear={handleClearActive}
                  onCollapseEditor={() => {
                    setPreviewCollapsed(false);
                    setEditorCollapsed(true);
                  }}
                  cursor={cursor}
                  compact={compact}
                />
                <CodeEditor
                  ref={editorRef}
                  value={activeCode}
                  language={activeTab}
                  theme={settings.theme}
                  fontSize={settings.fontSize}
                  fontFamily={settings.fontFamily}
                  tabSize={settings.tabSize}
                  wordWrap={settings.wordWrap}
                  minimap={settings.minimap}
                  problems={problems}
                  onChange={(val) => updateActiveCode(activeTab, val)}
                  onCursorChange={(line, col) => setCursor({ line, col })}
                />
              </div>
            )}

            {/* Resizer */}
            {!editorCollapsed && !previewCollapsed && (
              <div
                onMouseDown={() => setDragging('split')}
                className={`shrink-0 z-10 transition-colors hover:bg-[var(--accent)]/60 bg-[var(--border-subtle)] ${
                  layout === 'horizontal'
                    ? 'w-[4px] cursor-col-resize'
                    : 'h-[4px] cursor-row-resize'
                }`}
                role="separator"
                aria-orientation={layout === 'horizontal' ? 'vertical' : 'horizontal'}
                aria-label="Resize editor and preview panels"
              />
            )}

            {/* Live Preview Panel */}
            {!previewCollapsed && (
              <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
                <PreviewPanel
                  srcDoc={srcDoc}
                  runKey={runKey}
                  device={previewDevice}
                  onSelectDevice={setPreviewDevice}
                  customSize={customViewport}
                  onCustomSizeChange={setCustomViewport}
                  zoom={zoom}
                  onZoomChange={setZoom}
                  autoPreview={settings.autoPreview}
                  onToggleAutoPreview={() =>
                    handleSettingsChange({ ...settings, autoPreview: !settings.autoPreview })
                  }
                  isFullscreen={isFullscreen}
                  onToggleFullscreen={() => setIsFullscreen((v) => !v)}
                  onRun={handleRun}
                  onReload={handleRun}
                  onOpenInTab={handleOpenInTab}
                  onCollapsePreview={() => {
                    setEditorCollapsed(false);
                    setPreviewCollapsed(true);
                  }}
                  compact={compact}
                  isResizing={dragging !== 'none'}
                />
              </div>
            )}

            {previewCollapsed && (
              <button
                type="button"
                onClick={() => setPreviewCollapsed(false)}
                className="flex items-center gap-1.5 px-2 py-2 bg-[var(--bg-secondary)] border-l border-[var(--border-subtle)] text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer shrink-0"
                title="Expand live preview"
              >
                <PanelRightOpen className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Preview</span>
              </button>
            )}
          </div>

          {/* Console panel resize handle */}
          {consoleExpanded && (
            <div
              onMouseDown={() => setDragging('console')}
              className="h-[4px] shrink-0 cursor-row-resize hover:bg-[var(--accent)]/60 transition-colors z-10"
              aria-hidden="true"
            />
          )}

          {/* Bottom Console / Problems / Output panel */}
          <ConsolePanel
            activeTab={consoleTab}
            onSelectTab={setConsoleTab}
            consoleEntries={consoleEntries}
            problems={problems}
            outputLogs={outputLogs}
            isExpanded={consoleExpanded}
            height={consoleHeight}
            onToggleExpand={() => setConsoleExpanded((v) => !v)}
            onClearConsole={() => setConsoleEntries([])}
            onJumpToProblem={handleJumpToProblem}
          />
        </div>
      </div>

      {/* Modals & Toasts */}
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onChange={handleSettingsChange}
        onClose={() => setSettingsOpen(false)}
      />

      <TemplateGallery
        open={templatesOpen}
        onSelectTemplate={handleSelectTemplate}
        onClose={() => setTemplatesOpen(false)}
      />

      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        destructive={confirmState.destructive}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />

      <ToastNotifications
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
