export interface ShortcutItem {
  keys: string[];
  description: string;
  category: 'Workspace' | 'Editor' | 'View';
}

export const SHORTCUTS: ShortcutItem[] = [
  { keys: ['Ctrl', 'S'], description: 'Save current project', category: 'Workspace' },
  { keys: ['Ctrl', 'Enter'], description: 'Run code and refresh preview', category: 'Workspace' },
  { keys: ['Ctrl', 'N'], description: 'Create a new project', category: 'Workspace' },
  { keys: ['Ctrl', 'O'], description: 'Import HTML, CSS, or JS file', category: 'Workspace' },
  { keys: ['Ctrl', 'F'], description: 'Find in active editor', category: 'Editor' },
  { keys: ['Ctrl', 'Shift', 'F'], description: 'Open find & replace panel', category: 'Editor' },
  { keys: ['Ctrl', '/'], description: 'Toggle line comment', category: 'Editor' },
  { keys: ['Alt', 'Shift', 'F'], description: 'Format active code', category: 'Editor' },
  { keys: ['Ctrl', '+'], description: 'Increase editor font size', category: 'View' },
  { keys: ['Ctrl', '-'], description: 'Decrease editor font size', category: 'View' },
  { keys: ['Ctrl', 'B'], description: 'Toggle project sidebar', category: 'View' },
];
