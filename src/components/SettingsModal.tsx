import { X, RotateCcw } from 'lucide-react';
import {
  DEFAULT_SETTINGS,
  EditorSettings,
  FONT_FAMILY_OPTIONS,
  PreviewDevice,
  ThemeMode,
  WorkspaceLayout,
} from '../types/studio';

interface SettingsModalProps {
  open: boolean;
  settings: EditorSettings;
  onChange: (next: EditorSettings) => void;
  onClose: () => void;
}

export function SettingsModal({ open, settings, onChange, onClose }: SettingsModalProps) {
  if (!open) return null;

  const update = <K extends keyof EditorSettings>(key: K, value: EditorSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)] shrink-0">
          <div>
            <h2 id="settings-title" className="text-sm font-semibold text-[var(--text-primary)]">
              Settings
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Preferences are saved automatically in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-7">
          {/* Appearance */}
          <Section title="Appearance">
            <Row label="Theme" description="Choose dark or light interface palette.">
              <Segmented<ThemeMode>
                value={settings.theme}
                onChange={(v) => update('theme', v)}
                options={[
                  { value: 'dark', label: 'Dark' },
                  { value: 'light', label: 'Light' },
                ]}
              />
            </Row>

            <Row label="Editor font size" description="Adjust code text size (11px – 22px).">
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={11}
                  max={22}
                  step={1}
                  value={settings.fontSize}
                  onChange={(e) => update('fontSize', Number(e.target.value))}
                  className="w-28 accent-[var(--accent)]"
                />
                <span className="text-xs font-mono tabular-nums w-10 text-right text-[var(--text-primary)]">
                  {settings.fontSize}px
                </span>
              </div>
            </Row>

            <Row label="Interface density" description="Controls toolbar and panel spacing.">
              <Segmented
                value={settings.density}
                onChange={(v) => update('density', v)}
                options={[
                  { value: 'comfortable', label: 'Comfortable' },
                  { value: 'compact', label: 'Compact' },
                ]}
              />
            </Row>
          </Section>

          {/* Editor */}
          <Section title="Editor">
            <Row label="Font family" description="Monospace typeface used in code editors.">
              <select
                value={settings.fontFamily}
                onChange={(e) => update('fontFamily', e.target.value)}
                className="px-2.5 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-editor)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              >
                {FONT_FAMILY_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </Row>

            <Row label="Tab size" description="Spaces inserted per indentation level.">
              <Segmented
                value={String(settings.tabSize)}
                onChange={(v) => update('tabSize', Number(v))}
                options={[
                  { value: '2', label: '2 spaces' },
                  { value: '4', label: '4 spaces' },
                ]}
              />
            </Row>

            <Row label="Word wrap" description="Wrap long lines within the editor viewport.">
              <Toggle checked={settings.wordWrap} onChange={(v) => update('wordWrap', v)} />
            </Row>

            <Row label="Code minimap" description="Show compact overview strip beside the editor.">
              <Toggle checked={settings.minimap} onChange={(v) => update('minimap', v)} />
            </Row>

            <Row label="Format on save" description="Automatically format HTML, CSS, and JS when saving.">
              <Toggle
                checked={settings.autoFormatOnSave}
                onChange={(v) => update('autoFormatOnSave', v)}
              />
            </Row>

            <Row label="Automatic preview" description="Refresh live preview shortly after you stop typing.">
              <Toggle checked={settings.autoPreview} onChange={(v) => update('autoPreview', v)} />
            </Row>
          </Section>

          {/* Workspace */}
          <Section title="Workspace">
            <Row label="Default panel layout" description="Arrange editor and preview side by side or stacked.">
              <Segmented<WorkspaceLayout>
                value={settings.defaultLayout}
                onChange={(v) => update('defaultLayout', v)}
                options={[
                  { value: 'horizontal', label: 'Horizontal' },
                  { value: 'vertical', label: 'Vertical' },
                ]}
              />
            </Row>

            <Row label="Default preview device" description="Initial viewport mode when launching HTML Studio.">
              <select
                value={settings.defaultPreviewDevice}
                onChange={(e) => update('defaultPreviewDevice', e.target.value as PreviewDevice)}
                className="px-2.5 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-editor)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="desktop">Desktop (1440px)</option>
                <option value="laptop">Laptop (1280px)</option>
                <option value="tablet">Tablet (768px)</option>
                <option value="mobile">Mobile (390px)</option>
              </select>
            </Row>

            <Row label="Show console panel on startup" description="Keep the Console / Problems drawer expanded.">
              <Toggle
                checked={settings.consoleVisibleByDefault}
                onChange={(v) => update('consoleVisibleByDefault', v)}
              />
            </Row>
          </Section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]/40 shrink-0">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_SETTINGS)}
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset defaults</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3 pb-1.5 border-b border-[var(--border-subtle)]">
        {title}
      </h3>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Row({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <div className="text-xs font-medium text-[var(--text-primary)]">{label}</div>
        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{description}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (val: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
        checked ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
          checked ? 'translate-x-4.5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-0.5">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
            value === opt.value
              ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)] shadow-xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
