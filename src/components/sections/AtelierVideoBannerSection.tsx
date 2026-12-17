import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { ScrollReveal } from '../animations/ScrollReveal';

interface AtelierVideoBannerSectionProps {
  onExploreClick: () => void;
}

export const AtelierVideoBannerSection: React.FC<
  AtelierVideoBannerSectionProps
> = ({ onExploreClick }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(() =>
    typeof window !== 'undefined'
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : true
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!isPlaying) {
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [isPlaying]);

  return (
    <section
      id="atelier-film"
      className="relative w-full min-h-[460px] sm:min-h-[540px] lg:min-h-[600px] flex items-center overflow-hidden border-b border-[#C49A55]/35"
    >
      {/* Full-Bleed Background Video */}
      <video
        ref={videoRef}
        src="/assets/craftsmanship/artisan-craftsmanship.mp4"
        poster="/assets/craftsmanship/craftsmanship.png"
        preload="metadata"
        loop
        muted
        playsInline
        aria-label="Master craftsman setting a diamond in the Lalithaa atelier"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Subtle Linear Gradient (Light on Video Left, Gentle Readability on Right Text) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(90deg, rgba(38, 2, 12, 0.08) 0%, rgba(45, 3, 15, 0.24) 48%, rgba(38, 2, 12, 0.58) 100%)',
        }}
      />

      {/* Right-End Editorial Copy Aligned to Unified Site Container */}
      <div className="relative z-20 w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 flex justify-center lg:justify-end">
        <ScrollReveal
          staggerChildren
          className="w-full max-w-xl lg:w-[48%] text-center lg:text-left flex flex-col items-center lg:items-start"
        >
          <div className="flex items-center justify-center lg:justify-start gap-3.5 mb-3 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
            <span className="font-body text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#DFC085] font-medium">
              BEHIND THE BRILLIANCE
            </span>
            <span className="h-[1px] w-10 sm:w-14 bg-[#C49A55]/90" />
          </div>

          <h2 className="leading-[1.02] text-[#FFF9F0] drop-shadow-[0_3px_12px_rgba(0,0,0,0.7)]">
            <span className="font-display text-[2.45rem] sm:text-[3.4rem] lg:text-[4rem] font-semibold">
              Handcrafted for{' '}
            </span>
            <span className="font-script text-[3.1rem] sm:text-[4.2rem] lg:text-[4.85rem] text-[#DFC085] font-normal">
              Generations
            </span>
          </h2>

          <p className="mt-4 text-[14.5px] sm:text-[16px] text-[#FAF3E8] leading-[1.75] max-w-lg drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
            Every facet, prong, and floral gallery is shaped by seasoned karigars — uniting South Indian heritage goldsmithing with enduring diamond brilliance.
          </p>

          <div className="mt-8 flex items-center justify-center lg:justify-start">
            <button
              type="button"
              onClick={onExploreClick}
              className="px-7 py-3 rounded-full bg-[#FFF9F0] hover:bg-[#DFC085] text-[#490619] border border-[#C49A55] text-xs sm:text-[13.5px] font-medium uppercase tracking-[0.16em] inline-flex items-center gap-2.5 transition-colors shadow-lg cursor-pointer"
            >
              <span>Explore Diamond Collection</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </ScrollReveal>
      </div>

      {/* Background Video Playback Toggle (Bottom Left to keep Right End clear) */}
      <button
        type="button"
        onClick={() => setIsPlaying((prev) => !prev)}
        aria-label={isPlaying ? 'Pause background video' : 'Play background video'}
        className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 z-30 w-10 h-10 rounded-full bg-[#2D030F]/85 border border-[#C49A55]/75 text-[#FFF9F0] hover:bg-[#800D2B] flex items-center justify-center transition-colors shadow-md cursor-pointer"
      >
        {isPlaying ? <Pause size={15} /> : <Play size={15} />}
      </button>
    </section>
  );
};
