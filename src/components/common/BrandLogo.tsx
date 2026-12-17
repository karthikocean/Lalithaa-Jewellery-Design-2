import React from 'react';

interface BrandLogoProps {
  variant?: 'burgundy' | 'ivory';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'burgundy',
  className = '',
}) => {
  const isIvory = variant === 'ivory';
  const primaryColor = isIvory ? '#FFF9F0' : '#65051F';
  const accentColor = isIvory ? '#E4C488' : '#800D2B';

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      {/* Lotus Emblem */}
      <svg
        width="44"
        height="22"
        viewBox="0 0 64 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="mb-0.5"
      >
        {/* Center petal */}
        <path
          d="M32 3C28.2 10.5 28 18.5 32 25.5C36 18.5 35.8 10.5 32 3Z"
          stroke={primaryColor}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Inner left & right petals */}
        <path
          d="M31.5 25.5C24.5 22 20.5 14.5 21.8 7.5C26.8 10.2 29.8 16.5 31.5 25.5Z"
          stroke={primaryColor}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M32.5 25.5C39.5 22 43.5 14.5 42.2 7.5C37.2 10.2 34.2 16.5 32.5 25.5Z"
          stroke={primaryColor}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Outer left & right petals */}
        <path
          d="M30.5 26C21 25.5 14 20.5 12.2 14.5C18.2 15.2 24.5 19.2 30.5 26Z"
          stroke={accentColor}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M33.5 26C43 25.5 50 20.5 51.8 14.5C45.8 15.2 39.5 19.2 33.5 26Z"
          stroke={accentColor}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* Base flourish */}
        <path
          d="M17 28.5C24 27 40 27 47 28.5"
          stroke="#C49A55"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>

      {/* Wordmark */}
      <div className="relative leading-none flex items-start">
        <span
          className="font-serif-italic italic font-semibold tracking-tight text-[1.65rem] sm:text-[1.85rem]"
          style={{ color: primaryColor }}
        >
          Lalithaa
        </span>
        <span
          className="text-[0.55rem] font-body font-medium ml-0.5 mt-1"
          style={{ color: primaryColor }}
        >
          ®
        </span>
      </div>
      <span
        className="font-display text-[0.62rem] tracking-[0.34em] uppercase mt-0.5 font-semibold"
        style={{ color: isIvory ? '#E8CFA0' : '#490619' }}
      >
        JEWELLERY
      </span>
    </div>
  );
};
