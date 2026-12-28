import { useEffect, useRef, useState } from 'react';
import { DEVICE_PRESETS, PreviewDevice, ViewportSize } from '../types/studio';
import { PreviewToolbar } from './PreviewToolbar';

interface PreviewPanelProps {
  srcDoc: string;
  runKey: number;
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
  isResizing?: boolean;
}

export function PreviewPanel({
  srcDoc,
  runKey,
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
  isResizing = false,
}: PreviewPanelProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 900, height: 600 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      setStageSize({ width: el.clientWidth, height: el.clientHeight });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const targetWidth =
    device === 'custom' ? customSize.width : DEVICE_PRESETS[device].width;
  const targetHeight =
    device === 'custom' ? customSize.height : DEVICE_PRESETS[device].height;

  // Compute responsive viewport framing so e.g. 1440px fits cleanly inside split panes
  const useFramedViewport = device !== 'desktop' || zoom !== 1;
  const padding = useFramedViewport ? 28 : 0;
  const availW = Math.max(200, stageSize.width - padding);
  const availH = Math.max(200, stageSize.height - padding);

  let effectiveScale = zoom;
  if (useFramedViewport && device !== 'mobile' && zoom === 1 && targetWidth > availW) {
    effectiveScale = Math.max(0.35, availW / targetWidth);
  }

  return (
    <div
      className={`flex flex-col min-w-0 min-h-0 bg-[var(--bg-secondary)] ${
        isFullscreen ? 'fixed inset-0 z-50' : 'flex-1 h-full'
      }`}
    >
      <PreviewToolbar
        device={device}
        onSelectDevice={onSelectDevice}
        customSize={customSize}
        onCustomSizeChange={onCustomSizeChange}
        zoom={zoom}
        onZoomChange={onZoomChange}
        autoPreview={autoPreview}
        onToggleAutoPreview={onToggleAutoPreview}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
        onRun={onRun}
        onReload={onReload}
        onOpenInTab={onOpenInTab}
        onCollapsePreview={onCollapsePreview}
        compact={compact}
      />

      <div
        ref={stageRef}
        className={`relative flex-1 min-h-0 overflow-auto ${
          useFramedViewport ? 'preview-stage-bg p-3.5' : 'bg-white'
        }`}
      >
        {isResizing && (
          <div className="absolute inset-0 z-20 cursor-col-resize" aria-hidden="true" />
        )}

        {!useFramedViewport ? (
          <iframe
            key={runKey}
            title="Live HTML Preview"
            srcDoc={srcDoc}
            sandbox="allow-scripts allow-forms allow-modals allow-popups"
            className="w-full h-full border-0 bg-white block"
          />
        ) : (
          <div className="min-w-full min-h-full flex flex-col items-center justify-start">
            <div className="mb-2 flex items-center gap-2 text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
              <span>{device === 'custom' ? 'Custom' : DEVICE_PRESETS[device].label}</span>
              <span aria-hidden="true">·</span>
              <span>
                {targetWidth} × {targetHeight}px
              </span>
              {effectiveScale !== 1 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{Math.round(effectiveScale * 100)}% scale</span>
                </>
              )}
            </div>

            <div
              style={{
                width: targetWidth * effectiveScale,
                height: Math.min(Math.max(targetHeight, 480), Math.max(availH, targetHeight)) * effectiveScale,
              }}
              className="relative shrink-0 rounded-md overflow-hidden border border-[var(--border-strong)] bg-white shadow-sm"
            >
              <iframe
                key={runKey}
                title="Live HTML Preview"
                srcDoc={srcDoc}
                sandbox="allow-scripts allow-forms allow-modals allow-popups"
                style={{
                  width: targetWidth,
                  height: Math.max(targetHeight, 480),
                  transform: `scale(${effectiveScale})`,
                  transformOrigin: 'top left',
                }}
                className="border-0 bg-white block"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
