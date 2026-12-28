import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor,
} from '@codemirror/view';
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  undo as cmUndo,
  redo as cmRedo,
  selectAll as cmSelectAll,
  toggleComment,
} from '@codemirror/commands';
import {
  indentOnInput,
  syntaxHighlighting,
  HighlightStyle,
  foldGutter,
  foldKeymap,
  bracketMatching,
  indentUnit,
} from '@codemirror/language';
import { searchKeymap, openSearchPanel, highlightSelectionMatches } from '@codemirror/search';
import {
  autocompletion,
  completionKeymap,
  closeBrackets,
  closeBracketsKeymap,
} from '@codemirror/autocomplete';
import { setDiagnostics, Diagnostic } from '@codemirror/lint';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { tags as t } from '@lezer/highlight';
import { EditorLanguage, ProblemEntry, ThemeMode } from '../types/studio';

export interface CodeEditorHandle {
  undo: () => void;
  redo: () => void;
  selectAll: () => void;
  openSearch: () => void;
  focus: () => void;
  goToLine: (line: number) => void;
  toggleComment: () => void;
  insertText: (text: string) => void;
  getSelection: () => string;
}

interface CodeEditorProps {
  value: string;
  language: EditorLanguage;
  theme: ThemeMode;
  fontSize: number;
  fontFamily: string;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
  problems: ProblemEntry[];
  onChange: (value: string) => void;
  onCursorChange?: (line: number, column: number) => void;
}

const darkHighlightStyle = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.operatorKeyword], color: '#C084FC' },
  { tag: [t.controlKeyword], color: '#C084FC' },
  { tag: [t.tagName], color: '#F472B6' },
  { tag: [t.attributeName, t.propertyName], color: '#7DD3FC' },
  { tag: [t.attributeValue, t.string, t.inserted], color: '#86EFAC' },
  { tag: [t.number, t.bool, t.null, t.atom], color: '#FBBF24' },
  { tag: [t.variableName], color: '#E2E8F0' },
  { tag: [t.definition(t.variableName), t.function(t.variableName)], color: '#60A5FA' },
  { tag: [t.className, t.typeName, t.namespace], color: '#FCD34D' },
  { tag: [t.comment, t.meta], color: '#64748B', fontStyle: 'italic' },
  { tag: [t.punctuation, t.bracket, t.angleBracket], color: '#94A3B8' },
  { tag: [t.operator], color: '#38BDF8' },
  { tag: [t.invalid], color: '#F87171', textDecoration: 'underline' },
]);

const lightHighlightStyle = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.operatorKeyword, t.controlKeyword], color: '#7C3AED' },
  { tag: [t.tagName], color: '#BE123C' },
  { tag: [t.attributeName, t.propertyName], color: '#0369A1' },
  { tag: [t.attributeValue, t.string, t.inserted], color: '#15803D' },
  { tag: [t.number, t.bool, t.null, t.atom], color: '#B45309' },
  { tag: [t.variableName], color: '#1E293B' },
  { tag: [t.definition(t.variableName), t.function(t.variableName)], color: '#2563EB' },
  { tag: [t.className, t.typeName, t.namespace], color: '#9333EA' },
  { tag: [t.comment, t.meta], color: '#64748B', fontStyle: 'italic' },
  { tag: [t.punctuation, t.bracket, t.angleBracket], color: '#64748B' },
  { tag: [t.operator], color: '#0284C7' },
  { tag: [t.invalid], color: '#DC2626', textDecoration: 'underline' },
]);

function getLanguageExtension(language: EditorLanguage) {
  switch (language) {
    case 'html':
      return html({ autoCloseTags: true, matchClosingTags: true });
    case 'css':
      return css();
    case 'javascript':
      return javascript({ jsx: false });
  }
}

