import { useState } from 'react';
import {
  Terminal,
  AlertTriangle,
  Activity,
  Trash2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  Info,
} from 'lucide-react';
import {
  ConsoleEntry,
  ConsoleLevel,
  ConsoleTab,
  EditorLanguage,
  OutputLog,
  ProblemEntry,
} from '../types/studio';

interface ConsolePanelProps {
  activeTab: ConsoleTab;
  onSelectTab: (tab: ConsoleTab) => void;
  consoleEntries: ConsoleEntry[];
  problems: ProblemEntry[];
  outputLogs: OutputLog[];
  isExpanded: boolean;
  height: number;
  onToggleExpand: () => void;
  onClearConsole: () => void;
  onJumpToProblem: (language: EditorLanguage, line: number) => void;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function ConsolePanel({
  activeTab,
  onSelectTab,
  consoleEntries,
  problems,
  outputLogs,
  isExpanded,
  height,
  onToggleExpand,
  onClearConsole,
  onJumpToProblem,
}: ConsolePanelProps) {
  const [filter, setFilter] = useState<'all' | 'error' | 'warn' | 'log'>('all');

  const errorCount = problems.filter((p) => p.severity === 'error').length;
  const warningCount = problems.filter((p) => p.severity === 'warning').length;
  const consoleErrorCount = consoleEntries.filter(
    (e) => e.level === 'error' || e.level === 'runtime'
  ).length;

  const filteredEntries = consoleEntries.filter((entry) => {
    if (filter === 'all') return true;
    if (filter === 'error') return entry.level === 'error' || entry.level === 'runtime';
    if (filter === 'warn') return entry.level === 'warn';
    return entry.level === 'log' || entry.level === 'info';
  });

  return (
    <section
      style={{ height: isExpanded ? height : 36 }}
      className="flex flex-col shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] overflow-hidden"
      aria-label="Developer console panel"
    >
      {/* Header / tabs */}
      <div className="flex items-center justify-between gap-2 h-9 px-2 border-b border-[var(--border-subtle)] shrink-0 select-none">
        <div className="flex items-center h-full gap-1">
          <TabButton
            active={activeTab === 'console'}
            onClick={() => {
              onSelectTab('console');
              if (!isExpanded) onToggleExpand();
            }}
            icon={<Terminal className="w-3.5 h-3.5" />}
            label="Console"
            count={consoleErrorCount > 0 ? consoleErrorCount : consoleEntries.length}
            tone={consoleErrorCount > 0 ? 'error' : 'neutral'}
          />
          <TabButton
            active={activeTab === 'problems'}
            onClick={() => {
              onSelectTab('problems');
              if (!isExpanded) onToggleExpand();
            }}
            icon={<AlertTriangle className="w-3.5 h-3.5" />}
            label="Problems"
            count={problems.length}
            tone={errorCount > 0 ? 'error' : warningCount > 0 ? 'warn' : 'neutral'}
          />
          <TabButton
            active={activeTab === 'output'}
            onClick={() => {
              onSelectTab('output');
              if (!isExpanded) onToggleExpand();
            }}
            icon={<Activity className="w-3.5 h-3.5" />}
            label="Output"
            count={0}
          />
        </div>

        <div className="flex items-center gap-1">
          {isExpanded && activeTab === 'console' && (
            <>
              <div className="hidden sm:flex items-center gap-0.5 mr-1">
                {(['all', 'log', 'warn', 'error'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setFilter(lvl)}
                    className={`px-2 py-0.5 rounded text-[11px] capitalize transition-colors cursor-pointer ${
                      filter === lvl
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onClearConsole}
                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                title="Clear console"
              >
                <Trash2 className="w-3 h-3" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onToggleExpand}
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            title={isExpanded ? 'Collapse panel' : 'Expand panel'}
            aria-label={isExpanded ? 'Collapse console panel' : 'Expand console panel'}
          >
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Body */}
      {isExpanded && (
        <div className="flex-1 overflow-y-auto bg-[var(--bg-editor)] font-mono text-[12px] leading-relaxed">
          {activeTab === 'console' && (
            filteredEntries.length === 0 ? (
              <div className="px-4 py-6 text-xs font-sans text-[var(--text-muted)]">
                Console output from your preview will appear here. Try calling{' '}
                <code className="font-mono text-[var(--text-secondary)]">console.log()</code> in the JavaScript tab.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]/70">
                {filteredEntries.map((entry) => (
                  <ConsoleRow key={entry.id} entry={entry} />
                ))}
              </div>
            )
          )}

          {activeTab === 'problems' && (
            problems.length === 0 ? (
              <div className="flex items-center gap-2 px-4 py-6 text-xs font-sans text-[var(--text-muted)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                <span>No syntax or structural problems detected in HTML, CSS, or JavaScript.</span>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]/70">
                {problems.map((problem) => (
                  <button
                    key={problem.id}
                    type="button"
                    onClick={() => onJumpToProblem(problem.language, problem.line)}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 text-left hover:bg-[var(--bg-hover)]/70 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {problem.severity === 'error' ? (
                        <XCircle className="w-3.5 h-3.5 text-[var(--danger)] shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-[var(--warning)] shrink-0" />
                      )}
                      <span className="font-sans text-xs text-[var(--text-primary)] truncate">
                        {problem.message}
                      </span>
                    </span>
                    <span className="text-[11px] tabular-nums text-[var(--text-muted)] whitespace-nowrap shrink-0">
                      {problem.language === 'html'
                        ? 'index.html'
                        : problem.language === 'css'
                        ? 'styles.css'
                        : 'script.js'}{' '}
                      :{problem.line}
                    </span>
                  </button>
                ))}
              </div>
            )
          )}

          {activeTab === 'output' && (
            outputLogs.length === 0 ? (
              <div className="px-4 py-6 text-xs font-sans text-[var(--text-muted)]">
                Execution logs will appear here when you run your project.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]/70">
                {outputLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-2.5 px-3 py-1.5 text-xs">
                    <span className="text-[11px] text-[var(--text-muted)] tabular-nums shrink-0 mt-0.5">
                      {formatTime(log.timestamp)}
                    </span>
                    <span className="mt-0.5 shrink-0">
                      {log.status === 'success' && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)]" />}
                      {log.status === 'error' && <XCircle className="w-3.5 h-3.5 text-[var(--danger)]" />}
                      {log.status === 'warning' && <AlertTriangle className="w-3.5 h-3.5 text-[var(--warning)]" />}
                      {log.status === 'info' && <Info className="w-3.5 h-3.5 text-[var(--accent)]" />}
                    </span>
                    <span className="font-sans text-[var(--text-primary)]">
                      {log.message}
                      {log.detail && (
                        <span className="text-[var(--text-muted)] ml-2 font-mono text-[11px]">
                          {log.detail}
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
  count,
  tone = 'neutral',
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count: number;
  tone?: 'neutral' | 'warn' | 'error';
}) {
  const countColor =
    tone === 'error'
      ? 'text-[var(--danger)]'
      : tone === 'warn'
      ? 'text-[var(--warning)]'
      : 'text-[var(--text-muted)]';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex items-center gap-1.5 h-full px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
        active
          ? 'text-[var(--text-primary)]'
          : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
      }`}
    >
      {icon}
      <span>{label}</span>
      {count > 0 && <span className={`text-[11px] font-mono tabular-nums ${countColor}`}>{count}</span>}
      {active && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent)]" />}
    </button>
  );
}

function ConsoleRow({ entry }: { entry: ConsoleEntry }) {
  const levelStyles: Record<ConsoleLevel, string> = {
    log: 'text-[var(--text-primary)]',
    info: 'text-[var(--accent)]',
    warn: 'bg-[var(--warning-soft)] text-[var(--warning)]',
    error: 'bg-[var(--danger-soft)] text-[var(--danger)]',
    runtime: 'bg-[var(--danger-soft)] text-[var(--danger)]',
  };

  return (
    <div className={`flex items-start justify-between gap-3 px-3 py-1.5 ${levelStyles[entry.level]}`}>
      <div className="flex items-start gap-2.5 min-w-0">
        <span className="text-[11px] text-[var(--text-muted)] tabular-nums shrink-0 mt-0.5">
          {formatTime(entry.timestamp)}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-wide shrink-0 w-14 mt-0.5 opacity-80">
          {entry.level === 'runtime' ? 'error' : entry.level}
        </span>
        <pre className="m-0 whitespace-pre-wrap break-words font-mono text-[12px] flex-1 min-w-0">
          {entry.messages.join(' ')}
        </pre>
      </div>
      {entry.line && (
        <span className="text-[11px] tabular-nums text-[var(--text-muted)] shrink-0">
          {entry.source || 'script'}:{entry.line}
        </span>
      )}
    </div>
  );
}
