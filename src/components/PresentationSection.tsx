import React from 'react';
import { ViceCityTropicalPresentationArt } from './ViceCityVisuals';
import { ReservedModuleKey } from '../utils/hubNavigation';

interface PresentationSectionProps {
  onSelectModule: (key: ReservedModuleKey) => void;
}

export const PresentationSection: React.FC<PresentationSectionProps> = ({
  onSelectModule,
}) => {
  return (
    <section
      id="sobre"
      className="relative py-20 sm:py-28 bg-[#090D20] border-b border-[#5A4078]/40 overflow-hidden scroll-mt-20"
    >
      {/* Decorative Sunset Gradient Orb */}
      <div
        className="absolute bottom-0 right-0 w-96 h-96 pointer-events-none opacity-15 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, #CC5E5A 0%, #A34890 60%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Presentation Copy */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-0.5 bg-gradient-to-r from-[#BE5F8C] to-[#E17E78]" />
              <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#E17E78]">
                A Proposta do Portal
              </span>
            </div>

            <h2
              className="font-display font-extrabold uppercase tracking-tight text-white mb-6"
              style={{
                fontSize: 'clamp(2.25rem, 4.5vw, 3.5rem)',
                textWrap: 'balance',
              }}
            >
              VICE CITY ESTÁ ESPERANDO.
            </h2>

            <p className="text-base sm:text-lg text-[#F4F4F8] leading-relaxed mb-6">
              O GTA6 ALL nasceu para reunir em um só lugar tudo aquilo que os
              jogadores desejam explorar, descobrir e conhecer sobre Grand Theft
              Auto VI.
            </p>

            <p className="text-sm sm:text-base text-[#D1CFE2] leading-relaxed mb-8">
              Com uma arquitetura modular pensada para evoluir junto com cada
              nova descoberta, o portal combina uma interface inspirada nos
              painéis modernos de jogos com a atmosfera inconfundível do pôr do
              sol tropical de Vice City.
            </p>

            {/* Discreet Game Interface Specification Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#5A4078]/50">
              <button
                type="button"
                onClick={() => onSelectModule('mapa')}
                className="text-left p-4 rounded-xl bg-[#222044]/75 hover:bg-[#222044] border border-[#5A4078]/60 hover:border-[#BE5F8C] transition-all cursor-pointer group"
              >
                <div className="font-mono-num text-xs text-[#BE5F8C] mb-1">
                  MÓDULO 01
                </div>
                <div className="font-display font-bold uppercase text-base text-white group-hover:text-[#E17E78] transition-colors">
                  Cartografia
                </div>
                <div className="text-xs text-[#D1CFE2] mt-0.5">
                  Estrutura para o Mapa
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectModule('comandos')}
                className="text-left p-4 rounded-xl bg-[#222044]/75 hover:bg-[#222044] border border-[#5A4078]/60 hover:border-[#CC5E5A] transition-all cursor-pointer group"
              >
                <div className="font-mono-num text-xs text-[#CC5E5A] mb-1">
                  MÓDULO 02
                </div>
                <div className="font-display font-bold uppercase text-base text-white group-hover:text-[#E17E78] transition-colors">
                  Comandos
                </div>
                <div className="text-xs text-[#D1CFE2] mt-0.5">
                  Códigos e Segredos
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectModule('guia')}
                className="text-left p-4 rounded-xl bg-[#222044]/75 hover:bg-[#222044] border border-[#5A4078]/60 hover:border-[#E17E78] transition-all cursor-pointer group"
              >
                <div className="font-mono-num text-xs text-[#E17E78] mb-1">
                  MÓDULO 03
                </div>
                <div className="font-display font-bold uppercase text-base text-white group-hover:text-[#E17E78] transition-colors">
                  Guia GTA VI
                </div>
                <div className="text-xs text-[#D1CFE2] mt-0.5">
                  Curiosidades e Acervo
                </div>
              </button>
            </div>
          </div>

          {/* Right Column: Thematic Tropical Urban Environment Visual */}
          <div className="lg:col-span-6 flex items-stretch">
            <ViceCityTropicalPresentationArt />
          </div>
        </div>
      </div>
    </section>
  );
};
