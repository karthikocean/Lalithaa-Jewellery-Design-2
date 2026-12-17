import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Eye,
  Film,
  Images,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BrandLoader } from '../common/BrandLoader';
import { Jewellery360Viewer } from '../jewellery/Jewellery360Viewer';
import type { DiamondCollectionProduct, MetalOption } from '../../data/diamondCollection';
import { renderMultiAngleSnapshots, type SnapshotMap } from '../../utils/glbSnapshots';
import { getTransparentCutoutUrl } from '../../utils/tryOnCutout';

const LazyDiamond3DStage = lazy(() =>
  import('./Diamond3DStage').then((m) => ({
    default: m.Diamond3DStage,
  }))
);

const LazyMediaPipeTryOnStage = lazy(() =>
  import('./MediaPipeTryOnStage').then((m) => ({
    default: m.MediaPipeTryOnStage,
  }))
);

export type DetailViewMode = '3d' | '360' | 'model' | 'gallery' | 'tryon';

interface DiamondProductViewerProps {
  product: DiamondCollectionProduct;
  selectedMetal: MetalOption;
  mode: DetailViewMode;
  onModeChange: (mode: DetailViewMode) => void;
}

export const DiamondProductViewer: React.FC<DiamondProductViewerProps> = ({
  product,
  selectedMetal,
  mode,
  onModeChange,
}) => {
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [snapshots, setSnapshots] = useState<SnapshotMap>({});
  const [cutoutImageUrl, setCutoutImageUrl] = useState<string | null>(null);
  const [showModelVideo, setShowModelVideo] = useState(Boolean(product.modelVideo));
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const panOriginRef = useRef<{ x: number; y: number; sx: number; sy: number } | null>(null);

  useEffect(() => {
    setGalleryIndex(0);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setShowModelVideo(Boolean(product.modelVideo));
  }, [product.id, product.modelVideo]);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [galleryIndex, mode]);

  useEffect(() => {
    const modelUrl = product.modelUrl;
    if (mode !== 'gallery' || !modelUrl) return;
    let active = true;
    renderMultiAngleSnapshots(modelUrl, selectedMetal.metalColor).then((map) => {
      if (active) setSnapshots(map);
    });
    return () => {
      active = false;
    };
  }, [mode, product.modelUrl, selectedMetal.metalColor]);

  useEffect(() => {
    if (!product.removeBackdrop) {
      setCutoutImageUrl(null);
      return;
    }
    let active = true;
    getTransparentCutoutUrl(product.image).then((url) => {
      if (active) setCutoutImageUrl(url);
    });
    return () => {
      active = false;
    };
  }, [product.image, product.removeBackdrop]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const resolvedSlides = product.gallery.map((slide) => ({
    ...slide,
    resolvedSrc:
      slide.id === 'front' && product.removeBackdrop && cutoutImageUrl
        ? cutoutImageUrl
        : slide.anglePreset && snapshots[slide.anglePreset]
          ? snapshots[slide.anglePreset]!
          : slide.src,
  }));

  const currentSlide = resolvedSlides[galleryIndex] ?? resolvedSlides[0];

  const handleToggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  const handleStepSlide = (delta: number) => {
    setGalleryIndex((prev) => (prev + delta + resolvedSlides.length) % resolvedSlides.length);
  };

  const handleStartPan = (clientX: number, clientY: number) => {
    if (zoom <= 1) return;
    setIsPanning(true);
    panOriginRef.current = { x: clientX, y: clientY, sx: pan.x, sy: pan.y };
  };

  const handleMovePan = (clientX: number, clientY: number) => {
    if (!isPanning || !panOriginRef.current || zoom <= 1) return;
    const limit = (zoom - 1) * 160;
    const dx = clientX - panOriginRef.current.x;
    const dy = clientY - panOriginRef.current.y;
    setPan({
      x: Math.max(-limit, Math.min(limit, panOriginRef.current.sx + dx)),
      y: Math.max(-limit, Math.min(limit, panOriginRef.current.sy + dy)),
    });
  };

  const handleEndPan = () => {
    setIsPanning(false);
    panOriginRef.current = null;
  };

  const has3D = Boolean(product.enable3D && product.modelUrl);
  const has360 = Boolean(product.rotationFrames && product.rotationFrames.length > 0);

  const MODE_TABS: { id: DetailViewMode; label: string; icon: React.ReactNode }[] = [
    ...(has3D ? [{ id: '3d' as const, label: '3D View', icon: <Box size={15} /> }] : []),
    ...(has360 ? [{ id: '360' as const, label: '360° Spin', icon: <RotateCw size={15} /> }] : []),
    { id: 'model', label: 'On Model', icon: <Eye size={15} /> },
    { id: 'gallery', label: 'Gallery', icon: <Images size={15} /> },
    { id: 'tryon', label: 'Try On (AI)', icon: <Sparkles size={15} /> },
  ];

  // Show 3 curated mini thumbnails below the viewer: Front Studio, Diamond Macro, Luxury Packaging
  const miniSlides = [
    resolvedSlides[0] ? { slide: resolvedSlides[0], index: 0 } : null,
    resolvedSlides[6] ? { slide: resolvedSlides[6], index: 6 } : null,
    resolvedSlides[9] ? { slide: resolvedSlides[9], index: 9 } : null,
  ].filter(
    (entry): entry is { slide: (typeof resolvedSlides)[number]; index: number } =>
      Boolean(entry)
  );

  return (
    <div className="space-y-4">
      {/* Mode Switcher Bar */}
      <div
        role="tablist"
        aria-label="Product viewing mode"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C9A46A]/35 pb-3"
      >
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {MODE_TABS.map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onModeChange(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-[13px] tracking-[0.14em] uppercase border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#740D2B] ${
                  active
                    ? 'bg-[#740D2B] text-[#FAF5EB] border-[#740D2B]'
                    : 'bg-[#FAF5EB] text-[#490619] border-[#C9A46A]/50 hover:border-[#740D2B]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="hidden sm:inline-block text-[11px] uppercase tracking-[0.2em] text-[#5A4A46]">
          {mode === '3d'
            ? 'Interactive 3D GLB Showcase'
            : mode === '360'
            ? `${product.rotationFrames?.length ?? 0}-Angle 360° Studio Spin`
            : mode === 'model'
            ? 'Editorial Model View'
            : mode === 'tryon'
            ? 'Google MediaPipe AI Try-On'
            : `${galleryIndex + 1} / ${resolvedSlides.length} Plates`}
        </span>
      </div>

      {/* Main Viewing Stage */}
      <div
        ref={stageRef}
        className="relative w-full border border-[#C9A46A]/45 bg-[#FAF5EB] overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {mode === '3d' && product.enable3D && product.modelUrl && (
            <motion.div
              key={`mode-3d-${product.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full"
            >
              <Suspense
                fallback={
                  <div className="min-h-[420px] sm:min-h-[540px] lg:min-h-[590px] flex items-center justify-center bg-[#FAF5EB]">
                    <BrandLoader label="Initializing 3D Studio Stage" />
                  </div>
                }
              >
                <LazyDiamond3DStage
                  modelUrl={product.modelUrl}
                  productName={product.name}
                  fallbackImage={product.image}
                  metalColor={selectedMetal.metalColor}
                  metalLabel={selectedMetal.label}
                />
              </Suspense>
            </motion.div>
          )}

          {mode === '360' && product.rotationFrames && product.rotationFrames.length > 0 && (
            <motion.div
              key="mode-360"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full h-[460px] sm:h-[540px] lg:h-[580px]"
            >
              <Jewellery360Viewer
                frames={product.rotationFrames}
                productName={product.name}
                className="h-full"
              />
            </motion.div>
          )}

          {mode === 'tryon' && (
            <motion.div
              key="mode-tryon"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full"
            >
              <Suspense
                fallback={
                  <div className="min-h-[460px] sm:min-h-[540px] flex items-center justify-center bg-[#FAF5EB]">
                    <BrandLoader label="Initializing MediaPipe AI Try-On" />
                  </div>
                }
              >
                <LazyMediaPipeTryOnStage product={product} selectedMetal={selectedMetal} />
              </Suspense>
            </motion.div>
          )}

          {mode === 'model' && (
            <motion.div
              key="mode-model"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative w-full h-[460px] sm:h-[560px] lg:h-[600px] bg-[#FAF5EB] flex items-center justify-center overflow-hidden"
            >
              {showModelVideo && product.modelVideo ? (
                <video
                  key={product.modelVideo}
                  src={product.modelVideo}
                  poster={product.modelImage}
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-label={`${product.name} worn on model`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={product.modelImage}
                  alt={`${product.name} worn by model`}
                  className="w-full h-full object-cover object-center"
                />
              )}

              {/* Subtle bottom gradient caption */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#2B0712]/55 via-[#2B0712]/15 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-3 z-20">
                <p className="text-xs sm:text-[13px] text-[#FAF5EB] font-serif-italic italic drop-shadow">
                  Featured in champagne ivory silk • {product.name}
                </p>

                <div className="flex items-center gap-2">
                  {product.modelVideo && (
                    <button
                      type="button"
                      onClick={() => setShowModelVideo((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF5EB]/95 border border-[#C9A46A]/70 text-[11px] uppercase tracking-[0.16em] text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
                    >
                      <Film size={13} />
                      <span>{showModelVideo ? 'Still Portrait' : 'Motion Preview'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen model portrait'}
                    className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/70 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
                  >
                    {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {mode === 'gallery' && (
            <motion.div
              key="mode-gallery"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onTouchStart={(e) => {
                if (zoom === 1 && e.touches[0]) {
                  touchStartX.current = e.touches[0].clientX;
                } else if (e.touches[0]) {
                  handleStartPan(e.touches[0].clientX, e.touches[0].clientY);
                }
              }}
              onTouchMove={(e) => {
                if (zoom > 1 && e.touches[0]) {
                  handleMovePan(e.touches[0].clientX, e.touches[0].clientY);
                }
              }}
              onTouchEnd={(e) => {
                handleEndPan();
                if (zoom === 1 && touchStartX.current !== null && e.changedTouches[0]) {
                  const diff = e.changedTouches[0].clientX - touchStartX.current;
                  if (Math.abs(diff) > 45) {
                    handleStepSlide(diff < 0 ? 1 : -1);
                  }
                }
                touchStartX.current = null;
              }}
              onMouseDown={(e) => handleStartPan(e.clientX, e.clientY)}
              onMouseMove={(e) => handleMovePan(e.clientX, e.clientY)}
              onMouseUp={handleEndPan}
              onMouseLeave={handleEndPan}
              className={`relative w-full h-[460px] sm:h-[540px] lg:h-[580px] bg-[#FAF5EB] flex items-center justify-center overflow-hidden select-none ${
                zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
              }`}
              onClick={() => {
                if (zoom === 1) setZoom(1.85);
              }}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentSlide.id + currentSlide.resolvedSrc}
                  src={currentSlide.resolvedSrc}
                  alt={currentSlide.caption}
                  initial={{ opacity: 0.2, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2 }}
                  transition={{ duration: 0.26 }}
                  draggable={false}
                  className="max-h-[86%] max-w-[88%] object-contain transition-transform duration-200 ease-out drop-shadow-[0_16px_28px_rgba(73,6,25,0.14)]"
                  style={{
                    transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  }}
                />
              </AnimatePresence>

              {/* Top-left Label */}
              <div className="pointer-events-none absolute top-4 left-4 px-3 py-1 bg-[#FAF5EB]/92 border border-[#C9A46A]/50 text-[11px] uppercase tracking-[0.16em] text-[#490619]">
                {currentSlide.label}
              </div>

              {/* Prev / Next Swipe Buttons */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStepSlide(-1);
                }}
                aria-label="Previous gallery image"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#FAF5EB]/95 border border-[#C9A46A]/65 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStepSlide(1);
                }}
                aria-label="Next gallery image"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#FAF5EB]/95 border border-[#C9A46A]/65 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight size={17} />
              </button>

              {/* Zoom & Fullscreen Controls */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-4 right-4 flex items-center gap-1.5 z-20"
              >
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, +(z + 0.4).toFixed(2)))}
                  aria-label="Zoom in gallery image"
                  className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
                >
                  <ZoomIn size={15} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) => {
                      const next = Math.max(1, +(z - 0.4).toFixed(2));
                      if (next === 1) setPan({ x: 0, y: 0 });
                      return next;
                    })
                  }
                  aria-label="Zoom out gallery image"
                  className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
                >
                  <ZoomOut size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  aria-label="Reset zoom"
                  className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
                >
                  <RotateCcw size={15} />
                </button>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen gallery'}
                  className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
                >
                  {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3 Mini Interactive Thumbnail Previews */}
      <div className="pt-1">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#740D2B] font-semibold">
            Quick Previews
          </span>
          {mode !== 'gallery' && (
            <button
              type="button"
              onClick={() => onModeChange('gallery')}
              className="text-xs text-[#740D2B] hover:underline cursor-pointer"
            >
              Open Full Gallery
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {miniSlides.map(({ slide, index: idx }) => {
            const active = mode === 'gallery' && idx === galleryIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => {
                  setGalleryIndex(idx);
                  onModeChange('gallery');
                }}
                aria-label={`View ${slide.label}`}
                title={slide.label}
                className={`group relative w-20 h-20 sm:w-24 sm:h-24 bg-[#FAF5EB] border overflow-hidden transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#740D2B] ${
                  active
                    ? 'border-[#740D2B] ring-1 ring-[#740D2B]'
                    : 'border-[#C9A46A]/45 opacity-85 hover:opacity-100 hover:border-[#740D2B]/70'
                }`}
              >
                <img
                  src={slide.resolvedSrc}
                  alt={slide.label}
                  loading="lazy"
                  className={`w-full h-full group-hover:scale-105 transition-transform duration-300 ${
                    slide.id === 'front' && product.removeBackdrop
                      ? 'object-contain p-1.5'
                      : 'object-cover'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
