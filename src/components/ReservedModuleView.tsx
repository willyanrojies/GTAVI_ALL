import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, MapPin, Star, Compass, Sparkles } from 'lucide-react';
import { CardThematicArtwork } from './ViceCityVisuals';
import { getReservedModuleNotice } from '../utils/hubNavigation';

interface ReservedModuleViewProps {
  moduleKey: 'mapa' | 'guia';
  onBackToHub: () => void;
}

export const ReservedModuleView: React.FC<ReservedModuleViewProps> = ({
  moduleKey,
  onBackToHub,
}) => {
  const notice = getReservedModuleNotice(moduleKey);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [moduleKey]);

  const isMapa = moduleKey === 'mapa';

  return (
    <section
      id={`${moduleKey}-view`}
      className="relative min-h-screen pt-16 pb-16 text-[#F4F4F8] overflow-hidden"
    >
      {/* Ambient Neon Sunset Glow */}
      <div
        className="absolute top-12 left-1/2 -translate-x-1/2 w-full max-w-5xl h-80 pointer-events-none opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, #A34890 0%, #5A4078 48%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Bar: Back to Hub button + Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pr-28 sm:pr-32">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#222044] hover:bg-[#5A4078]/70 text-white border border-[#5A4078] hover:border-[#BE5F8C] transition-all text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#E17E78]" />
            <span>Voltar ao Hub</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-[#D1CFE2]">
            <span>GTA VI</span>
            <span className="text-[#BE5F8C]" aria-hidden="true">
              /
            </span>
            <span className="text-[#E17E78]">{notice.title}</span>
          </div>
        </div>

        {/* Animated Module Showcase Window */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative group"
        >
          {/* Neon Perimeter Glow */}
          <div
            className="absolute -inset-[1.5px] rounded-2xl neon-border-flow opacity-80 blur-[1px] pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative rounded-2xl bg-[#222044] overflow-hidden shadow-2xl">
            {/* Visual Preview Header */}
            <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-[#090D20]">
              <CardThematicArtwork variant={moduleKey} />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(9,13,32,0.15) 0%, rgba(34,32,68,0.96) 100%)',
                }}
              />

              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-[#E17E78] mb-1.5">
                    {isMapa ? (
                      <Compass className="w-4 h-4 text-[#FF4DC4]" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-[#FFB951]" />
                    )}
                    <span>{notice.subtitle}</span>
                  </div>
                  <h1
                    className="font-display font-extrabold uppercase tracking-tight text-white leading-none"
                    style={{ fontSize: 'clamp(2rem, 4.5vw, 3.25rem)' }}
                  >
                    <span className="text-vice-neon-subtitle">
                      {notice.title}
                    </span>
                  </h1>
                </div>

                <div className="w-12 h-12 rounded-xl bg-[#090D20]/85 border border-[#A34890] flex items-center justify-center shadow-[0_0_18px_rgba(163,72,144,0.5)] shrink-0">
                  {isMapa ? (
                    <MapPin className="w-6 h-6 text-[#BE5F8C]" />
                  ) : (
                    <Star className="w-6 h-6 text-[#E17E78]" />
                  )}
                </div>
              </div>
            </div>

            {/* Module Details Body */}
            <div className="p-6 sm:p-8 space-y-6">
              <p className="text-base sm:text-lg text-[#F4F4F8] leading-relaxed">
                {notice.description}
              </p>

              <div className="p-4 sm:p-5 rounded-xl bg-[#090D20]/70 border border-[#5A4078]/80">
                <p className="text-xs sm:text-sm text-[#D1CFE2] leading-relaxed">
                  {notice.architectureNote}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onBackToHub}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-display font-bold text-sm uppercase tracking-wider text-white bg-vice-cta shadow-lg shadow-[#A34890]/30 hover:shadow-[#E17E78]/45 transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Retornar ao Hub Inicial</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
