import React from 'react';

interface DecorativeProps {
  className?: string;
}

export const GoldBotanicalLeaves: React.FC<DecorativeProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 180 180"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M14 166C48 124 88 86 146 34"
      stroke="#C49A55"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
    <path
      d="M44 132C32 106 38 78 62 66C66 94 60 116 44 132Z"
      stroke="#C49A55"
      strokeWidth="1.05"
    />
    <path
      d="M44 132C66 138 92 128 106 106C82 100 60 112 44 132Z"
      stroke="#C49A55"
      strokeWidth="1.05"
    />
    <path
      d="M78 98C70 74 78 48 100 38C104 62 96 82 78 98Z"
      stroke="#C49A55"
      strokeWidth="1.05"
    />
    <path
      d="M78 98C102 104 128 92 140 72C116 68 94 78 78 98Z"
      stroke="#C49A55"
      strokeWidth="1.05"
    />
    <path
      d="M114 64C112 44 122 26 144 18C144 38 134 54 114 64Z"
      stroke="#C49A55"
      strokeWidth="1.05"
    />
    <path
      d="M114 64C134 66 154 56 164 40C144 38 128 48 114 64Z"
      stroke="#C49A55"
      strokeWidth="1.05"
    />
  </svg>
);

export const GoldDiamondOutline: React.FC<DecorativeProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 220 170"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    {/* Outer diamond contour */}
    <polygon
      points="46,24 174,24 206,66 110,156 14,66"
      stroke="#C49A55"
      strokeWidth="1.25"
      strokeLinejoin="round"
    />
    {/* Girdle line */}
    <line x1="14" y1="66" x2="206" y2="66" stroke="#C49A55" strokeWidth="1.15" />
    {/* Crown table */}
    <polygon
      points="74,24 146,24 166,66 54,66"
      stroke="#C49A55"
      strokeWidth="0.95"
    />
    {/* Crown & pavilion facets */}
    <polyline
      points="46,24 54,66 110,156 166,66 174,24"
      stroke="#C49A55"
      strokeWidth="0.95"
    />
    <polyline
      points="74,24 84,66 110,156 136,66 146,24"
      stroke="#C49A55"
      strokeWidth="0.95"
    />
    <line x1="110" y1="24" x2="110" y2="156" stroke="#C49A55" strokeWidth="0.85" strokeDasharray="3 3" />
    <line x1="54" y1="66" x2="74" y2="24" stroke="#C49A55" strokeWidth="0.8" />
    <line x1="166" y1="66" x2="146" y2="24" stroke="#C49A55" strokeWidth="0.8" />
  </svg>
);
