import { useCallback, useEffect, useRef, useState } from 'react';

interface Use360RotationOptions {
  frames: string[];
  autoRotateSpeedMs?: number;
  initialAutoRotate?: boolean;
}

export function use360Rotation({
  frames,
  autoRotateSpeedMs,
  initialAutoRotate = true,
}: Use360RotationOptions) {
  const totalFrames = frames.length;
  const [frameIndex, setFrameIndex] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(initialAutoRotate);
  const [isDragging, setIsDragging] = useState(false);
  const [loadedCount, setLoadedCount] = useState(0);

  const dragStartXRef = useRef<number | null>(null);
  const accumulatedDeltaRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  // Target ~5.2 seconds per full 360° revolution regardless of frame count
  const resolvedSpeedMs =
    autoRotateSpeedMs ?? (totalFrames > 0 ? Math.max(42, Math.round(5200 / totalFrames)) : 110);

  // Reset frame index when frames list changes
  useEffect(() => {
    setFrameIndex(0);
    setLoadedCount(0);
    setIsAutoRotating(initialAutoRotate);
  }, [frames, initialAutoRotate]);

  // Background preload all frames progressively so 360° scrubbing has zero flicker
  useEffect(() => {
    if (totalFrames === 0) return;
    let cancelled = false;
    let completed = 0;

    // Interleave outward from frame 0 so nearby angles load immediately
    const order: number[] = [];
    const seen = new Set<number>();
    for (let step = 0; step < totalFrames; step++) {
      const forward = step % totalFrames;
      if (!seen.has(forward)) {
        seen.add(forward);
        order.push(forward);
      }
      const backward = (totalFrames - step) % totalFrames;
      if (!seen.has(backward)) {
        seen.add(backward);
        order.push(backward);
      }
    }

    const images: HTMLImageElement[] = [];
    order.forEach((idx) => {
      const src = frames[idx];
      if (!src) return;
      const img = new Image();
      const markDone = () => {
        if (cancelled) return;
        completed += 1;
        setLoadedCount(completed);
      };
      img.onload = markDone;
      img.onerror = markDone;
      img.src = src;
      images.push(img);
    });

    return () => {
      cancelled = true;
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, [frames, totalFrames]);

  // Auto-rotation interval
  useEffect(() => {
    if (!isAutoRotating || isDragging || totalFrames <= 1) return;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % totalFrames);
    }, resolvedSpeedMs);
    return () => window.clearInterval(timer);
  }, [isAutoRotating, isDragging, resolvedSpeedMs, totalFrames]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const stepByDelta = useCallback(
    (deltaX: number) => {
      if (totalFrames <= 1) return;
      accumulatedDeltaRef.current += deltaX;
      const pixelsPerFrame = Math.max(3, Math.round(360 / totalFrames));
      if (Math.abs(accumulatedDeltaRef.current) >= pixelsPerFrame) {
        const steps = Math.trunc(accumulatedDeltaRef.current / pixelsPerFrame);
        accumulatedDeltaRef.current -= steps * pixelsPerFrame;
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => {
          setFrameIndex((prev) => ((prev + steps) % totalFrames + totalFrames) % totalFrames);
        });
      }
    },
    [totalFrames]
  );

  const onPointerDown = (clientX: number) => {
    setIsDragging(true);
    setIsAutoRotating(false);
    dragStartXRef.current = clientX;
    accumulatedDeltaRef.current = 0;
  };

  const onPointerMove = (clientX: number) => {
    if (!isDragging || dragStartXRef.current === null) return;
    const dx = clientX - dragStartXRef.current;
    dragStartXRef.current = clientX;
    stepByDelta(dx);
  };

  const onPointerUp = () => {
    setIsDragging(false);
    dragStartXRef.current = null;
  };

  const goToFrame = useCallback(
    (index: number) => {
      if (totalFrames <= 0) return;
      setIsAutoRotating(false);
      setFrameIndex(((index % totalFrames) + totalFrames) % totalFrames);
    },
    [totalFrames]
  );

  const reset = () => {
    setIsAutoRotating(initialAutoRotate);
    setFrameIndex(0);
  };

  return {
    frameIndex,
    totalFrames,
    loadedCount,
    currentSrc: frames[frameIndex] ?? '',
    angleDegrees: totalFrames > 0 ? Math.round((frameIndex / totalFrames) * 360) : 0,
    isAutoRotating,
    isDragging,
    setIsAutoRotating,
    goToFrame,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    reset,
  };
}
