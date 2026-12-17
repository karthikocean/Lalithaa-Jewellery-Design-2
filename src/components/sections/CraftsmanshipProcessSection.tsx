import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CRAFTSMANSHIP_STAGES } from '../../data/jewellery';
import { GoldBotanicalLeaves } from '../decorations/GoldBotanicals';

interface CraftsmanshipProcessSectionProps {
  onEnquireClick: () => void;
}

export const CraftsmanshipProcessSection: React.FC<
  CraftsmanshipProcessSectionProps
> = ({ onEnquireClick }) => {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const timelineRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 72%', 'end 68%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <section
      id="sketch-to-masterpiece"
      className="relative overflow-hidden paper-surface py-16 sm:py-22 lg:py-26 border-b border-[#C49A55]/30"
    >
      {/* Subtle Botanical Gold Leaves Watermark */}
      <GoldBotanicalLeaves className="hidden lg:block absolute -left-8 top-10 w-40 opacity-20 pointer-events-none" />
      <GoldBotanicalLeaves className="hidden lg:block absolute -right-8 bottom-12 w-40 opacity-15 pointer-events-none rotate-180" />

      <div className="relative z-10 w-full max-w-[1220px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Centered Editorial Header matching Image 1 */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl mx-auto mb-14 sm:mb-20"
        >
          <div className="flex items-center justify-center gap-3.5 mb-2.5">
            <span className="h-[1px] w-10 sm:w-14 bg-[#C49A55]/85" />
            <span className="font-body text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#740D2B] font-semibold">
              OUR CRAFTSMANSHIP
            </span>
            <span className="h-[1px] w-10 sm:w-14 bg-[#C49A55]/85" />
          </div>

          <h2 className="font-display text-[2.3rem] sm:text-[3.15rem] lg:text-[3.5rem] font-medium text-[#211817] leading-tight">
            From Sketch to{' '}
            <span className="font-serif-italic italic text-[#740D2B] font-normal">
              Masterpiece
            </span>
          </h2>

          <p className="mt-2 font-serif-italic italic text-xs sm:text-sm text-[#5A4A46] max-w-lg mx-auto leading-relaxed">
            Brought to Life by the Hands of Our Master Craftsmen — follow every step from
            architectural pencil lines to royal heirloom brilliance.
          </p>

          <div className="mt-4 flex items-center justify-center gap-3 max-w-[210px] mx-auto">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#C49A55]/80" />
            <Sparkles size={13} className="text-[#C49A55]" />
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#C49A55]/80" />
          </div>
        </motion.div>

        {/* Vertical Alternating Zig-Zag Timeline */}
        <div ref={timelineRef} className="relative">
          {/* Desktop Center Spine + Mobile Left Spine Track */}
          <div
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-5 md:left-1/2 md:-translate-x-1/2 w-[2px] bg-[#C9A46A]/30 rounded-full"
          >
            <motion.div
              className="w-full h-full origin-top rounded-full bg-gradient-to-b from-[#740D2B] via-[#C49A55] to-[#740D2B]"
              style={{ scaleY: shouldReduceMotion ? 1 : smoothProgress }}
            />
          </div>

          <div className="space-y-12 sm:space-y-16 md:space-y-20">
            {CRAFTSMANSHIP_STAGES.map((stage, idx) => {
              const imageOnLeft = idx % 2 === 0;
              const isActive = idx === activeStageIdx;

              const imageBlock = (
                <motion.div
                  initial={
                    shouldReduceMotion
                      ? false
                      : {
                          opacity: 0,
                          x: imageOnLeft ? -34 : 34,
                          scale: 0.96,
                        }
                  }
                  whileInView={{ opacity: 1, x: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.72,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseEnter={() => setActiveStageIdx(idx)}
                  onClick={() => setActiveStageIdx(idx)}
                  className={`group relative w-full max-w-[460px] cursor-pointer ${
                    imageOnLeft ? 'md:ml-auto md:mr-8' : 'md:mr-auto md:ml-8'
                  }`}
                >
                  {/* Soft ambient shadow cushion */}
                  <div
                    className={`relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#F3E7D4] border transition-all duration-500 ${
                      isActive
                        ? 'border-[#740D2B]/55 shadow-[0_22px_46px_rgba(73,6,25,0.2)]'
                        : 'border-[#C9A46A]/45 shadow-[0_14px_32px_rgba(73,6,25,0.12)] group-hover:border-[#740D2B]/45 group-hover:shadow-[0_20px_42px_rgba(73,6,25,0.18)]'
                    }`}
                  >
                    <img
                      src={stage.image}
                      alt={`Stage 0${stage.stepNumber} ${stage.title} — ${stage.subtitle}`}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                    />

                    {/* Subtle warm gold hover sweep */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#740D2B]/10 via-transparent to-[#FFF9F0]/15 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    />
                  </div>
                </motion.div>
              );

              const textBlock = (
                <motion.div
                  initial={
                    shouldReduceMotion
                      ? false
                      : {
                          opacity: 0,
                          x: imageOnLeft ? 28 : -28,
                          y: 12,
                        }
                  }
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseEnter={() => setActiveStageIdx(idx)}
                  className={`max-w-[430px] ${
                    imageOnLeft
                      ? 'md:mr-auto md:pl-8 md:text-left'
                      : 'md:ml-auto md:pr-8 md:text-right'
                  }`}
                >
                  <p className="text-[10.5px] sm:text-[11px] uppercase tracking-[0.22em] text-[#9A6B2F] font-semibold">
                    STAGE 0{stage.stepNumber} • {stage.subtitle}
                  </p>

                  <h3 className="mt-1.5 font-serif-italic italic text-2xl sm:text-[2rem] text-[#740D2B] leading-snug">
                    {stage.title}
                  </h3>

                  <div
                    className={`mt-2 mb-3 h-[1px] w-14 bg-gradient-to-r from-[#C49A55] to-transparent ${
                      imageOnLeft ? '' : 'md:ml-auto md:bg-gradient-to-l'
                    }`}
                  />

                  <p className="text-xs sm:text-[13.5px] text-[#3E2D29]/90 leading-[1.75]">
                    {stage.detail}
                  </p>
                </motion.div>
              );

              return (
                <motion.div
                  key={stage.id}
                  viewport={{ amount: 0.45 }}
                  onViewportEnter={() => setActiveStageIdx(idx)}
                  className="relative pl-14 md:pl-0 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-0 items-center"
                >
                  {/* Milestone Circular Badge on Vertical Spine */}
                  <motion.button
                    type="button"
                    onClick={() => setActiveStageIdx(idx)}
                    aria-label={`Stage 0${stage.stepNumber}: ${stage.title}`}
                    initial={shouldReduceMotion ? false : { scale: 0.65, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.45, ease: 'backOut' }}
                    className={`absolute left-5 md:left-1/2 -translate-x-1/2 top-2 md:top-1/2 md:-translate-y-1/2 z-20 w-10 h-10 rounded-full flex items-center justify-center font-display text-xs font-semibold tracking-wider transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'bg-[#740D2B] text-[#FFF9F0] scale-110 ring-4 ring-[#C49A55]/35 shadow-[0_8px_20px_rgba(116,13,43,0.38)]'
                        : 'bg-[#740D2B]/90 text-[#FAF5EB] ring-2 ring-[#FAF5EB] shadow-md hover:scale-105'
                    }`}
                  >
                    0{stage.stepNumber}
                  </motion.button>

                  {/* Left Column */}
                  <div className={imageOnLeft ? 'order-1' : 'order-2 md:order-1'}>
                    {imageOnLeft ? imageBlock : textBlock}
                  </div>

                  {/* Right Column */}
                  <div className={imageOnLeft ? 'order-2' : 'order-1 md:order-2'}>
                    {imageOnLeft ? textBlock : imageBlock}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bottom Editorial CTA */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.55 }}
          className="mt-14 sm:mt-18 text-center"
        >
          <button
            type="button"
            onClick={onEnquireClick}
            className="btn-burgundy rounded-full px-7 py-3 text-xs sm:text-[13px] font-medium inline-flex items-center gap-2.5 shadow-md cursor-pointer"
          >
            <span>Commission a Custom Masterpiece</span>
            <ArrowRight size={14} />
          </button>
        </motion.div>
      </div>
    </section>
  );
};
