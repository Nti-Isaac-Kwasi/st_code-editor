export type EditorLanguage = 'html' | 'css' | 'javascript';

export type ThemeMode = 'dark' | 'light';

export type WorkspaceLayout = 'horizontal' | 'vertical';

export type InterfaceDensity = 'comfortable' | 'compact';

export type PreviewDevice = 'desktop' | 'laptop' | 'tablet' | 'mobile' | 'custom';

export type ConsoleTab = 'console' | 'problems' | 'output';

export type ConsoleLevel = 'log' | 'info' | 'warn' | 'error' | 'runtime';

export interface Project {
  id: string;
  name: string;
  description?: string;
  templateId?: string;
  html: string;
  css: string;
  js: string;
  createdAt: number;
  updatedAt: number;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  category: 'Starter' | 'Marketing' | 'Application' | 'Creative';
  description: string;
  html: string;
  css: string;
  js: string;
  accentColor: string;
}

export interface ConsoleEntry {
  id: string;
  level: ConsoleLevel;
  messages: string[];
  timestamp: number;
  line?: number;
  column?: number;
  source?: string;
}

export interface ProblemEntry {
  id: string;
  severity: 'error' | 'warning';
  language: EditorLanguage;
  message: string;
  line: number;
  column?: number;
}

export interface OutputLog {
  id: string;
  timestamp: number;
  status: 'success' | 'warning' | 'error' | 'info';
  message: string;
  detail?: string;
}

export interface EditorSettings {
  theme: ThemeMode;
  fontSize: number;
  fontFamily: string;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
  autoFormatOnSave: boolean;
  autoPreview: boolean;
  density: InterfaceDensity;
  defaultLayout: WorkspaceLayout;
  defaultPreviewDevice: PreviewDevice;
  consoleVisibleByDefault: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export const DEVICE_PRESETS: Record<Exclude<PreviewDevice, 'custom'>, { label: string; width: number; height: number }> = {
  desktop: { label: 'Desktop', width: 1440, height: 900 },
  laptop: { label: 'Laptop', width: 1280, height: 800 },
  tablet: { label: 'Tablet', width: 768, height: 1024 },
  mobile: { label: 'Mobile', width: 390, height: 844 },
};

export const FONT_FAMILY_OPTIONS = [
  { label: 'JetBrains Mono', value: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace' },
  { label: 'Cascadia / Consolas', value: '"Cascadia Code", "Consolas", ui-monospace, monospace' },
  { label: 'Fira / Menlo', value: '"Fira Code", Menlo, Monaco, ui-monospace, monospace' },
  { label: 'System Monospace', value: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace' },
];

export const DEFAULT_SETTINGS: EditorSettings = {
  theme: 'dark',
  fontSize: 13,
  fontFamily: FONT_FAMILY_OPTIONS[0].value,
  tabSize: 2,
  wordWrap: true,
  minimap: true,
  autoFormatOnSave: false,
  autoPreview: true,
  density: 'comfortable',
  defaultLayout: 'horizontal',
  defaultPreviewDevice: 'desktop',
  consoleVisibleByDefault: true,
};
