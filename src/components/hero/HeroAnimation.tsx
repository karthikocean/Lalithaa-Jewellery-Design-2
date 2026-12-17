import React from 'react';
import { GoldDustField } from '../animations/GoldSparkle';

interface HeroAnimationProps {
  maroonSplashRef: React.RefObject<HTMLImageElement | null>;
  roseSplashRef: React.RefObject<HTMLImageElement | null>;
  goldSplashRef: React.RefObject<HTMLImageElement | null>;
}

export const HeroAnimation: React.FC<HeroAnimationProps> = ({
  maroonSplashRef,
  roseSplashRef,
  goldSplashRef,
}) => {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Warm Gold watercolor glow behind girl's back shoulder */}
      <img
        ref={goldSplashRef}
        src="/assets/textures/watercolor-gold.png"
        alt=""
        className="watercolor-layer watercolor-splash-drift-slow absolute left-[33%] -translate-x-1/2 top-[22%] w-[260px] sm:w-[340px] lg:w-[420px] opacity-72"
      />

      {/* Dusty Rose watercolor wash directly behind girl's back & hair bun */}
      <img
        ref={roseSplashRef}
        src="/assets/textures/watercolor-rose.png"
        alt=""
        className="watercolor-layer watercolor-splash-drift absolute left-[38%] -translate-x-1/2 top-[-4%] w-[390px] sm:w-[530px] lg:w-[650px] opacity-90"
      />

      {/* Deep Burgundy watercolor wash centered behind girl's back & neck */}
      <img
        ref={maroonSplashRef}
        src="/assets/textures/watercolor-maroon.png"
        alt=""
        className="watercolor-layer watercolor-splash-drift absolute left-[41%] -translate-x-1/2 top-[8%] w-[350px] sm:w-[460px] lg:w-[560px] opacity-85"
      />

      {/* Subtle gold dust particles */}
      <GoldDustField count={7} />
    </div>
  );
};
