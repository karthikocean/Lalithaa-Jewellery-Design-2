import React, { useEffect, useRef } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import gsap from 'gsap';
import { ArrowRight, Gem, Gift, Infinity as InfinityIcon, ShieldCheck } from 'lucide-react';
import { useHeroAnimation } from '../../hooks/useHeroAnimation';
import { GoldSparkle } from '../animations/GoldSparkle';
import { GoldBotanicalLeaves } from '../decorations/GoldBotanicals';
import { HeroAnimation } from './HeroAnimation';

interface HeroSectionProps {
  onSelectProductById: (productId: string) => void;
  onExploreClick: () => void;
}

const TRUST_INDICATORS = [
  { icon: Gem, label: 'Certified\nDiamonds' },
  { icon: ShieldCheck, label: 'Assured\nPurity' },
  { icon: InfinityIcon, label: 'Lifetime\nExchange' },
  { icon: Gift, label: 'Elegant\nPackaging' },
];

const HERO_PILL_BANNERS = [
  {
    productId: 'ruby-diamond-floral-necklace',
    src: encodeURI('/assets/hero/Ruby and Diamond Floral Necklace-1.png'),
    alt: 'Ruby and Diamond Floral Necklace',
    aos: 'fade-right',
    delay: 150,
  },
  {
    productId: 'ruby-diamond-floral-earrings',
    src: encodeURI('/assets/hero/Ruby Diamond Floral Drop Earrings-2.png'),
    alt: 'Ruby Diamond Floral Drop Earrings',
    aos: 'fade-left',
    delay: 300,
  },
  {
    productId: 'golden-ruby-flower-ring',
    src: encodeURI('/assets/hero/Golden Ruby Flower Cluster Ring-3.png'),
    alt: 'Golden Ruby Flower Cluster Ring',
    aos: 'fade-right',
    delay: 450,
  },
  {
    productId: 'ruby-diamond-floral-bracelet',
    src: encodeURI('/assets/hero/Ruby and Diamond Floral Bracelet-4.png'),
    alt: 'Ruby and Diamond Floral Bracelet',
    aos: 'fade-left',
    delay: 600,
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSelectProductById,
  onExploreClick,
}) => {
  const rootRef = useRef<HTMLElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const maroonSplashRef = useRef<HTMLImageElement>(null);
  const roseSplashRef = useRef<HTMLImageElement>(null);
  const goldSplashRef = useRef<HTMLImageElement>(null);
  const modelWrapRef = useRef<HTMLDivElement>(null);
  const model3DInnerRef = useRef<HTMLDivElement>(null);
  const modelShadowRef = useRef<HTMLImageElement>(null);
  const timelessRef = useRef<HTMLSpanElement>(null);
  const eleganceRef = useRef<HTMLSpanElement>(null);
  const sparklesRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const trustRef = useRef<HTMLDivElement>(null);
  const hotspotsLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    AOS.init({
      duration: 850,
      easing: 'ease-out-cubic',
      once: true,
      offset: 0,
    });
    AOS.refresh();
  }, []);

  useHeroAnimation({
    rootRef,
    eyebrowRef,
    maroonSplashRef,
    roseSplashRef,
    goldSplashRef,
    modelWrapRef,
    model3DInnerRef,
    modelShadowRef,
    timelessRef,
    eleganceRef,
    sparklesRef,
    subtitleRef,
    ctaRef,
    trustRef,
    hotspotsLayerRef,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    if (model3DInnerRef.current) {
      gsap.to(model3DInnerRef.current, {
        rotateY: nx * 9,
        rotateX: -ny * 6,
        x: nx * 12,
        y: ny * 6,
        duration: 0.55,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    if (modelShadowRef.current) {
      gsap.to(modelShadowRef.current, {
        x: -nx * 16,
        y: -ny * 9,
        duration: 0.6,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    if (roseSplashRef.current) {
      gsap.to(roseSplashRef.current, {
        x: -nx * 14,
        y: -ny * 8,
        duration: 0.8,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    if (maroonSplashRef.current) {
      gsap.to(maroonSplashRef.current, {
        x: -nx * 10,
        y: -ny * 6,
        duration: 0.8,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  };

  const handleMouseLeave = () => {
    if (model3DInnerRef.current) {
      gsap.to(model3DInnerRef.current, {
        rotateY: 0,
        rotateX: 0,
        x: 0,
        y: 0,
        duration: 0.7,
        ease: 'power2.out',
      });
    }
    if (modelShadowRef.current) {
      gsap.to(modelShadowRef.current, {
        x: 0,
        y: 0,
        duration: 0.7,
        ease: 'power2.out',
      });
    }
  };

  return (
    <section
      id="home"
      ref={rootRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden paper-surface border-b border-[#C49A55]/25"
    >
      {/* Watercolor Backdrop Centered Behind Model */}
      <HeroAnimation
        maroonSplashRef={maroonSplashRef}
        roseSplashRef={roseSplashRef}
        goldSplashRef={goldSplashRef}
      />

      {/* Top-Left Botanical Gold Line Art */}
      <GoldBotanicalLeaves className="hidden sm:block absolute left-1 top-8 w-32 lg:w-40 opacity-60 -rotate-12 z-10" />

      {/* Full-Width 3-Zone Plain Hero (Symmetrical Left/Right Gutters) */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 pt-6 sm:pt-8 lg:pt-0 pb-0">
        <div className="relative flex flex-col lg:flex-row items-center lg:items-stretch justify-between gap-6 lg:gap-0 lg:h-[620px] xl:h-[675px]">
          {/* LEFT ZONE: Unboxed Content with Top Gap Below Header */}
          <div className="w-full lg:w-[33%] xl:w-[32%] self-center text-center py-3 lg:pt-16 lg:pb-10 relative z-30 shrink-0">
            {/* Eyebrow */}
            <div
              ref={eyebrowRef}
              className="flex items-center justify-center gap-3 mb-2"
            >
              <span className="h-[1px] w-10 sm:w-14 bg-[#C49A55]/80" />
              <span className="font-body text-xs sm:text-[13px] font-medium tracking-[0.25em] uppercase text-[#490619] leading-[1.45]">
                THE DIAMOND
                <br />
                COLLECTION
              </span>
              <span className="h-[1px] w-10 sm:w-14 bg-[#C49A55]/80" />
            </div>

            {/* Larger Display Heading */}
            <div className="relative inline-block mt-1">
              <div
                ref={sparklesRef}
                className="absolute -right-4 sm:-right-6 top-2 flex items-start gap-1"
              >
                <GoldSparkle size={24} delay={0.1} />
                <GoldSparkle size={14} delay={0.8} className="-mt-2" />
              </div>

              <h1 className="leading-[0.9]">
                <span
                  ref={timelessRef}
                  className="block font-display font-bold text-[3.6rem] sm:text-[4.65rem] xl:text-[5.3rem] text-[#211817] tracking-tight"
                >
                  Timeless
                </span>
                <span
                  ref={eleganceRef}
                  className="block font-script text-[4.2rem] sm:text-[5.35rem] xl:text-[6.1rem] text-[#800D2B] -mt-2 sm:-mt-3 font-normal pr-2"
                >
                  Elegance
                </span>
              </h1>
            </div>

            <p
              ref={subtitleRef}
              className="mt-3 max-w-[330px] sm:max-w-[360px] mx-auto text-[15px] sm:text-[16.5px] text-[#211817]/95 font-normal leading-relaxed"
            >
              Exquisite diamond jewellery for every celebration.
            </p>

            {/* Primary CTA */}
            <div ref={ctaRef} className="mt-6">
              <button
                type="button"
                onClick={onExploreClick}
                className="btn-burgundy rounded-full px-8 py-3 text-[14.5px] sm:text-[15px] font-medium inline-flex items-center gap-2.5 cursor-pointer"
              >
                <span>Explore Diamond Collection</span>
                <ArrowRight size={16} />
              </button>
            </div>

            {/* Trust Indicators */}
            <div
              ref={trustRef}
              className="mt-8 pt-1 grid grid-cols-4 items-start max-w-[440px] mx-auto divide-x divide-[#C49A55]/45"
            >
              {TRUST_INDICATORS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex flex-col items-center px-1 sm:px-2 text-center"
                  >
                    <Icon
                      size={24}
                      strokeWidth={1.35}
                      className="text-[#490619] mb-1.5"
                    />
                    <span className="text-[11px] sm:text-[12px] leading-tight text-[#211817] whitespace-pre-line font-normal">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CENTER ZONE: Large 3D-Elevated Female Model Clear of Left CTA & Rising Over Pills */}
          <div
            ref={modelWrapRef}
            className="lg:absolute lg:left-[51%] xl:left-[50%] lg:-translate-x-[36%] lg:top-2 lg:bottom-0 lg:h-[calc(100%-8px)] z-20 w-full sm:w-[82%] lg:w-[44%] xl:w-[46%] max-w-[540px] lg:max-w-[600px] xl:max-w-[660px] aspect-[4/3] lg:aspect-auto mx-auto pointer-events-auto"
            style={{ perspective: '1200px' }}
          >
            {/* 3D Depth Cast Shadow Layer Behind Model */}
            <img
              ref={modelShadowRef}
              src="/assets/hero/hero-model.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none w-full h-full opacity-25 blur-lg scale-[1.02] translate-x-4 translate-y-2 brightness-0"
              style={{
                objectFit: 'cover',
                position: 'absolute',
                top: '0px',
                left: '-82px',
                transform: 'translateZ(-32px)',
              }}
            />

            {/* Soft 3D rim glow behind model */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[16%] bottom-0 top-[12%] rounded-full bg-[#DFC085]/22 blur-2xl"
            />

            <div
              ref={model3DInnerRef}
              className="relative w-full h-full will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <img
                src="/assets/hero/hero-model.png"
                alt="Model wearing Lalithaa Jewellery diamond necklace, floral earrings, tennis bracelet, and diamond rings"
                className="w-full h-full block select-none drop-shadow-[0_32px_44px_rgba(48,6,18,0.34)] drop-shadow-[0_12px_20px_rgba(33,24,23,0.22)]"
                style={{
                  objectFit: 'cover',
                  position: 'absolute',
                  top: '0px',
                  left: '-82px',
                  transform: 'translateZ(42px)',
                }}
              />
            </div>
          </div>

          {/* RIGHT ZONE: 4 Wide Pill Jewellery Showcases Behind Model (Only Hovered Card Turns Color) */}
          <div className="w-full lg:w-[44%] xl:w-[43%] self-center flex flex-col gap-3 sm:gap-3.5 py-5 lg:pt-14 lg:pb-6 relative z-10 lg:ml-auto shrink-0">
            {HERO_PILL_BANNERS.map((pill) => (
              <div
                key={pill.productId}
                data-aos={pill.aos}
                data-aos-delay={pill.delay}
              >
                <button
                  type="button"
                  onClick={() => onSelectProductById(pill.productId)}
                  aria-label={`Inspect ${pill.alt}`}
                  className="group relative w-full h-[102px] sm:h-[114px] lg:h-[118px] xl:h-[126px] rounded-full overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#800D2B] cursor-pointer transition-transform duration-300 hover:scale-[1.02] shadow-[0_10px_24px_-14px_rgba(73,6,25,0.28)]"
                >
                  <img
                    src={pill.src}
                    alt={pill.alt}
                    className="w-full h-full object-cover object-center grayscale contrast-[1.08] group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-500 group-hover:scale-105"
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
