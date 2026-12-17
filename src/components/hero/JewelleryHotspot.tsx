import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { HeroHotspot } from '../../data/hotspots';

interface JewelleryHotspotProps {
  hotspot: HeroHotspot;
  onSelect: (productId: string) => void;
}

export const JewelleryHotspot: React.FC<JewelleryHotspotProps> = ({
  hotspot,
  onSelect,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const tooltipPositionClass = (() => {
    switch (hotspot.tooltipSide) {
      case 'left':
        return 'right-full mr-2.5 top-1/2 -translate-y-1/2';
      case 'right':
        return 'left-full ml-2.5 top-1/2 -translate-y-1/2';
      case 'bottom':
        return 'top-full mt-2.5 left-1/2 -translate-x-1/2';
      case 'top':
      default:
        return 'bottom-full mb-2.5 left-1/2 -translate-x-1/2';
    }
  })();

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 z-30"
      style={{
        left: `${hotspot.xPercent}%`,
        top: `${hotspot.yPercent}%`,
      }}
    >
      <button
        type="button"
        onClick={() => onSelect(hotspot.productId)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        aria-label={`Inspect ${hotspot.label}`}
        className="group relative w-5 h-5 flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#800D2B] focus-visible:ring-offset-1 focus-visible:ring-offset-[#FAF3E8] cursor-pointer"
      >
        {/* Subtle Pulsing Antique-Gold Ring */}
        <span
          className="animate-hotspot-pulse absolute inset-0 rounded-full border border-[#C49A55]/90"
          aria-hidden="true"
        />

        {/* Delicate Gold Indicator */}
        <span
          className="relative w-2.5 h-2.5 rounded-full bg-[#C49A55]/90 border border-[#FFF9F0] shadow-[0_1px_6px_rgba(73,6,25,0.45)] transition-transform duration-300 group-hover:scale-150 group-hover:bg-[#800D2B]"
          aria-hidden="true"
        />
      </button>

      {/* Hover / Focus Tooltip */}
      <div
        role="tooltip"
        className={`pointer-events-none absolute ${tooltipPositionClass} z-40 transition-all duration-200 ${
          isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
      >
        <div className="whitespace-nowrap bg-[#FFF9F0]/95 backdrop-blur-sm border border-[#C49A55]/75 px-3 py-1.5 shadow-[0_10px_25px_-8px_rgba(73,6,25,0.35)] flex items-center gap-1.5">
          <Sparkles size={12} className="text-[#C49A55] shrink-0" />
          <span className="font-display text-[13.5px] font-semibold text-[#490619]">
            {hotspot.label}
          </span>
        </div>
      </div>
    </div>
  );
};
