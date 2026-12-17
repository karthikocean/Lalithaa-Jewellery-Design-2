import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { Pause, Play } from 'lucide-react';

interface WearingItem {
  id: 'ring' | 'earrings' | 'bangles' | 'necklace' | 'bracelet';
  label: string;
  description: string;
  stylingNote: string;
  image: string;
  video: string;
}

const WEARING_ITEMS: WearingItem[] = [
  {
    id: 'ring',
    label: 'Diamond solitaire ring',
    description:
      'A luminous round-cut diamond centerpiece held in four sculpted white-gold prongs above a slender micro-pavé diamond band.',
    stylingNote:
      'Designed to catch natural daylight from every angle for engagements, anniversaries, and timeless daily grace.',
    image: '/assets/Wearings/diamond-ring.png',
    video: '/assets/Wearings/diamond-ring.mp4',
  },
  {
    id: 'earrings',
    label: 'Diamond and pearl jhumka earrings',
    description:
      'Blossom-shaped diamond studs suspending intricately latticed rose-gold jhumka domes finished with cascading pearl drops.',
    stylingNote:
      'Balances heritage temple silhouette with airy filigree lightness for festive celebrations and weddings.',
    image: '/assets/Wearings/earings.png',
    video: '/assets/Wearings/earings.mp4',
  },
  {
    id: 'bangles',
    label: 'Filigree diamond gold bangles',
    description:
      'A pair of richly carved yellow-gold kadas woven with diamond floral blossoms, vine scrollwork, and twin pavé edges.',
    stylingNote:
      'Crafted to frame the wrist with sculptural heirloom depth, worn solo or stacked beside bridal silks.',
    image: '/assets/Wearings/Bangles.png',
    video: '/assets/Wearings/Bangles.mp4',
  },
  {
    id: 'necklace',
    label: 'Emerald and diamond floral necklace',
    description:
      'Sweeping gold floral vines set with marquise and brilliant diamonds, accented by luminous pear-cut emerald teardrop drops.',
    stylingNote:
      'Articulated collar contour rests effortlessly along the neckline as a regal bridal focal piece.',
    image: encodeURI('/assets/Wearings/Necklace (2).png'),
    video: '/assets/Wearings/Necklace.mp4',
  },
  {
    id: 'bracelet',
    label: 'Diamond tennis bracelet',
    description:
      'A continuous line of individually seated round brilliant diamonds linked in polished white gold with a precision box clasp.',
    stylingNote:
      'Supple articulation drapes smoothly over the wrist for effortless brilliance from morning to evening.',
    image: '/assets/Wearings/bracelet.png',
    video: '/assets/Wearings/bracelet.mp4',
  },
];

interface WearingExperienceSectionProps {
  onEnquireItem?: (title: string) => void;
}

interface WearingFullScreenSlideProps {
  item: WearingItem;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  isPlaying: boolean;
  onTogglePlay: (videoEl: HTMLVideoElement | null) => void;
}

