import React, { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { use360Rotation } from '../../hooks/use360Rotation';

interface Jewellery360ViewerProps {
  frames: string[];
  productName: string;
  className?: string;
}

export const Jewellery360Viewer: React.FC<Jewellery360ViewerProps> = ({
  frames,
  productName,
  className = '',
}) => {
  const {
    frameIndex,
    totalFrames,
    loadedCount,
    currentSrc,
    angleDegrees,
    isAutoRotating,
    isDragging,
    setIsAutoRotating,
    goToFrame,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    reset,
  } = use360Rotation({ frames, initialAutoRotate: true });

  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const handleToggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  const loadPercent =
    totalFrames > 0 ? Math.min(100, Math.round((loadedCount / totalFrames) * 100)) : 100;

  return (
    <div
      ref={containerRef}
      onMouseDown={(e) => onPointerDown(e.clientX)}
      onMouseMove={(e) => onPointerMove(e.clientX)}
      onMouseUp={onPointerUp}
      onMouseLeave={onPointerUp}
      onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 1.75))}
      onTouchStart={(e) => {
        if (e.touches[0]) onPointerDown(e.touches[0].clientX);
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) onPointerMove(e.touches[0].clientX);
      }}
      onTouchEnd={onPointerUp}
      className={`relative w-full h-full min-h-[380px] sm:min-h-[460px] flex flex-col items-center justify-center overflow-hidden select-none bg-gradient-to-b from-[#FAF5EB] via-[#F5EDE0] to-[#EDE2CF] ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${className}`}
    >
      {/* Main 360° Product Frame */}
      <div className="relative flex-1 w-full flex items-center justify-center p-4 sm:p-8 overflow-hidden">
        {currentSrc && (
          <img
            src={currentSrc}
            alt={`${productName} — ${angleDegrees}° interactive 360° view`}
            draggable={false}
            className="max-h-full max-w-full w-auto h-auto object-contain rounded-sm shadow-[0_18px_40px_rgba(73,6,25,0.14)] transition-transform duration-150 ease-out"
            style={{ transform: `scale(${zoom})` }}
          />
        )}
      </div>

      {/* Top-Left 360° Angle & Frame Indicator */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 flex items-center gap-2 z-20">
        <span className="px-2.5 py-1 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[11px] uppercase tracking-[0.14em] font-medium text-[#490619]">
          360° • {angleDegrees}°
        </span>
        <span className="hidden sm:inline-block px-2.5 py-1 bg-[#FAF5EB]/90 border border-[#C9A46A]/45 text-[10.5px] tracking-[0.12em] text-[#5A4A46]">
          Frame {frameIndex + 1} / {totalFrames}
        </span>
      </div>

      {/* Top-Right Drag Hint / Preload Progress */}
      <div className="pointer-events-none absolute top-3.5 right-3.5 z-20 flex items-center gap-2">
        {loadPercent < 100 ? (
          <span className="px-2.5 py-1 bg-[#FAF5EB]/95 border border-[#C9A46A]/55 text-[10.5px] uppercase tracking-[0.12em] text-[#740D2B]">
            Loading frames {loadPercent}%
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FAF5EB]/92 border border-[#C9A46A]/50 text-[10.5px] uppercase tracking-[0.14em] text-[#490619]">
            <MoveHorizontal size={13} className="text-[#740D2B]" />
            <span>Drag to Spin</span>
          </span>
        )}
      </div>

      {/* Bottom Interactive Scrubber + Studio Controls */}
      <div
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="w-full px-4 pb-3.5 pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 z-20 bg-gradient-to-t from-[#EDE2CF]/95 via-[#F5EDE0]/85 to-transparent"
      >
        {/* 360° Angle Scrubber Slider */}
        {totalFrames > 1 && (
          <div className="w-full sm:flex-1 flex items-center gap-2.5">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#740D2B] font-semibold shrink-0">
              0°
            </span>
            <input
              type="range"
              min={0}
              max={totalFrames - 1}
              value={frameIndex}
              onChange={(e) => goToFrame(Number(e.target.value))}
              aria-label={`Rotate ${productName} 360 degrees`}
              className="w-full h-1.5 accent-[#740D2B] bg-[#C9A46A]/40 rounded-lg cursor-pointer"
            />
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#740D2B] font-semibold shrink-0">
              360°
            </span>
          </div>
        )}

        {/* Play/Pause, Zoom, Reset & Fullscreen */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsAutoRotating((prev) => !prev)}
            aria-label={isAutoRotating ? 'Pause 360 rotation' : 'Play 360 rotation'}
            title={isAutoRotating ? 'Pause rotation' : 'Auto rotate 360°'}
            className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
          >
            {isAutoRotating ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
            aria-label="Zoom in"
            title="Zoom in"
            className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
            aria-label="Zoom out"
            title="Zoom out"
            className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
          >
            <ZoomOut size={15} />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              reset();
            }}
            aria-label="Reset 360 view"
            title="Reset 360° view"
            className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen 360 viewer'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
};
