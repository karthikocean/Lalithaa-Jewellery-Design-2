import React, { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface WatercolorRevealProps {
  children: React.ReactNode;
  className?: string;
  showMaroonSplash?: boolean;
  showRoseSplash?: boolean;
  showGoldSplash?: boolean;
  delay?: number;
  duration?: number;
  triggerOnScroll?: boolean;
  splashScale?: number;
}

export const WatercolorReveal: React.FC<WatercolorRevealProps> = ({
  children,
  className = '',
  showMaroonSplash = true,
  showRoseSplash = false,
  showGoldSplash = false,
  delay = 0,
  duration = 1.15,
  triggerOnScroll = true,
  splashScale = 1,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const maroonRef = useRef<HTMLImageElement>(null);
  const roseRef = useRef<HTMLImageElement>(null);
  const goldRef = useRef<HTMLImageElement>(null);
  const rawId = useId();
  const filterId = `wc-displace-${rawId.replace(/:/g, '')}`;

  useEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        delay,
        ...(triggerOnScroll
          ? {
              scrollTrigger: {
                trigger: container,
                start: 'top 85%',
                once: true,
              },
            }
          : {}),
      });

      const splashes = [maroonRef.current, roseRef.current, goldRef.current].filter(Boolean);
      if (splashes.length > 0) {
        tl.from(
          splashes,
          {
            opacity: 0,
            scale: splashScale * 0.78,
            duration: duration * 0.8,
            stagger: 0.1,
            ease: 'power3.out',
          },
          0
        );
      }

      tl.from(
        content,
        {
          clipPath: 'circle(18% at 50% 50%)',
          opacity: 0,
          scale: 0.96,
          duration,
          ease: 'power2.out',
        },
        0.12
      );
    }, containerRef);

    return () => ctx.revert();
  }, [delay, duration, splashScale, triggerOnScroll]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id={filterId} x="-12%" y="-12%" width="124%" height="124%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.024"
              numOctaves="3"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="8"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {showMaroonSplash && (
        <img
          ref={maroonRef}
          src="/assets/textures/watercolor-maroon.png"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="watercolor-layer absolute -inset-4 w-[108%] h-[108%] object-contain pointer-events-none select-none opacity-90"
          style={{ filter: `url(#${filterId})` }}
        />
      )}

      {showRoseSplash && (
        <img
          ref={roseRef}
          src="/assets/textures/watercolor-rose.png"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="watercolor-layer absolute -inset-6 w-[112%] h-[112%] object-contain pointer-events-none select-none opacity-85"
        />
      )}

      {showGoldSplash && (
        <img
          ref={goldRef}
          src="/assets/textures/watercolor-gold.png"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="watercolor-layer absolute -inset-4 w-[108%] h-[108%] object-contain pointer-events-none select-none opacity-80"
        />
      )}

      <div ref={contentRef} className="relative z-10 will-change-[clip-path,transform,opacity]">
        {children}
      </div>
    </div>
  );
};