function Minimap({
  code,
  theme,
  onJumpRatio,
}: {
  code: string;
  theme: ThemeMode;
  onJumpRatio: (ratio: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 68;
    const lines = code.split('\n');
    const lineHeight = 3;
    const maxLines = Math.min(lines.length, 320);
    const height = Math.max(120, maxLines * lineHeight + 12);

    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);

    const baseColor = theme === 'dark' ? '#475569' : '#94A3B8';
    const accentColor = theme === 'dark' ? '#60A5FA' : '#2563EB';
    const keywordColor = theme === 'dark' ? '#A78BFA' : '#7C3AED';

    for (let i = 0; i < maxLines; i++) {
      const line = lines[i];
      if (!line.trim()) continue;
      const indent = Math.min(line.search(/\S/), 16) * 1.4;
      const len = Math.min(line.trim().length, 46);
      const y = 6 + i * lineHeight;

      if (/^\s*(function|const|let|var|class|return|import|export|@media|@keyframes)/.test(line)) {
        ctx.fillStyle = keywordColor;
      } else if (/^\s*<\/?[a-zA-Z]/.test(line)) {
        ctx.fillStyle = accentColor;
      } else {
        ctx.fillStyle = baseColor;
      }
      ctx.globalAlpha = 0.65;
      ctx.fillRect(6 + indent, y, Math.max(4, len * 1.1), 1.8);
    }
    ctx.globalAlpha = 1;
  }, [code, theme]);

  return (
    <div
      className="hidden md:block w-[72px] shrink-0 overflow-hidden border-l border-[var(--border-subtle)] bg-[var(--bg-editor)] cursor-pointer select-none"
      title="Code minimap (click to jump)"
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        onJumpRatio(ratio);
      }}
    >
      <canvas ref={canvasRef} className="w-full h-auto block opacity-85" />
    </div>
  );
}

