import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Award, Gem, Pause, Play, Sparkles, X } from 'lucide-react';
import { ScrollReveal } from '../animations/ScrollReveal';
import { GoldDiamondOutline } from '../decorations/GoldBotanicals';

gsap.registerPlugin(ScrollTrigger);

interface CraftsmanshipSectionProps {
  onEnquireClick: () => void;
}

const ATELIER_PILLARS = [
  { icon: Gem, title: 'Hand-Matched Stones', desc: 'Selected for natural fire & symmetry' },
  { icon: Sparkles, title: 'Precision Micro-Pavé', desc: 'Individually seated under magnification' },
  { icon: Award, title: 'Heirloom Finish', desc: 'Polished inside and out for lasting comfort' },
];

export const CraftsmanshipSection: React.FC<CraftsmanshipSectionProps> = ({
  onEnquireClick,
}) => {
  const [craftModalOpen, setCraftModalOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(() =>
    typeof window !== 'undefined'
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : true
  );
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const diamondRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    const imgWrap = imageWrapRef.current;
    const diamond = diamondRef.current;
    if (!imgWrap || !diamond) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from(imgWrap, {
        opacity: 0,
        x: -36,
        scale: 0.96,
        duration: 0.95,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: imgWrap,
          start: 'top 84%',
          once: true,
        },
      });

      const paths = diamond.querySelectorAll('polygon, line, polyline');
      paths.forEach((p) => {
        const len = (p as SVGGeometryElement).getTotalLength?.() || 300;
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });

      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 1.5,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: diamond,
          start: 'top 88%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleVideoPlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <section
      id="craftsmanship"
      ref={sectionRef}
      className="relative overflow-hidden paper-surface-alt border-b border-[#C49A55]/25"
    >
      {/* Subtle Animated Gold Diamond Geometry Watermark */}
      <div
        ref={diamondRef}
        className="hidden sm:block absolute right-8 lg:right-16 bottom-6 w-36 lg:w-44 z-0 pointer-events-none opacity-40"
      >
        <GoldDiamondOutline />
      </div>

      {/* Full-Width Unboxed Split Layout (50/50 Balanced Grid) */}
      <div className="relative z-10 w-full flex flex-col lg:flex-row items-stretch lg:min-h-[540px] xl:min-h-[600px]">
        {/* LEFT: Edge-to-Edge Artisan Video (Crisp, Zero Shade/Overlay) */}
        <div
          ref={imageWrapRef}
          className="w-full lg:w-1/2 h-[320px] sm:h-[400px] lg:h-auto relative shrink-0 overflow-hidden"
        >
          <video
            ref={videoRef}
            src="/assets/craftsmanship/artisan-craftsmanship.mp4"
            poster="/assets/craftsmanship/craftsmanship.png"
            preload="metadata"
            loop
            muted
            playsInline
            aria-label="Master artisan adjusting and setting a diamond on fine jewellery"
            className="w-full h-full object-cover object-center"
          />

          <button
            type="button"
            onClick={toggleVideoPlayback}
            aria-label={isPlaying ? 'Pause craftsmanship video' : 'Play craftsmanship video'}
            className="absolute bottom-5 left-5 sm:bottom-7 sm:left-7 z-30 w-10 h-10 rounded-full bg-[#490619]/75 border border-[#C49A55]/75 text-[#FFF9F0] hover:bg-[#800D2B] flex items-center justify-center transition-colors shadow-md cursor-pointer"
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>
        </div>

        {/* RIGHT: Editorial Craftsmanship Story & Theme-Blended Pillars */}
        <div className="w-full lg:w-1/2 flex items-center px-5 sm:px-8 lg:px-12 xl:px-16 py-10 sm:py-14 lg:py-16">
          <ScrollReveal staggerChildren className="w-full max-w-xl">
            <div className="flex items-center gap-4 mb-2.5">
              <span className="font-body text-[11.5px] tracking-[0.22em] uppercase text-[#490619] font-medium whitespace-nowrap">
                OUR CRAFTSMANSHIP
              </span>
              <span className="h-[1px] w-28 sm:w-40 bg-[#C49A55]/75" />
            </div>

            <h2 className="leading-tight mb-3">
              <span className="font-display text-[2.45rem] sm:text-[3.1rem] font-semibold text-[#490619]">
                Artistry in{' '}
              </span>
              <span className="font-script text-[3rem] sm:text-[3.75rem] text-[#800D2B] font-normal">
                Every Detail
              </span>
            </h2>

            <p className="text-[14.5px] sm:text-[15.5px] text-[#211817]/90 leading-[1.75] max-w-[490px]">
              Where traditional craftsmanship meets modern precision, creating jewellery
              that tells a lasting story.
            </p>

            {/* 3 Craftsmanship Pillars Blended Seamlessly Into Paper Theme */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {ATELIER_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="pt-3.5 border-t border-[#C49A55]/45"
                  >
                    <Icon size={18} strokeWidth={1.5} className="text-[#800D2B] mb-2" />
                    <h3 className="font-display text-base font-semibold text-[#490619] leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-[11.5px] text-[#5A4A46] leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => setCraftModalOpen(true)}
                className="btn-burgundy rounded-full px-7 py-2.5 text-[13.5px] font-medium inline-flex items-center gap-2.5 cursor-pointer"
              >
                <span>Discover Our Craftsmanship</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* Craftsmanship Detail Modal */}
      {craftModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#211817]/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="craft-modal-title"
          onClick={() => setCraftModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFF9F0] border border-[#C49A55]/70 max-w-xl w-full p-6 sm:p-8 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setCraftModalOpen(false)}
              aria-label="Close craftsmanship dialog"
              className="absolute top-4 right-4 text-[#5A4A46] hover:text-[#800D2B] cursor-pointer"
            >
              <X size={20} />
            </button>
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#800D2B] font-medium">
              ATELIER PROCESS
            </span>
            <h4
              id="craft-modal-title"
              className="font-display text-3xl font-semibold text-[#490619] mt-1"
            >
              Artistry in Every Detail
            </h4>
            <div className="gold-rule my-4" />
            <div className="space-y-3 text-sm text-[#211817]/90 leading-relaxed">
              <p>
                <strong>1. Bespoke Sketching:</strong> Each floral vine and halo setting
                begins as an editorial hand illustration balancing proportion and drape.
              </p>
              <p>
                <strong>2. Precision Stone Matching:</strong> Diamonds are paired by
                symmetry and light-return so every petal cluster sparkles harmoniously.
              </p>
              <p>
                <strong>3. Master Hand-Setting:</strong> Experienced karigars seat and
                burnish each prong by hand under magnification for heirloom durability.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => {
                  setCraftModalOpen(false);
                  onEnquireClick();
                }}
                className="btn-burgundy rounded-full px-6 py-2.5 text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Commission a Custom Piece</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
