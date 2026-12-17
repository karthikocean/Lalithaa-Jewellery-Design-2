import { useEffect } from 'react';
import gsap from 'gsap';

export interface HeroAnimationRefs {
  rootRef: React.RefObject<HTMLElement | null>;
  eyebrowRef: React.RefObject<HTMLDivElement | null>;
  maroonSplashRef: React.RefObject<HTMLImageElement | null>;
  roseSplashRef: React.RefObject<HTMLImageElement | null>;
  goldSplashRef: React.RefObject<HTMLImageElement | null>;
  modelWrapRef: React.RefObject<HTMLDivElement | null>;
  model3DInnerRef: React.RefObject<HTMLDivElement | null>;
  modelShadowRef: React.RefObject<HTMLImageElement | null>;
  timelessRef: React.RefObject<HTMLSpanElement | null>;
  eleganceRef: React.RefObject<HTMLSpanElement | null>;
  sparklesRef: React.RefObject<HTMLDivElement | null>;
  subtitleRef: React.RefObject<HTMLParagraphElement | null>;
  ctaRef: React.RefObject<HTMLDivElement | null>;
  trustRef: React.RefObject<HTMLDivElement | null>;
  hotspotsLayerRef: React.RefObject<HTMLDivElement | null>;
}

// Tracks completion across the current page load so the entrance plays strictly once
let hasHeroAnimationCompleted = false;

export function useHeroAnimation(refs: HeroAnimationRefs) {
  useEffect(() => {
    const root = refs.rootRef.current;
    if (!root || hasHeroAnimationCompleted) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      hasHeroAnimationCompleted = true;
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          hasHeroAnimationCompleted = true;

          // Subtle continuous 3D depth breathing on the hero model after entrance completes
          if (refs.model3DInnerRef.current) {
            gsap.to(refs.model3DInnerRef.current, {
              rotateY: 1.6,
              rotateX: 0.8,
              y: -4,
              duration: 3.4,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
            });
          }
        },
      });

      // Stage 1: Eyebrow reveal
      if (refs.eyebrowRef.current) {
        tl.from(refs.eyebrowRef.current, { opacity: 0, y: 12, duration: 0.6 }, 0.08);
      }

      // Stage 2: Watercolor blooms into place behind the hero model
      const washes = [
        refs.goldSplashRef.current,
        refs.roseSplashRef.current,
        refs.maroonSplashRef.current,
      ].filter(Boolean);

      if (washes.length > 0) {
        tl.from(
          washes,
          {
            opacity: 0,
            scale: 0.52,
            clipPath: 'circle(12% at 50% 50%)',
            duration: 1.15,
            stagger: 0.14,
            ease: 'power3.out',
          },
          0.2
        );
      }

      // Stage 3: Hero model emerges forward in 3D from the watercolor backdrop
      if (refs.modelWrapRef.current) {
        tl.from(
          refs.modelWrapRef.current,
          {
            opacity: 0,
            scale: 0.88,
            y: 26,
            duration: 1.1,
            ease: 'power3.out',
          },
          0.5
        );
      }

      if (refs.model3DInnerRef.current) {
        tl.from(
          refs.model3DInnerRef.current,
          {
            rotateY: -7,
            rotateX: 4,
            z: -60,
            duration: 1.25,
            ease: 'power3.out',
          },
          0.5
        );
      }

      if (refs.modelShadowRef.current) {
        tl.from(
          refs.modelShadowRef.current,
          {
            opacity: 0,
            scale: 0.9,
            duration: 1.1,
            ease: 'power2.out',
          },
          0.65
        );
      }

      // Stage 4: Left-side Hero typography
      if (refs.timelessRef.current) {
        tl.from(refs.timelessRef.current, { opacity: 0, y: 28, duration: 0.7 }, 0.8);
      }
      if (refs.eleganceRef.current) {
        tl.from(
          refs.eleganceRef.current,
          { opacity: 0, clipPath: 'inset(0 100% 0 0)', duration: 0.9, ease: 'power2.inOut' },
          0.95
        );
      }
      if (refs.sparklesRef.current) {
        tl.from(refs.sparklesRef.current, { opacity: 0, scale: 0.5, duration: 0.5 }, 1.2);
      }
      if (refs.subtitleRef.current) {
        tl.from(refs.subtitleRef.current, { opacity: 0, y: 12, duration: 0.55 }, 1.25);
      }

      // Stage 5: CTA & trust indicators
      if (refs.ctaRef.current) {
        tl.from(refs.ctaRef.current, { opacity: 0, y: 12, scale: 0.97, duration: 0.5 }, 1.45);
      }
      if (refs.trustRef.current) {
        tl.from(
          Array.from(refs.trustRef.current.children),
          { opacity: 0, y: 12, duration: 0.45, stagger: 0.08 },
          1.6
        );
      }

      // Stage 6: Interactive jewellery hotspots on model
      if (refs.hotspotsLayerRef.current) {
        tl.from(
          Array.from(refs.hotspotsLayerRef.current.children),
          { opacity: 0, scale: 0.4, duration: 0.4, stagger: 0.07, ease: 'back.out(1.7)' },
          1.9
        );
      }
    }, root);

    return () => ctx.revert();
    // Run strictly once per page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