export const CodeEditor = forwardRef<CodeEditorHandle, CodeEditorProps>(function CodeEditor(
  {
    value,
    language,
    theme,
    fontSize,
    fontFamily,
    tabSize,
    wordWrap,
    minimap,
    problems,
    onChange,
    onCursorChange,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onCursorRef = useRef(onCursorChange);
  const isInternalChangeRef = useRef(false);

  onChangeRef.current = onChange;
  onCursorRef.current = onCursorChange;

  const compartments = useMemo(
    () => ({
      language: new Compartment(),
      highlight: new Compartment(),
      wrap: new Compartment(),
      typography: new Compartment(),
      tabs: new Compartment(),
    }),
    []
  );

  useEffect(() => {
    if (!containerRef.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        foldGutter(),
        history(),
        drawSelection(),
        dropCursor(),
        EditorState.allowMultipleSelections.of(true),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        autocompletion(),
        rectangularSelection(),
        crosshairCursor(),
        highlightSelectionMatches(),
        keymap.of([
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...searchKeymap,
          ...historyKeymap,
          ...foldKeymap,
          ...completionKeymap,
          indentWithTab,
        ]),
        compartments.language.of(getLanguageExtension(language)),
        compartments.highlight.of(
          syntaxHighlighting(theme === 'dark' ? darkHighlightStyle : lightHighlightStyle)
        ),
        compartments.wrap.of(wordWrap ? EditorView.lineWrapping : []),
        compartments.tabs.of([
          EditorState.tabSize.of(tabSize),
          indentUnit.of(' '.repeat(tabSize)),
        ]),
        compartments.typography.of(
          EditorView.theme({
            '&': {
              fontSize: `${fontSize}px`,
              height: '100%',
            },
            '.cm-content': {
              fontFamily,
              padding: '10px 0',
            },
            '.cm-gutters': {
              fontFamily,
              fontSize: `${Math.max(11, fontSize - 1)}px`,
            },
          })
        ),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            isInternalChangeRef.current = true;
            onChangeRef.current(update.state.doc.toString());
          }
          if (update.selectionSet || update.docChanged) {
            const head = update.state.selection.main.head;
            const line = update.state.doc.lineAt(head);
            onCursorRef.current?.(line.number, head - line.from + 1);
          }
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compartments]);

  // Keep external doc updates in sync (e.g., switching tabs, loading template, formatting)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    if (isInternalChangeRef.current) {
      isInternalChangeRef.current = false;
      return;
    }
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  // Dynamic reconfiguration compartments
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: compartments.language.reconfigure(getLanguageExtension(language)),
    });
  }, [language, compartments]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: compartments.highlight.reconfigure(
        syntaxHighlighting(theme === 'dark' ? darkHighlightStyle : lightHighlightStyle)
      ),
    });
  }, [theme, compartments]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: compartments.wrap.reconfigure(wordWrap ? EditorView.lineWrapping : []),
    });
  }, [wordWrap, compartments]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: compartments.tabs.reconfigure([
        EditorState.tabSize.of(tabSize),
        indentUnit.of(' '.repeat(tabSize)),
      ]),
    });
  }, [tabSize, compartments]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: compartments.typography.reconfigure(
        EditorView.theme({
          '&': { fontSize: `${fontSize}px`, height: '100%' },
          '.cm-content': { fontFamily, padding: '10px 0' },
          '.cm-gutters': { fontFamily, fontSize: `${Math.max(11, fontSize - 1)}px` },
        })
      ),
    });
  }, [fontSize, fontFamily, compartments]);

  // Push static diagnostics into CodeMirror
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const doc = view.state.doc;
    const langProblems = problems.filter((p) => p.language === language);
    const diagnostics: Diagnostic[] = langProblems
      .map((p) => {
        const lineNum = Math.min(Math.max(1, p.line), doc.lines);
        const line = doc.line(lineNum);
        return {
          from: line.from,
          to: Math.max(line.from, line.to),
          severity: p.severity,
          message: p.message,
        };
      });
    view.dispatch(setDiagnostics(view.state, diagnostics));
  }, [problems, language, value]);

  useImperativeHandle(ref, () => ({
    undo: () => {
      if (viewRef.current) cmUndo(viewRef.current);
    },
    redo: () => {
      if (viewRef.current) cmRedo(viewRef.current);
    },
    selectAll: () => {
      if (viewRef.current) {
        cmSelectAll(viewRef.current);
        viewRef.current.focus();
      }
    },
    openSearch: () => {
      if (viewRef.current) {
        openSearchPanel(viewRef.current);
      }
    },
    focus: () => {
      viewRef.current?.focus();
    },
    toggleComment: () => {
      if (viewRef.current) toggleComment(viewRef.current);
    },
    goToLine: (lineNumber: number) => {
      const view = viewRef.current;
      if (!view) return;
      const clamped = Math.min(Math.max(1, lineNumber), view.state.doc.lines);
      const line = view.state.doc.line(clamped);
      view.dispatch({
        selection: { anchor: line.from },
        effects: EditorView.scrollIntoView(line.from, { y: 'center' }),
      });
      view.focus();
    },
    insertText: (text: string) => {
      const view = viewRef.current;
      if (!view) return;
      const { from, to } = view.state.selection.main;
      view.dispatch({
        changes: { from, to, insert: text },
        selection: { anchor: from + text.length },
      });
      view.focus();
    },
    getSelection: () => {
      const view = viewRef.current;
      if (!view) return '';
      const { from, to } = view.state.selection.main;
      return view.state.sliceDoc(from, to);
    },
  }));

  const handleMinimapJump = (ratio: number) => {
    const view = viewRef.current;
    if (!view) return;
    const scroller = view.scrollDOM;
    scroller.scrollTop = ratio * Math.max(0, scroller.scrollHeight - scroller.clientHeight);
  };

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden bg-[var(--bg-editor)]">
      <div ref={containerRef} className="flex-1 min-w-0 min-h-0 overflow-hidden" />
      {minimap && <Minimap code={value} theme={theme} onJumpRatio={handleMinimapJump} />}
    </div>
  );
});
