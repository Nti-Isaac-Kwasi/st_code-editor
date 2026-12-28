import { useState } from 'react';
import {
  FileCode2,
  FolderOpen,
  FolderInput,
  Plus,
  Copy,
  Trash2,
  Pencil,
  Search,
  LayoutGrid,
  X,
} from 'lucide-react';
import { EditorLanguage, Project } from '../types/studio';

interface SidebarProps {
  projects: Project[];
  activeProjectId: string;
  activeTab: EditorLanguage;
  width: number;
  onSelectProject: (id: string) => void;
  onSelectTab: (tab: EditorLanguage) => void;
  onNewProject: () => void;
  onOpenTemplates: () => void;
  onImportFiles: () => void;
  onImportFolder: () => void;
  onRenameProject: (id: string, name: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onCloseMobile?: () => void;
}

function formatRelative(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

export function Sidebar({
  projects,
  activeProjectId,
  activeTab,
  width,
  onSelectProject,
  onSelectTab,
  onNewProject,
  onOpenTemplates,
  onImportFiles,
  onImportFolder,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  onCloseMobile,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const startRename = (project: Project) => {
    setEditingId(project.id);
    setDraftName(project.name);
  };

  const commitRename = (id: string) => {
    const cleaned = draftName.trim();
    if (cleaned) onRenameProject(id, cleaned);
    setEditingId(null);
  };

  return (
    <aside
      style={{ width }}
      className="flex flex-col h-full shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] select-none overflow-hidden"
    >
      {/* Active Project Files */}
      <div className="px-3 pt-3 pb-2 border-b border-[var(--border-subtle)]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold text-[var(--text-muted)] tracking-wide">
            Workspace Files
          </span>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Close sidebar"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid gap-0.5">
          {[
            { id: 'html' as EditorLanguage, name: 'index.html', color: '#E34F26' },
            { id: 'css' as EditorLanguage, name: 'styles.css', color: '#4D8DFF' },
            { id: 'javascript' as EditorLanguage, name: 'script.js', color: '#F0C040' },
          ].map((file) => {
            const active = activeTab === file.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => onSelectTab(file.id)}
                className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] font-medium'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5 shrink-0" style={{ color: file.color }} />
                <span className="font-mono text-[11.5px]">{file.name}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-1.5 mt-2.5">
          <button
            type="button"
            onClick={onImportFiles}
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title="Import HTML, CSS, or JS files"
          >
            <FolderOpen className="w-3 h-3" />
            <span>Import File</span>
          </button>
          <button
            type="button"
            onClick={onImportFolder}
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title="Import a project folder"
          >
            <FolderInput className="w-3 h-3" />
            <span>Folder</span>
          </button>
        </div>
      </div>

      {/* Saved Projects */}
      <div className="flex-1 flex flex-col min-h-0 px-3 pt-3 pb-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold text-[var(--text-muted)] tracking-wide">
            Projects ({projects.length})
          </span>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onOpenTemplates}
              className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              title="Browse templates"
              aria-label="Browse templates"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onNewProject}
              className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              title="New project"
              aria-label="New project"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="relative mb-2">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter projects…"
            className="w-full pl-8 pr-2.5 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-editor)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-0.5 pr-0.5">
          {filtered.length === 0 ? (
            <div className="px-2 py-6 text-center text-xs text-[var(--text-muted)]">
              No projects match "{query}".
            </div>
          ) : (
            filtered.map((project) => {
              const isActive = project.id === activeProjectId;
              const isEditing = editingId === project.id;

              return (
                <div
                  key={project.id}
                  className={`group rounded-md px-2 py-2 transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  {isEditing ? (
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      onBlur={() => commitRename(project.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename(project.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      autoFocus
                      className="w-full px-1.5 py-0.5 text-xs rounded border border-[var(--accent)] bg-[var(--bg-editor)] text-[var(--text-primary)] outline-none"
                    />
                  ) : (
                    <div className="flex items-start justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project.id)}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="text-xs font-medium truncate text-[var(--text-primary)]">
                          {project.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                          {formatRelative(project.updatedAt)}
                        </div>
                      </button>

                      <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            startRename(project);
                          }}
                          className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                          title="Rename project"
                          aria-label="Rename project"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDuplicateProject(project.id);
                          }}
                          className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                          title="Duplicate project"
                          aria-label="Duplicate project"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteProject(project.id);
                          }}
                          className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                          title="Delete project"
                          aria-label="Delete project"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Subtle footer hint */}
      <div className="px-3 py-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
        Stored locally in IndexedDB
      </div>
    </aside>
  );
}
