import React from 'react';

interface GoldSparkleProps {
  className?: string;
  size?: number;
  delay?: number;
  color?: string;
}

export const GoldSparkle: React.FC<GoldSparkleProps> = ({
  className = '',
  size = 20,
  delay = 0,
  color = '#C49A55',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`animate-sparkle-twinkle pointer-events-none select-none ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <path
        d="M16 1C17.2 10.2 21.8 14.8 31 16C21.8 17.2 17.2 21.8 16 31C14.8 21.8 10.2 17.2 1 16C10.2 14.8 14.8 10.2 16 1Z"
        fill={color}
      />
    </svg>
  );
};

interface GoldDustFieldProps {
  count?: number;
  className?: string;
}

const DUST_PARTICLES = [
  { left: '12%', top: '24%', size: 4, duration: 7.5, delay: 0.4 },
  { left: '28%', top: '68%', size: 3, duration: 9.2, delay: 1.8 },
  { left: '42%', top: '18%', size: 5, duration: 8.4, delay: 0.9 },
  { left: '54%', top: '76%', size: 3, duration: 10.1, delay: 2.3 },
  { left: '66%', top: '34%', size: 4, duration: 8.8, delay: 1.1 },
  { left: '78%', top: '62%', size: 3, duration: 9.5, delay: 3.0 },
  { left: '86%', top: '22%', size: 4, duration: 7.9, delay: 0.6 },
  { left: '34%', top: '46%', size: 3, duration: 10.8, delay: 2.7 },
  { left: '61%', top: '16%', size: 4, duration: 8.1, delay: 1.5 },
  { left: '22%', top: '82%', size: 3, duration: 9.6, delay: 3.4 },
];

export const GoldDustField: React.FC<GoldDustFieldProps> = ({
  count = 8,
  className = '',
}) => {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {DUST_PARTICLES.slice(0, count).map((p, idx) => (
        <span
          key={idx}
          className="absolute rounded-full bg-[#C49A55]/70 shadow-[0_0_8px_rgba(196,154,85,0.65)]"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animation: `dustFloat ${p.duration}s ease-in-out ${p.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
};