const WearingFullScreenSlide: React.FC<WearingFullScreenSlideProps> = ({
  item,
  index,
  total,
  scrollYProgress,
  isPlaying,
  onTogglePlay,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (!isPlaying) {
      v.pause();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(v);
    return () => observer.disconnect();
  }, [isPlaying]);

  // Subtle receding depth on the pinned screen as the next screen glides up over it
  const step = 1 / total;
  const start = index * step;
  const end = Math.min((index + 1) * step, 1);

  const scale = useTransform(
    scrollYProgress,
    [start, end],
    index < total - 1 ? [1, 0.95] : [1, 1]
  );
  const veilOpacity = useTransform(
    scrollYProgress,
    [start, end],
    index < total - 1 ? [0, 0.22] : [0, 0]
  );

  const surfaceClass = index % 2 === 0 ? 'paper-surface-alt' : 'paper-surface';

  return (
    <div
      className={`sticky top-0 h-screen min-h-[640px] w-full ${surfaceClass} border-t border-[#C49A55]/25 shadow-[0_-18px_48px_-16px_rgba(73,6,25,0.22)] flex flex-col`}
      style={{ zIndex: 10 + index }}
    >
      <motion.div
        style={{ scale }}
        className="relative w-full h-full flex flex-col lg:flex-row items-stretch pt-[76px] origin-center will-change-transform"
      >
        {/* LEFT CONTENT BLENDED INTO THEME PAPER BACKGROUND (FITS CLEANLY INSIDE CONTAINER) */}
        <div className="w-full lg:w-[52%] min-w-0 flex-1 flex flex-col justify-between px-5 sm:px-8 lg:pl-12 xl:pl-16 lg:pr-6 py-6 sm:py-8 lg:py-10">
          {/* Top Heading & Slide Number */}
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
            <h2 className="leading-[0.94] text-center sm:text-left">
              <span className="font-display text-[2.35rem] sm:text-[3.15rem] xl:text-[3.9rem] font-semibold text-[#490619] tracking-tight">
                Experience the{' '}
              </span>
              <span className="font-script text-[2.95rem] sm:text-[3.9rem] xl:text-[4.65rem] text-[#800D2B] font-normal">
                Grace
              </span>
            </h2>

            <span className="hidden sm:inline-block font-body text-xs tracking-[0.26em] text-[#800D2B]/80 font-semibold shrink-0">
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>

          {/* Center Jewel Visual & Description (Zero Product Name, Responsive Fit) */}
          <div className="my-auto py-3 flex flex-col sm:flex-row items-center gap-5 sm:gap-6 lg:gap-7">
            <div className="w-36 sm:w-44 lg:w-48 xl:w-56 h-36 sm:h-44 lg:h-48 xl:h-56 shrink-0 flex items-center justify-center">
              <img
                src={item.image}
                alt={item.label}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className="max-h-full max-w-full object-contain drop-shadow-[0_18px_30px_rgba(73,6,25,0.22)]"
              />
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left max-w-[400px]">
              <p className="text-[14.5px] sm:text-[16px] xl:text-[17px] text-[#211817]/95 leading-relaxed">
                {item.description}
              </p>
              <div className="gold-rule my-4 max-w-[140px] mx-auto sm:mx-0" />
              <p className="text-[13.5px] sm:text-[15px] text-[#490619]/85 italic font-serif-italic leading-relaxed">
                {item.stylingNote}
              </p>
            </div>
          </div>

          {/* Bottom Scroll Cue */}
          <div className="hidden lg:flex items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-[#800D2B]/75 font-medium">
            <span className="h-[1px] w-10 bg-[#C49A55]" />
            <span>
              {index < total - 1
                ? 'Scroll to reveal next creation'
                : 'Continue to signature showcase'}
            </span>
          </div>
        </div>

        {/* RIGHT FULL-HEIGHT VIDEO SEAMLESSLY MERGED INTO SCREEN THEME */}
        <div className="w-full lg:w-[48%] h-[36vh] sm:h-[40vh] lg:h-full relative shrink-0 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_100%)] lg:[mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.88)_18%,black_32%,black_100%)]">
          <video
            ref={videoRef}
            src={item.video}
            poster={item.image}
            preload="metadata"
            loop
            muted
            playsInline
            aria-label={`${item.label} video`}
            className="w-full h-full object-cover"
          />

          <button
            type="button"
            onClick={() => onTogglePlay(videoRef.current)}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            className="absolute bottom-5 right-5 z-20 w-10 h-10 rounded-full bg-[#490619]/75 backdrop-blur-sm border border-[#C49A55]/75 text-[#FFF9F0] hover:bg-[#800D2B] flex items-center justify-center transition-colors shadow-md cursor-pointer"
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
          </button>
        </div>
      </motion.div>

      {/* Gentle warm veil as next screen glides over */}
      <motion.div
        style={{ opacity: veilOpacity }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#2D030F]"
      />
    </div>
  );
};

export const WearingExperienceSection: React.FC<
  WearingExperienceSectionProps
> = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isPlaying, setIsPlaying] = useState(() =>
    typeof window !== 'undefined'
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : true
  );

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const handleTogglePlay = (videoEl: HTMLVideoElement | null) => {
    if (!videoEl) return;
    if (videoEl.paused) {
      void videoEl.play();
      setIsPlaying(true);
    } else {
      videoEl.pause();
      setIsPlaying(false);
    }
  };

  return (
    <section
      id="wearings"
      ref={sectionRef}
      className="relative w-full overflow-x-clip border-b border-[#C49A55]/25 pb-[28vh]"
    >
      {WEARING_ITEMS.map((item, idx) => (
        <WearingFullScreenSlide
          key={item.id}
          item={item}
          index={idx}
          total={WEARING_ITEMS.length}
          scrollYProgress={scrollYProgress}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
        />
      ))}
    </section>
  );
};
