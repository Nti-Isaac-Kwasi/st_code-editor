import {
  Play,
  RotateCw,
  Monitor,
  Laptop,
  Tablet,
  Smartphone,
  Maximize2,
  Minimize2,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  PanelRightClose,
  SlidersHorizontal,
} from 'lucide-react';
import { DEVICE_PRESETS, PreviewDevice, ViewportSize } from '../types/studio';

interface PreviewToolbarProps {
  device: PreviewDevice;
  onSelectDevice: (device: PreviewDevice) => void;
  customSize: ViewportSize;
  onCustomSizeChange: (size: ViewportSize) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  autoPreview: boolean;
  onToggleAutoPreview: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onRun: () => void;
  onReload: () => void;
  onOpenInTab: () => void;
  onCollapsePreview?: () => void;
  compact?: boolean;
}

const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5];

export function PreviewToolbar({
  device,
  onSelectDevice,
  customSize,
  onCustomSizeChange,
  zoom,
  onZoomChange,
  autoPreview,
  onToggleAutoPreview,
  isFullscreen,
  onToggleFullscreen,
  onRun,
  onReload,
  onOpenInTab,
  onCollapsePreview,
  compact = false,
}: PreviewToolbarProps) {
  const heightClass = compact ? 'h-9' : 'h-10';
  const activeDims =
    device === 'custom'
      ? customSize
      : { width: DEVICE_PRESETS[device].width, height: DEVICE_PRESETS[device].height };

  const stepZoom = (delta: number) => {
    const idx = ZOOM_STEPS.findIndex((z) => z >= zoom);
    const currentIdx = idx === -1 ? ZOOM_STEPS.length - 1 : idx;
    const nextIdx = Math.max(0, Math.min(ZOOM_STEPS.length - 1, currentIdx + delta));
    onZoomChange(ZOOM_STEPS[nextIdx]);
  };

  return (
    <div
      className={`flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 ${heightClass} shrink-0 overflow-x-auto select-none`}
    >
      {/* Left: Run + Auto + Refresh */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onRun}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          title="Run code (Ctrl+Enter)"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>Run</span>
        </button>

        <button
          type="button"
          onClick={onToggleAutoPreview}
          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
            autoPreview
              ? 'border-[var(--accent)]/40 text-[var(--accent)] bg-[var(--accent-soft)]'
              : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
          }`}
          title="Toggle automatic live preview updates"
        >
          <span>Auto</span>
        </button>

        <button
          type="button"
          onClick={onReload}
          className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
          title="Reload preview"
          aria-label="Reload preview"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center: Device switcher + dimensions */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
          <DeviceBtn active={device === 'desktop'} label="Desktop (1440px)" onClick={() => onSelectDevice('desktop')}>
            <Monitor className="w-3.5 h-3.5" />
          </DeviceBtn>
          <DeviceBtn active={device === 'laptop'} label="Laptop (1280px)" onClick={() => onSelectDevice('laptop')}>
            <Laptop className="w-3.5 h-3.5" />
          </DeviceBtn>
          <DeviceBtn active={device === 'tablet'} label="Tablet (768px)" onClick={() => onSelectDevice('tablet')}>
            <Tablet className="w-3.5 h-3.5" />
          </DeviceBtn>
          <DeviceBtn active={device === 'mobile'} label="Mobile (390px)" onClick={() => onSelectDevice('mobile')}>
            <Smartphone className="w-3.5 h-3.5" />
          </DeviceBtn>
          <DeviceBtn active={device === 'custom'} label="Custom viewport size" onClick={() => onSelectDevice('custom')}>
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </DeviceBtn>
        </div>

        {device === 'custom' ? (
          <div className="flex items-center gap-1 text-[11px] font-mono tabular-nums">
            <input
              type="number"
              min={240}
              max={2560}
              value={customSize.width}
              onChange={(e) =>
                onCustomSizeChange({
                  ...customSize,
                  width: Math.max(240, Math.min(2560, Number(e.target.value) || 390)),
                })
              }
              className="w-14 px-1.5 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-editor)] text-[var(--text-primary)] text-center"
              aria-label="Custom preview width"
            />
            <span className="text-[var(--text-muted)]">×</span>
            <input
              type="number"
              min={240}
              max={2000}
              value={customSize.height}
              onChange={(e) =>
                onCustomSizeChange({
                  ...customSize,
                  height: Math.max(240, Math.min(2000, Number(e.target.value) || 640)),
                })
              }
              className="w-14 px-1.5 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-editor)] text-[var(--text-primary)] text-center"
              aria-label="Custom preview height"
            />
          </div>
        ) : (
          <span className="hidden lg:inline text-[11px] font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">
            {activeDims.width} × {activeDims.height}
          </span>
        )}
      </div>

      {/* Right: Zoom, Open tab, Fullscreen, Collapse */}
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          onClick={() => stepZoom(-1)}
          disabled={zoom <= ZOOM_STEPS[0]}
          className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-40 cursor-pointer"
          title="Zoom out"
          aria-label="Zoom out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onZoomChange(1)}
          className="px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] whitespace-nowrap cursor-pointer"
          title="Reset zoom to 100%"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => stepZoom(1)}
          disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
          className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-40 cursor-pointer"
          title="Zoom in"
          aria-label="Zoom in"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" aria-hidden="true" />

        <button
          type="button"
          onClick={onOpenInTab}
          className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
          title="Open preview in new browser tab"
          aria-label="Open preview in new browser tab"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
          title={isFullscreen ? 'Exit full-screen preview' : 'Full-screen preview'}
          aria-label={isFullscreen ? 'Exit full-screen preview' : 'Full-screen preview'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>

        {!isFullscreen && onCollapsePreview && (
          <button
            type="button"
            onClick={onCollapsePreview}
            className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
            title="Collapse preview panel"
            aria-label="Collapse preview panel"
          >
            <PanelRightClose className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

function DeviceBtn({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`p-1 rounded transition-colors cursor-pointer ${
        active
          ? 'bg-[var(--accent)] text-white'
          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
      }`}
    >
      {children}
    </button>
  );
}
