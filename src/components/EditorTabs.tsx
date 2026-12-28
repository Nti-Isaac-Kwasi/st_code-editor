import {
  Copy,
  Check,
  Search,
  AlignLeft,
  WrapText,
  Map as MapIcon,
  Trash2,
  ClipboardPaste,
  MousePointerClick,
  PanelLeftClose,
} from 'lucide-react';
import { useState } from 'react';
import { EditorLanguage } from '../types/studio';

interface EditorTabsProps {
  activeTab: EditorLanguage;
  onSelectTab: (tab: EditorLanguage) => void;
  problemCounts: Record<EditorLanguage, number>;
  wordWrap: boolean;
  onToggleWrap: () => void;
  minimap: boolean;
  onToggleMinimap: () => void;
  onFormat: () => void;
  onSearch: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onSelectAll: () => void;
  onClear: () => void;
  onCollapseEditor: () => void;
  cursor: { line: number; col: number };
  compact?: boolean;
}

const TABS: { id: EditorLanguage; label: string; ext: string; color: string }[] = [
  { id: 'html', label: 'HTML', ext: 'index.html', color: '#E34F26' },
  { id: 'css', label: 'CSS', ext: 'styles.css', color: '#4D8DFF' },
  { id: 'javascript', label: 'JavaScript', ext: 'script.js', color: '#F0C040' },
];

export function EditorTabs({
  activeTab,
  onSelectTab,
  problemCounts,
  wordWrap,
  onToggleWrap,
  minimap,
  onToggleMinimap,
  onFormat,
  onSearch,
  onCopy,
  onPaste,
  onSelectAll,
  onClear,
  onCollapseEditor,
  cursor,
  compact = false,
}: EditorTabsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const tabHeight = compact ? 'h-9' : 'h-10';

  return (
    <div
      className={`flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 ${tabHeight} shrink-0 select-none`}
    >
      {/* Left: Language tabs */}
      <div className="flex items-center h-full gap-0.5 overflow-x-auto" role="tablist" aria-label="Code editors">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const issues = problemCounts[tab.id] || 0;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex items-center gap-2 h-full px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'text-[var(--text-primary)] bg-[var(--bg-editor)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]/60'
              }`}
              title={`Edit ${tab.ext}`}
            >
              <span
                className="w-2 h-2 rounded-xs shrink-0"
                style={{ backgroundColor: tab.color }}
                aria-hidden="true"
              />
              <span>{tab.label}</span>
              {issues > 0 && (
                <span className="text-[11px] font-mono tabular-nums text-[var(--danger)]">
                  {issues}
                </span>
              )}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Right: Compact editor tools */}
      <div className="flex items-center gap-0.5 shrink-0">
        <span className="hidden xl:inline text-[11px] font-mono tabular-nums text-[var(--text-muted)] mr-2 whitespace-nowrap">
          Ln {cursor.line}, Col {cursor.col}
        </span>

        <ToolButton label="Format code (Alt+Shift+F)" onClick={onFormat}>
          <AlignLeft className="w-3.5 h-3.5" />
        </ToolButton>
        <ToolButton label="Find & replace (Ctrl+F)" onClick={onSearch}>
          <Search className="w-3.5 h-3.5" />
        </ToolButton>
        <ToolButton label={wordWrap ? 'Disable word wrap' : 'Enable word wrap'} onClick={onToggleWrap} active={wordWrap}>
          <WrapText className="w-3.5 h-3.5" />
        </ToolButton>
        <ToolButton label={minimap ? 'Hide minimap' : 'Show minimap'} onClick={onToggleMinimap} active={minimap}>
          <MapIcon className="w-3.5 h-3.5" />
        </ToolButton>
        <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" aria-hidden="true" />
        <ToolButton label="Select all" onClick={onSelectAll}>
          <MousePointerClick className="w-3.5 h-3.5" />
        </ToolButton>
        <ToolButton label="Copy active code" onClick={handleCopy}>
          {copied ? <Check className="w-3.5 h-3.5 text-[var(--success)]" /> : <Copy className="w-3.5 h-3.5" />}
        </ToolButton>
        <ToolButton label="Paste at cursor" onClick={onPaste}>
          <ClipboardPaste className="w-3.5 h-3.5" />
        </ToolButton>
        <ToolButton label="Clear active editor" onClick={onClear}>
          <Trash2 className="w-3.5 h-3.5" />
        </ToolButton>
        <ToolButton label="Collapse editor panel" onClick={onCollapseEditor}>
          <PanelLeftClose className="w-3.5 h-3.5" />
        </ToolButton>
      </div>
    </div>
  );
}

function ToolButton({
  label,
  onClick,
  active = false,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
        active
          ? 'text-[var(--accent)] bg-[var(--accent-soft)]'
          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
      }`}
    >
      {children}
    </button>
  );
}
