import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface HeroSlideInfo {
  eyebrow: string;
  headlineTop: string;
  headlineScript: string;
  description: string;
  ctaLabel: string;
}

export const HERO_SLIDES: HeroSlideInfo[] = [
  {
    eyebrow: 'THE DIAMOND COLLECTION',
    headlineTop: 'Timeless',
    headlineScript: 'Elegance',
    description: 'Exquisite diamond jewellery for every celebration.',
    ctaLabel: 'Explore Diamond Collection',
  },
  {
    eyebrow: 'BRIDAL HEIRLOOMS',
    headlineTop: 'Radiant',
    headlineScript: 'Grace',
    description: 'Handcrafted floral diamond suites made to be cherished across generations.',
    ctaLabel: 'Explore Bridal Suite',
  },
  {
    eyebrow: 'SIGNATURE SOLITAIRES',
    headlineTop: 'Eternal',
    headlineScript: 'Brilliance',
    description: 'Precision-cut halo rings and drops reflecting timeless artistry.',
    ctaLabel: 'Explore Halo Rings',
  },
  {
    eyebrow: 'BESPOKE ATELIER',
    headlineTop: 'Crafted',
    headlineScript: 'Heritage',
    description: 'Explore every diamond piece worn by our muse by clicking any gold marker.',
    ctaLabel: 'Discover Craftsmanship',
  },
];

interface HeroCarouselControlsProps {
  activeSlide: number;
  totalSlides: number;
  onPrev: () => void;
  onNext: () => void;
  onSelectSlide: (idx: number) => void;
}

export const HeroCarouselControls: React.FC<HeroCarouselControlsProps> = ({
  activeSlide,
  totalSlides,
  onPrev,
  onNext,
  onSelectSlide,
}) => {
  return (
    <>
      {/* Left Arrow */}
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous hero slide"
        className="hidden md:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-[#DFC085]/70 hover:bg-[#C49A55] text-[#FFF9F0] items-center justify-center shadow-sm transition-colors cursor-pointer"
      >
        <ChevronLeft size={18} />
      </button>

      {/* Right Arrow */}
      <button
        type="button"
        onClick={onNext}
        aria-label="Next hero slide"
        className="hidden md:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-[#DFC085]/70 hover:bg-[#C49A55] text-[#FFF9F0] items-center justify-center shadow-sm transition-colors cursor-pointer"
      >
        <ChevronRight size={18} />
      </button>

      {/* Pagination Dots */}
      <div
        className="flex items-center justify-center gap-2 z-30"
        role="tablist"
        aria-label="Hero showcase slides"
      >
        {Array.from({ length: totalSlides }).map((_, idx) => {
          const isActive = idx === activeSlide;
          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Slide ${idx + 1}`}
              onClick={() => onSelectSlide(idx)}
              className={`transition-all duration-300 rounded-full cursor-pointer ${
                isActive
                  ? 'w-2.5 h-2.5 bg-[#800D2B]'
                  : 'w-2 h-2 bg-[#C49A55]/45 hover:bg-[#C49A55]'
              }`}
            />
          );
        })}
      </div>
    </>
  );
};
