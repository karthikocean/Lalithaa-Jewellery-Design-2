import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, X } from 'lucide-react';
import { ParallaxLayer } from '../animations/ParallaxLayer';
import { ScrollReveal } from '../animations/ScrollReveal';

gsap.registerPlugin(ScrollTrigger);

interface AboutSectionProps {
  onEnquireClick: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onEnquireClick }) => {
  const [storyOpen, setStoryOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const buildingDropRef = useRef<HTMLDivElement>(null);
  const groundShadowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const building = buildingDropRef.current;
    const shadow = groundShadowRef.current;
    if (!building) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: building,
          start: 'top 84%',
          once: true,
        },
      });

      tl.fromTo(
        building,
        { y: -170, opacity: 0, scale: 0.96 },
        {
          keyframes: [
            { y: 6, opacity: 1, scale: 1.01, duration: 0.78, ease: 'power3.in' },
            { y: -4, scale: 0.998, duration: 0.16, ease: 'power2.out' },
            { y: 0, scale: 1, duration: 0.18, ease: 'power2.out' },
          ],
        },
        0
      );

      if (shadow) {
        tl.fromTo(
          shadow,
          { scaleX: 0.55, opacity: 0.08 },
          { scaleX: 1, opacity: 0.42, duration: 0.85, ease: 'power3.out' },
          0.1
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden paper-surface-alt py-14 sm:py-20 border-b border-[#C49A55]/25"
    >
      <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Left Column: Editorial Brand Story */}
          <ScrollReveal
            staggerChildren
            className="lg:col-span-5 text-left max-w-xl"
          >
            <div className="flex items-center gap-4 mb-2">
              <span className="font-body text-[11.5px] tracking-[0.22em] uppercase text-[#490619] font-medium whitespace-nowrap">
                OUR STORY
              </span>
              <span className="h-[1px] w-28 sm:w-40 bg-[#C49A55]/75" />
            </div>

            <h2 className="leading-[0.92] mb-4">
              <span className="block font-serif-italic italic text-[2.65rem] sm:text-[3.35rem] text-[#490619] font-normal">
                About
              </span>
              <span className="block font-serif-italic italic text-[2.85rem] sm:text-[3.6rem] text-[#65051F] font-semibold pl-12 sm:pl-20 -mt-1">
                Lalithaa
              </span>
            </h2>

            <h3 className="font-serif-italic italic text-xl sm:text-[1.42rem] text-[#490619] font-semibold mb-3">
              A Legacy of Trust &amp; Timeless Jewellery
            </h3>

            <p className="text-[14px] sm:text-[14.5px] text-[#211817]/90 leading-[1.7] max-w-[430px]">
              Rooted in tradition and driven by craftsmanship, Lalithaa Jewellery brings
              you exquisite diamond creations, certified quality and designs that
              celebrate every special moment in life.
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => setStoryOpen(true)}
                className="btn-burgundy rounded-full px-7 py-2.5 text-[13.5px] font-medium inline-flex items-center gap-2.5 cursor-pointer"
              >
                <span>Know Our Story</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </ScrollReveal>

          {/* Right Column: Lalithaa Showroom Building (No Watercolor, Top-Down Fall Entrance) */}
          <div className="lg:col-span-7 relative">
            <ParallaxLayer speed={14}>
              <div className="relative py-4 sm:py-6">
                {/* Warm ambient golden showroom glow */}
                <div
                  className="pointer-events-none absolute inset-x-[16%] inset-y-[22%] rounded-full bg-[#DFC085]/22 blur-3xl"
                  aria-hidden="true"
                />

                <div ref={buildingDropRef} className="relative z-10 will-change-transform">
                  <img
                    src="/assets/about/showroom.png"
                    alt="Lalithaa Jewellery flagship showroom illuminated at dusk"
                    loading="lazy"
                    className="w-full h-auto object-contain drop-shadow-[0_18px_30px_rgba(73,6,25,0.16)]"
                  />
                </div>

                {/* Soft ground shadow beneath showroom */}
                <div
                  ref={groundShadowRef}
                  aria-hidden="true"
                  className="mx-auto -mt-3 w-[78%] h-4 rounded-full bg-[#490619]/30 blur-md"
                />
              </div>
            </ParallaxLayer>
          </div>
        </div>
      </div>

      {/* Our Story Modal */}
      {storyOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#211817]/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="our-story-modal-title"
          onClick={() => setStoryOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFF9F0] border border-[#C49A55]/70 max-w-xl w-full p-6 sm:p-8 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setStoryOpen(false)}
              aria-label="Close story dialog"
              className="absolute top-4 right-4 text-[#5A4A46] hover:text-[#800D2B] cursor-pointer"
            >
              <X size={20} />
            </button>
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#800D2B] font-medium">
              OUR HERITAGE
            </span>
            <h4
              id="our-story-modal-title"
              className="font-display text-3xl font-semibold text-[#490619] mt-1"
            >
              A Legacy of Trust &amp; Timeless Jewellery
            </h4>
            <div className="gold-rule my-4" />
            <p className="text-sm text-[#211817]/90 leading-relaxed mb-3">
              Every creation at Lalithaa Jewellery unites enduring Indian heritage with
              precision diamond setting. From bridal necklaces to everyday solitaires,
              each ornament is crafted to honour milestone celebrations with lasting brilliance.
            </p>
            <p className="text-sm text-[#5A4A46] leading-relaxed mb-6">
              Our showrooms welcome guests into an atmosphere of warmth, transparency,
              and bespoke consultation—helping families choose heirloom jewellery that
              carries meaning across generations.
            </p>
            <button
              type="button"
              onClick={() => {
                setStoryOpen(false);
                onEnquireClick();
              }}
              className="btn-burgundy rounded-full px-6 py-2.5 text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Schedule a Showroom Visit</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
