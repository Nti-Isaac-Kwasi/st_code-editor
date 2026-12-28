import { useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { PROJECT_TEMPLATES } from '../data/templates';
import { ProjectTemplate } from '../types/studio';

interface TemplateGalleryProps {
  open: boolean;
  onSelectTemplate: (template: ProjectTemplate, mode: 'new' | 'replace') => void;
  onClose: () => void;
}

const CATEGORIES = ['All', 'Starter', 'Marketing', 'Application', 'Creative'] as const;

export function TemplateGallery({ open, onSelectTemplate, onClose }: TemplateGalleryProps) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [mode, setMode] = useState<'new' | 'replace'>('new');

  if (!open) return null;

  const filtered =
    category === 'All'
      ? PROJECT_TEMPLATES
      : PROJECT_TEMPLATES.filter((t) => t.category === category);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="templates-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[88vh] flex flex-col rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[var(--border-subtle)] shrink-0">
          <div>
            <h2 id="templates-title" className="text-sm font-semibold text-[var(--text-primary)]">
              Project Templates
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              10 editable, responsive HTML, CSS, and JavaScript starting points.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            aria-label="Close templates"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/40 shrink-0">
          <div className="flex items-center gap-1 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
            <button
              type="button"
              onClick={() => setMode('new')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                mode === 'new'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Create new project
            </button>
            <button
              type="button"
              onClick={() => setMode('replace')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                mode === 'replace'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Replace current
            </button>
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => onSelectTemplate(template, mode)}
                className="group flex flex-col text-left rounded-lg border border-[var(--border-subtle)] hover:border-[var(--accent)] bg-[var(--bg-editor)] overflow-hidden transition-colors cursor-pointer"
              >
                <TemplateThumbnail id={template.id} accent={template.accentColor} />
                <div className="flex flex-col flex-1 p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {template.name}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                  <p className="text-[11.5px] leading-relaxed text-[var(--text-muted)] flex-1">
                    {template.description}
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)]/70 flex items-center gap-2 text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                    <span>{template.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {(template.html.split('\n').length + template.css.split('\n').length + template.js.split('\n').length)} lines
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TemplateThumbnail({ id, accent }: { id: string; accent: string }) {
  return (
    <div className="relative h-28 w-full bg-[var(--bg-primary)] border-b border-[var(--border-subtle)] p-3 flex flex-col gap-1.5 overflow-hidden">
      {/* Miniature window chrome */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--border-strong)]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--border-strong)]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--border-strong)]" />
        </div>
        <span className="h-1.5 w-10 rounded-full bg-[var(--border-subtle)]" />
      </div>

      {/* Structural schematic tailored per template */}
      {id === 'dashboard' ? (
        <div className="flex-1 grid grid-cols-4 gap-1.5">
          <div className="rounded-sm bg-[var(--bg-elevated)] border border-[var(--border-subtle)]" />
          <div className="col-span-3 flex flex-col gap-1.5">
            <div className="grid grid-cols-3 gap-1 h-4">
              <div className="rounded-sm bg-[var(--bg-elevated)]" />
              <div className="rounded-sm bg-[var(--bg-elevated)]" />
              <div className="rounded-sm" style={{ backgroundColor: accent, opacity: 0.4 }} />
            </div>
            <div className="flex-1 rounded-sm bg-[var(--bg-elevated)] flex items-end gap-1 p-1.5">
              <span className="flex-1 h-3 rounded-xs" style={{ backgroundColor: accent, opacity: 0.6 }} />
              <span className="flex-1 h-6 rounded-xs" style={{ backgroundColor: accent, opacity: 0.8 }} />
              <span className="flex-1 h-4 rounded-xs" style={{ backgroundColor: accent, opacity: 0.6 }} />
              <span className="flex-1 h-8 rounded-xs" style={{ backgroundColor: accent }} />
              <span className="flex-1 h-5 rounded-xs" style={{ backgroundColor: accent, opacity: 0.7 }} />
            </div>
          </div>
        </div>
      ) : id === 'auth-page' ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-2 flex flex-col gap-1.5">
            <div className="h-1.5 w-10 mx-auto rounded-full bg-[var(--border-strong)]" />
            <div className="h-2.5 rounded-xs bg-[var(--bg-elevated)]" />
            <div className="h-2.5 rounded-xs bg-[var(--bg-elevated)]" />
            <div className="h-3 rounded-xs mt-0.5" style={{ backgroundColor: accent }} />
          </div>
        </div>
      ) : id === 'css-animation' ? (
        <div className="flex-1 grid grid-cols-4 gap-1.5 items-center">
          <div className="aspect-square rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex items-center justify-center">
            <span className="w-4 h-4 rounded-full" style={{ backgroundColor: accent }} />
          </div>
          <div className="aspect-square rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex items-center justify-center">
            <span className="w-4 h-4 rounded-full border-2 border-[var(--border-strong)] border-t-[#34D399]" />
          </div>
          <div className="aspect-square rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex items-end justify-center gap-0.5 p-2">
            <span className="w-1 h-2 bg-[#FBBF24] rounded-xs" />
            <span className="w-1 h-4 bg-[#FBBF24] rounded-xs" />
            <span className="w-1 h-3 bg-[#FBBF24] rounded-xs" />
          </div>
          <div className="aspect-square rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex items-center justify-center">
            <span className="w-4 h-4 rounded-sm rotate-45 bg-[#4D8DFF]" />
          </div>
        </div>
      ) : id === 'blog-layout' ? (
        <div className="flex-1 grid grid-cols-3 gap-2 pt-1">
          <div className="col-span-2 flex flex-col gap-1.5">
            <div className="h-2 w-12 rounded-full" style={{ backgroundColor: accent, opacity: 0.8 }} />
            <div className="h-2.5 w-full rounded-full bg-[var(--border-strong)]" />
            <div className="h-1.5 w-5/6 rounded-full bg-[var(--border-subtle)]" />
            <div className="h-6 w-full rounded-sm bg-[var(--bg-elevated)] mt-0.5" />
          </div>
          <div className="border-l border-[var(--border-subtle)] pl-2 flex flex-col gap-1.5">
            <div className="h-1.5 w-full rounded-full bg-[var(--border-subtle)]" />
            <div className="h-1.5 w-4/5 rounded-full bg-[var(--border-subtle)]" />
            <div className="h-1.5 w-3/4 rounded-full bg-[var(--border-subtle)]" />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-2 pt-0.5">
          <div className="grid grid-cols-2 gap-2 flex-1">
            <div className="flex flex-col justify-center gap-1.5">
              <div className="h-2.5 w-4/5 rounded-full bg-[var(--text-muted)]/60" />
              <div className="h-1.5 w-full rounded-full bg-[var(--border-subtle)]" />
              <div className="h-3 w-12 rounded-xs mt-1" style={{ backgroundColor: accent }} />
            </div>
            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)]" />
          </div>
          <div className="grid grid-cols-3 gap-1.5 h-4">
            <div className="rounded-xs bg-[var(--bg-elevated)]" />
            <div className="rounded-xs bg-[var(--bg-elevated)]" />
            <div className="rounded-xs bg-[var(--bg-elevated)]" />
          </div>
        </div>
      )}
    </div>
  );
}
