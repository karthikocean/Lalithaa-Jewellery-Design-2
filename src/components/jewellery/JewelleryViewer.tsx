import React, { Suspense, lazy, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { JewelleryProduct } from '../../data/jewellery';
import { GoldSparkle } from '../animations/GoldSparkle';
import { CutoutImg } from '../common/CutoutImg';
import { Jewellery360Viewer } from './Jewellery360Viewer';

const LazyJewellery3DViewer = lazy(() =>
  import('./Jewellery3DViewer').then((mod) => ({ default: mod.Jewellery3DViewer }))
);

export type ViewerMode = '3d' | '360' | 'preview';

export function resolveViewerMode(product: JewelleryProduct): ViewerMode {
  if (product.modelUrl) return '3d';
  if (product.rotationFrames && product.rotationFrames.length >= 24) return '360';
  return 'preview';
}

interface JewelleryViewerProps {
  product: JewelleryProduct;
}

export const JewelleryViewer: React.FC<JewelleryViewerProps> = ({ product }) => {
  const mode = resolveViewerMode(product);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const panOriginRef = useRef<{ x: number; y: number; startPanX: number; startPanY: number } | null>(
    null
  );

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleToggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    setZoom((prev) => {
      const next = Math.min(3, Math.max(1, +(prev + delta).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const startPan = (clientX: number, clientY: number) => {
    if (zoom <= 1) return;
    setIsPanning(true);
    panOriginRef.current = {
      x: clientX,
      y: clientY,
      startPanX: pan.x,
      startPanY: pan.y,
    };
  };

  const movePan = (clientX: number, clientY: number) => {
    if (!isPanning || !panOriginRef.current || zoom <= 1) return;
    const maxOffset = (zoom - 1) * 140;
    const dx = clientX - panOriginRef.current.x;
    const dy = clientY - panOriginRef.current.y;
    setPan({
      x: Math.max(-maxOffset, Math.min(maxOffset, panOriginRef.current.startPanX + dx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, panOriginRef.current.startPanY + dy)),
    });
  };

  const endPan = () => {
    setIsPanning(false);
    panOriginRef.current = null;
  };

  if (mode === '3d' && product.modelUrl) {
    return (
      <div className="relative w-full h-full">
        <Suspense
          fallback={
            <div className="w-full h-full min-h-[340px] flex flex-col items-center justify-center bg-[#F8F1E7] text-xs text-[#490619]">
              <span className="animate-pulse">Loading interactive 3D jewellery model...</span>
            </div>
          }
        >
          <LazyJewellery3DViewer
            modelUrl={product.modelUrl}
            productName={product.name}
            fallbackImage={product.image}
            accentTone={product.accentTone}
          />
        </Suspense>
        <p className="absolute bottom-3 left-3 text-[11.5px] text-[#490619]/85 bg-[#FFF9F0]/90 px-2.5 py-1 border border-[#C49A55]/45 pointer-events-none">
          Drag to explore every detail
        </p>
      </div>
    );
  }

  if (mode === '360' && product.rotationFrames) {
    return (
      <div className="relative w-full h-full">
        <Jewellery360Viewer frames={product.rotationFrames} productName={product.name} />
        <p className="absolute bottom-3 left-3 text-[11.5px] text-[#490619]/85 bg-[#FFF9F0]/90 px-2.5 py-1 border border-[#C49A55]/45 pointer-events-none">
          Drag to explore every detail
        </p>
      </div>
    );
  }

  // Mode C: High-resolution studio preview with real zoom & pan (no fake CSS rotateY 360°)
  return (
    <div
      ref={stageRef}
      onWheel={handleWheel}
      onMouseDown={(e) => startPan(e.clientX, e.clientY)}
      onMouseMove={(e) => movePan(e.clientX, e.clientY)}
      onMouseUp={endPan}
      onMouseLeave={endPan}
      onTouchStart={(e) => {
        if (e.touches[0]) startPan(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) movePan(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchEnd={endPan}
      className={`relative w-full h-full min-h-[340px] sm:min-h-[440px] flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#FFF9F0] via-[#FAF2E6] to-[#F3E7D4] select-none ${
        zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
      }`}
      onClick={() => {
        if (zoom === 1) setZoom(1.75);
      }}
    >
      {/* Subtle watercolor aura behind product */}
      <img
        src="/assets/textures/watercolor-rose.png"
        alt=""
        aria-hidden="true"
        className="watercolor-layer absolute w-[78%] max-w-[360px] opacity-55 pointer-events-none"
      />
      <GoldSparkle size={16} className="absolute top-12 right-12 opacity-75" />
      <GoldSparkle size={12} delay={1.1} className="absolute bottom-16 left-12 opacity-65" />

      <CutoutImg
        src={product.image}
        removeBackdrop={product.removeBackdrop}
        alt={product.name}
        draggable={false}
        className="relative z-10 max-h-[290px] sm:max-h-[340px] w-auto object-contain transition-transform duration-200 ease-out drop-shadow-[0_14px_24px_rgba(73,6,25,0.16)]"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
        }}
      />

      {/* Studio Zoom Pill */}
      <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#FFF9F0]/90 border border-[#C49A55]/45 text-[11px] font-medium text-[#490619] pointer-events-none">
        Studio High-Res Preview • {Math.round(zoom * 100)}%
      </div>

      {/* Zoom / Reset / Fullscreen Controls */}
      <div
        className="absolute bottom-3 right-3 flex items-center gap-1.5 z-20"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(3, +(z + 0.35).toFixed(2)))}
          aria-label="Zoom in"
          className="p-2 bg-[#FFF9F0]/95 border border-[#C49A55]/55 text-[#490619] hover:text-[#800D2B] transition-colors cursor-pointer"
        >
          <ZoomIn size={15} />
        </button>
        <button
          type="button"
          onClick={() =>
            setZoom((z) => {
              const next = Math.max(1, +(z - 0.35).toFixed(2));
              if (next === 1) setPan({ x: 0, y: 0 });
              return next;
            })
          }
          aria-label="Zoom out"
          className="p-2 bg-[#FFF9F0]/95 border border-[#C49A55]/55 text-[#490619] hover:text-[#800D2B] transition-colors cursor-pointer"
        >
          <ZoomOut size={15} />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset view"
          className="p-2 bg-[#FFF9F0]/95 border border-[#C49A55]/55 text-[#490619] hover:text-[#800D2B] transition-colors cursor-pointer"
        >
          <RotateCcw size={15} />
        </button>
        <button
          type="button"
          onClick={handleToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen preview'}
          className="p-2 bg-[#FFF9F0]/95 border border-[#C49A55]/55 text-[#490619] hover:text-[#800D2B] transition-colors cursor-pointer"
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
      </div>

      {zoom > 1 && (
        <p className="absolute bottom-3 left-3 text-[11px] text-[#490619]/85 bg-[#FFF9F0]/90 px-2.5 py-1 border border-[#C49A55]/45 pointer-events-none">
          Drag to pan zoomed detail
        </p>
      )}
    </div>
  );
};
