import { useEffect, useRef, useState } from 'react';
import {
  FilePlus2,
  FolderOpen,
  Save,
  Download,
  Undo2,
  Redo2,
  Sun,
  Moon,
  Settings,
  Keyboard,
  LayoutGrid,
  Columns2,
  Rows2,
  PanelLeft,
  ChevronDown,
  FileArchive,
  FileCode2,
  Check,
} from 'lucide-react';
import { ThemeMode, WorkspaceLayout } from '../types/studio';

interface TopBarProps {
  projectName: string;
  onRenameProject: (name: string) => void;
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  layout: WorkspaceLayout;
  onToggleLayout: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onNewProject: () => void;
  onOpenTemplates: () => void;
  onOpenFile: () => void;
  onSaveProject: () => void;
  onExportZip: () => void;
  onExportSingleHtml: () => void;
  onSaveHtmlFile: () => void;
  onSaveCssFile: () => void;
  onSaveJsFile: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onOpenSettings: () => void;
  onOpenShortcuts: () => void;
  compact?: boolean;
}

export function TopBar({
  projectName,
  onRenameProject,
  hasUnsavedChanges,
  isSaving,
  theme,
  onToggleTheme,
  layout,
  onToggleLayout,
  sidebarOpen,
  onToggleSidebar,
  onNewProject,
  onOpenTemplates,
  onOpenFile,
  onSaveProject,
  onExportZip,
  onExportSingleHtml,
  onSaveHtmlFile,
  onSaveCssFile,
  onSaveJsFile,
  onUndo,
  onRedo,
  onOpenSettings,
  onOpenShortcuts,
  compact = false,
}: TopBarProps) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(projectName);
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftName(projectName);
  }, [projectName]);

  useEffect(() => {
    if (!exportOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, [exportOpen]);

  const commitName = () => {
    setEditingName(false);
    const cleaned = draftName.trim();
    if (cleaned && cleaned !== projectName) {
      onRenameProject(cleaned);
    } else {
      setDraftName(projectName);
    }
  };

  const heightClass = compact ? 'h-11' : 'h-12';

  return (
    <header
      className={`flex items-center justify-between gap-3 px-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] ${heightClass} shrink-0 select-none z-30`}
    >
      {/* Left: Brand + sidebar toggle + project name */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
            sidebarOpen
              ? 'text-[var(--accent)] bg-[var(--accent-soft)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
          }`}
          title="Toggle sidebar (Ctrl+B)"
          aria-label="Toggle sidebar"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
          <img
            src="/st-code-lime.svg"
            alt="HTML Studio"
            width={22}
            height={22}
            className="w-[22px] h-[22px] rounded-[5px] shrink-0 ring-1 ring-[var(--border-strong)]"
          />
          <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            HTML Studio
          </span>
        </div>

        <span className="w-px h-4 bg-[var(--border-subtle)] shrink-0 hidden sm:block" aria-hidden="true" />

        <div className="hidden sm:flex items-center gap-2 min-w-0">
          {editingName ? (
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitName();
                if (e.key === 'Escape') {
                  setDraftName(projectName);
                  setEditingName(false);
                }
              }}
              autoFocus
              className="px-2 py-0.5 text-xs font-medium rounded border border-[var(--accent)] bg-[var(--bg-editor)] text-[var(--text-primary)] outline-none w-44"
              aria-label="Project name"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditingName(true)}
              className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-1.5 py-1 rounded hover:bg-[var(--bg-hover)] truncate max-w-[180px] lg:max-w-[240px] cursor-pointer"
              title="Click to rename project"
            >
              {projectName}
            </button>
          )}
          <span
            className="text-[11px] text-[var(--text-muted)] whitespace-nowrap hidden md:inline"
            title={hasUnsavedChanges ? 'Unsaved edits pending save' : 'Saved locally in browser'}
          >
            {isSaving ? 'Saving…' : hasUnsavedChanges ? 'Unsaved' : (
              <span className="inline-flex items-center gap-1">
                <Check className="w-3 h-3 text-[var(--success)]" />
                Saved
              </span>
            )}
          </span>
        </div>
      </div>

      {/* Center: Primary file actions */}
      <div className="flex items-center gap-1 shrink-0">
        <ActionBtn icon={<FilePlus2 className="w-3.5 h-3.5" />} label="New" title="New project (Ctrl+N)" onClick={onNewProject} />
        <ActionBtn icon={<LayoutGrid className="w-3.5 h-3.5" />} label="Templates" title="Open template gallery" onClick={onOpenTemplates} hideLabelOnMd />
        <ActionBtn icon={<FolderOpen className="w-3.5 h-3.5" />} label="Open" title="Open HTML, CSS, or JS file (Ctrl+O)" onClick={onOpenFile} hideLabelOnMd />
        <ActionBtn icon={<Save className="w-3.5 h-3.5" />} label="Save" title="Save project locally (Ctrl+S)" onClick={onSaveProject} />

        {/* Export dropdown */}
        <div className="relative" ref={exportRef}>
          <button
            type="button"
            onClick={() => setExportOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            title="Export project or individual files"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Export</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          {exportOpen && (
            <div className="absolute right-0 mt-1.5 w-60 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-secondary)] shadow-lg py-1.5 z-50">
              <MenuOption
                icon={<FileArchive className="w-3.5 h-3.5 text-[var(--accent)]" />}
                label="Export project as ZIP"
                sublabel="index.html, styles.css, script.js"
                onClick={() => {
                  setExportOpen(false);
                  onExportZip();
                }}
              />
              <MenuOption
                icon={<FileCode2 className="w-3.5 h-3.5 text-[var(--success)]" />}
                label="Download standalone HTML"
                sublabel="Single file with embedded CSS & JS"
                onClick={() => {
                  setExportOpen(false);
                  onExportSingleHtml();
                }}
              />
              <div className="my-1.5 border-t border-[var(--border-subtle)]" />
              <div className="px-3 py-1 text-[11px] font-medium text-[var(--text-muted)]">
                Save individual file
              </div>
              <button
                type="button"
                onClick={() => { setExportOpen(false); onSaveHtmlFile(); }}
                className="w-full text-left px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Save index.html
              </button>
              <button
                type="button"
                onClick={() => { setExportOpen(false); onSaveCssFile(); }}
                className="w-full text-left px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Save styles.css
              </button>
              <button
                type="button"
                onClick={() => { setExportOpen(false); onSaveJsFile(); }}
                className="w-full text-left px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Save script.js
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right: Undo/Redo, Layout, Theme, Shortcuts, Settings */}
      <div className="flex items-center gap-0.5 shrink-0">
        <div className="hidden lg:flex items-center gap-0.5 mr-1">
          <IconBtn title="Undo (Ctrl+Z)" onClick={onUndo}>
            <Undo2 className="w-3.5 h-3.5" />
          </IconBtn>
          <IconBtn title="Redo (Ctrl+Y)" onClick={onRedo}>
            <Redo2 className="w-3.5 h-3.5" />
          </IconBtn>
        </div>

        <IconBtn
          title={layout === 'horizontal' ? 'Switch to vertical split layout' : 'Switch to horizontal split layout'}
          onClick={onToggleLayout}
        >
          {layout === 'horizontal' ? <Rows2 className="w-3.5 h-3.5" /> : <Columns2 className="w-3.5 h-3.5" />}
        </IconBtn>

        <IconBtn
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={onToggleTheme}
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </IconBtn>

        <IconBtn title="Keyboard shortcuts" onClick={onOpenShortcuts}>
          <Keyboard className="w-3.5 h-3.5" />
        </IconBtn>

        <IconBtn title="Settings" onClick={onOpenSettings}>
          <Settings className="w-3.5 h-3.5" />
        </IconBtn>
      </div>
    </header>
  );
}

function ActionBtn({
  icon,
  label,
  title,
  onClick,
  hideLabelOnMd = false,
}: {
  icon: React.ReactNode;
  label: string;
  title: string;
  onClick: () => void;
  hideLabelOnMd?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
    >
      {icon}
      <span className={hideLabelOnMd ? 'hidden lg:inline' : 'hidden md:inline'}>{label}</span>
    </button>
  );
}

function IconBtn({
  title,
  onClick,
  children,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
    >
      {children}
    </button>
  );
}

function MenuOption({
  icon,
  label,
  sublabel,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-start gap-2.5 px-3 py-2 text-left hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
    >
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span className="min-w-0">
        <span className="block text-xs font-medium text-[var(--text-primary)]">{label}</span>
        <span className="block text-[11px] text-[var(--text-muted)]">{sublabel}</span>
      </span>
    </button>
  );
}
