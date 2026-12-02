import React from 'react';
import { motion } from 'motion/react';
import { BrandLogo } from './BrandLogo';

export const HeroSection: React.FC = () => {
  return (
    <section
      id="inicio"
      className="relative min-h-[56vh] sm:min-h-[62vh] w-full flex items-center justify-center pt-16 pb-8 sm:pt-20 sm:pb-12 overflow-hidden"
    >
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mx-auto flex flex-col items-center text-center"
        >
          {/* Official Grand Theft Auto VI ALL Logo */}
          <h1 className="mb-4 flex justify-center">
            <span className="sr-only">GTA6 ALL</span>
            <BrandLogo className="h-24 sm:h-32 md:h-40 w-auto drop-shadow-[0_12px_32px_rgba(9,13,32,0.8)]" />
          </h1>

          {/* Stylized Glowing Neon Subtitle matching the logo palette */}
          <p
            className="font-display font-extrabold italic uppercase tracking-wider text-vice-neon-subtitle mb-3.5"
            style={{
              fontSize: 'clamp(1.55rem, 3.1vw, 2.35rem)',
              textWrap: 'balance',
            }}
          >
            Explore cada detalhe de Vice City.
          </p>

          {/* Description */}
          <p className="text-base sm:text-lg text-[#F4F4F8]/95 leading-relaxed max-w-xl mx-auto drop-shadow-[0_2px_12px_rgba(9,13,32,0.85)]">
            Seu ponto de referência para descobrir segredos, explorar o mapa e
            conhecer tudo sobre o universo de Grand Theft Auto VI.
          </p>
        </motion.div>
      </div>
    </section>
  );
};
