import React from 'react';

interface BrandLoaderProps {
  fullscreen?: boolean;
  label?: string;
}

export const BrandLoader: React.FC<BrandLoaderProps> = ({
  fullscreen = false,
  label = 'Curating Timeless Brilliance',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        fullscreen
          ? 'fixed inset-0 z-50 bg-[#FAF5EB] flex flex-col items-center justify-center px-6'
          : 'min-h-[65vh] w-full bg-[#FAF5EB] flex flex-col items-center justify-center px-6 py-16'
      }
    >
      {/* Animated Champagne Gold & Burgundy Lotus Emblem */}
      <div className="relative w-16 h-16 flex items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-[#C9A46A]/35" />
        <span className="absolute inset-0 rounded-full border-t-2 border-r border-[#740D2B] animate-spin" />
        <svg
          width="30"
          height="18"
          viewBox="0 0 64 32"
          fill="none"
          aria-hidden="true"
        >
          <path d="M32 3C28.2 10.5 28 18.5 32 25.5C36 18.5 35.8 10.5 32 3Z" fill="#740D2B" />
          <path d="M31 25.5C24 22 20 14.5 21.5 7.5C26.5 10.2 29.5 16.5 31 25.5Z" fill="#C9A46A" />
          <path d="M33 25.5C40 22 44 14.5 42.5 7.5C37.5 10.2 34.5 16.5 33 25.5Z" fill="#C9A46A" />
        </svg>
      </div>

      <p className="mt-4 font-display text-xl sm:text-2xl font-semibold text-[#490619] tracking-wide">
        Lalithaa <span className="font-serif-italic italic text-[#740D2B] font-normal">Jewellery</span>
      </p>
      <p className="mt-1.5 text-[10.5px] uppercase tracking-[0.28em] text-[#740D2B]/80">
        {label}
      </p>
    </div>
  );
};
