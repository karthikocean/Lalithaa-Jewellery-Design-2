import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  JEWELLERY_CATEGORIES,
  type JewelleryCategorySlug,
} from '../../data/jewellery';
import { GoldSparkle } from '../animations/GoldSparkle';

interface CategoriesSectionProps {
  onSelectCategory: (category: JewelleryCategorySlug) => void;
}

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  onSelectCategory,
}) => {
  // Center Necklaces (index 2) by default so 2 cards fan out cleanly on each side
  const [activeIndex, setActiveIndex] = useState(2);
  const total = JEWELLERY_CATEGORIES.length;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const getCircularOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff; // -2, -1, 0, +1, +2
  };

  return (
    <section
      id="categories"
      className="relative overflow-hidden paper-surface py-16 sm:py-22 border-b border-[#C49A55]/25"
    >
      {/* Subtle Heritage Watermark Silhouettes */}
      <img
        src="/assets/hero/heritage-building.png"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none select-none hidden md:block absolute -left-16 top-4 w-[280px] lg:w-[340px] opacity-[0.06] mix-blend-multiply"
      />
      <img
        src="/assets/hero/heritage-building.png"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none select-none hidden md:block absolute -right-16 top-4 w-[280px] lg:w-[340px] opacity-[0.06] mix-blend-multiply scale-x-[-1]"
      />

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Centered Header with Gold Lotus Divider */}
        <div className="text-center mb-10 sm:mb-12">
          <h2 className="font-display text-[2.55rem] sm:text-[3.35rem] font-semibold text-[#490619] leading-none tracking-wide">
            Categories
          </h2>

          <div className="mt-3 flex items-center justify-center gap-3 max-w-[260px] mx-auto">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#C49A55]" />
            <svg
              width="24"
              height="14"
              viewBox="0 0 64 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M32 3C28.2 10.5 28 18.5 32 25.5C36 18.5 35.8 10.5 32 3Z"
                fill="#C49A55"
              />
              <path
                d="M31 25.5C24 22 20 14.5 21.5 7.5C26.5 10.2 29.5 16.5 31 25.5Z"
                fill="#C49A55"
                opacity="0.85"
              />
              <path
                d="M33 25.5C40 22 44 14.5 42.5 7.5C37.5 10.2 34.5 16.5 33 25.5Z"
                fill="#C49A55"
                opacity="0.85"
              />
              <path
                d="M30 26C20.5 25.5 13.5 20.5 11.8 14.5C17.8 15.2 24 19.2 30 26Z"
                fill="#C49A55"
                opacity="0.7"
              />
              <path
                d="M34 26C43.5 25.5 50.5 20.5 52.2 14.5C46.2 15.2 40 19.2 34 26Z"
                fill="#C49A55"
                opacity="0.7"
              />
            </svg>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#C49A55]" />
          </div>
        </div>

        {/* Wide Stepped Center-Elevated Overlapping Card Carousel */}
        <div className="relative flex items-center justify-center min-h-[470px] sm:min-h-[530px]">
          {/* Left Navigation Arrow */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous category"
            className="absolute left-1 sm:left-4 lg:left-6 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FFF9F0]/95 border border-[#C49A55]/75 hover:bg-[#800D2B] hover:text-[#FFF9F0] hover:border-[#800D2B] text-[#490619] flex items-center justify-center transition-colors cursor-pointer shadow-md"
          >
            <ChevronLeft size={19} />
          </button>

          {/* Right Navigation Arrow */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next category"
            className="absolute right-1 sm:right-4 lg:right-6 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FFF9F0]/95 border border-[#C49A55]/75 hover:bg-[#800D2B] hover:text-[#FFF9F0] hover:border-[#800D2B] text-[#490619] flex items-center justify-center transition-colors cursor-pointer shadow-md"
          >
            <ChevronRight size={19} />
          </button>

          {/* Stepped Overlapping Stage (Contained cleanly within container bounds) */}
          <div className="relative w-full max-w-[1280px] h-[460px] sm:h-[520px] flex items-center justify-center overflow-hidden">
            {JEWELLERY_CATEGORIES.map((category, index) => {
              const offset = getCircularOffset(index);
              const absOffset = Math.abs(offset);
              const isCenter = offset === 0;

              // Flat stepped deck positioning matching the reference image
              const translateXPercent = offset * 54;
              const translateYPx = isCenter ? -16 : absOffset === 1 ? 22 : 48;
              const scale = isCenter ? 1 : absOffset === 1 ? 0.87 : 0.74;
              const zIndex = 30 - absOffset * 10;
              const opacity = isCenter ? 1 : absOffset === 1 ? 0.96 : 0.86;

              return (
                <div
                  key={category.id}
                  onClick={() => {
                    if (isCenter) {
                      onSelectCategory(category.id);
                    } else {
                      setActiveIndex(index);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isCenter) {
                        onSelectCategory(category.id);
                      } else {
                        setActiveIndex(index);
                      }
                    }
                  }}
                  aria-label={
                    isCenter
                      ? `Explore ${category.title} collection`
                      : `Bring ${category.title} to center`
                  }
                  style={{
                    transform: `translate3d(${translateXPercent}%, ${translateYPx}px, 0) scale(${scale})`,
                    zIndex,
                    opacity,
                    background: isCenter
                      ? 'linear-gradient(168deg, #7A0C2A 0%, #58061C 58%, #3F0314 100%)'
                      : 'linear-gradient(168deg, #680923 0%, #4E0519 62%, #390312 100%)',
                  }}
                  className={`group absolute w-[265px] sm:w-[330px] md:w-[365px] lg:w-[400px] h-[420px] sm:h-[475px] rounded-2xl flex flex-col justify-between p-6 sm:p-7 cursor-pointer transition-all duration-500 ease-out select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] ${
                    isCenter
                      ? 'border border-[#C49A55] shadow-[0_32px_68px_-20px_rgba(45,4,16,0.62)]'
                      : 'border border-[#C49A55]/45 shadow-[0_20px_44px_-22px_rgba(45,4,16,0.5)] hover:border-[#C49A55]/80'
                  } ${absOffset === 2 ? 'hidden sm:flex' : 'flex'}`}
                >
                  {/* Soft Radial Champagne Glow + Large Diamond Jewellery Image */}
                  <div className="relative flex-1 flex items-center justify-center overflow-hidden">
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute w-56 h-56 rounded-full blur-2xl transition-opacity duration-500 ${
                        isCenter ? 'bg-[#FFF9F0]/18 opacity-100' : 'bg-[#FFF9F0]/10 opacity-75'
                      }`}
                    />

                    {isCenter && (
                      <>
                        <GoldSparkle
                          size={16}
                          delay={0.2}
                          className="absolute top-2 right-3 opacity-85"
                        />
                        <GoldSparkle
                          size={12}
                          delay={1.0}
                          className="absolute bottom-3 left-3 opacity-70"
                        />
                      </>
                    )}

                    <img
                      src={category.image}
                      alt={category.title}
                      loading="lazy"
                      className="relative z-10 w-[90%] h-[230px] sm:h-[265px] object-contain transition-transform duration-500 group-hover:scale-106 drop-shadow-[0_16px_26px_rgba(20,2,8,0.48)]"
                    />
                  </div>

                  {/* Card Footer Copy & Circular Gold Arrow */}
                  <div className="pt-3 text-center flex flex-col items-center border-t border-[#C49A55]/25">
                    <h3 className="font-display text-[1.75rem] sm:text-[2rem] font-medium text-[#FFF9F0] tracking-wide leading-tight">
                      {category.title}
                    </h3>
                    <p className="mt-1 text-[12.5px] text-[#F8F1E7]/85 font-light leading-relaxed max-w-[260px] min-h-[34px]">
                      {category.subtitle}
                    </p>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCategory(category.id);
                      }}
                      aria-label={`Open ${category.title} collection`}
                      className={`mt-2.5 w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 cursor-pointer ${
                        isCenter
                          ? 'border-[#C49A55] text-[#DFC085] group-hover:bg-[#C49A55] group-hover:text-[#490619]'
                          : 'border-[#C49A55]/55 text-[#DFC085]/85 hover:border-[#C49A55] hover:text-[#FFF9F0]'
                      }`}
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
