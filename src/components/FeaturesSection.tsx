import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Gamepad2, Star, ArrowUpRight } from 'lucide-react';
import {
  FEATURE_CARDS,
  FeatureCardItem,
  ReservedModuleKey,
} from '../utils/hubNavigation';
import { CardThematicArtwork } from './ViceCityVisuals';

interface FeaturesSectionProps {
  selectedModule: ReservedModuleKey | null;
  onSelectModule: (key: ReservedModuleKey) => void;
}

interface NewsHighlightItem {
  id: string;
  moduleKey: 'mapa' | 'comandos';
  badge: string;
  title: string;
  summary: string;
  extraDetail: string;
  imageUrl: string;
  imageAlt: string;
  ctaLabel: string;
  accentColor: string;
  reverseLayout?: boolean;
}

const NEWS_HIGHLIGHTS: NewsHighlightItem[] = [
  {
    id: 'news-mapa-interativo',
    moduleKey: 'mapa',
    badge: 'Destaque do Mapa • Leonida & Vice City',
    title:
      'Mapa Interativo de GTA 6: Todos os Locais, Carros, Colecionáveis, Corridas e Armas para Completar',
    summary:
      'Explore cada canto do estado de Leonida com o mapeamento completo de Vice City e arredores. Encontre rapidamente postos de gasolina, lojas de roupas, academias, oficinas, clubes e bancos com informações detalhadas de segurança e valores de roubo.',
    extraDetail:
      'Você pode alternar entre o modo noturno e diurno, filtrar apenas os pontos principais para manter a navegação limpa e ativar colecionáveis, armas, eventos e corridas conforme avança rumo aos 100% do jogo.',
    imageUrl: '/assets/aistudio/GTA-6-Vice-City-scaled_21b55ac1.jpg',
    imageAlt: 'Vista aérea noturna de Vice City iluminada ao entardecer em GTA 6',
    ctaLabel: 'Abrir Mapa Interativo',
    accentColor: '#FF4DC4',
    reverseLayout: false,
  },
  {
    id: 'news-comandos-ocultos',
    moduleKey: 'comandos',
    badge: 'Guia de Códigos • PS5 & Xbox Series X|S',
    title:
      'Todos os Cheats e Códigos de GTA 6 para PS5 e Xbox Series X|S: Lista e Como Usar',
    summary:
      'Os tradicionais códigos de trapaça continuam sendo a forma mais divertida de dominar as ruas de Vice City sem limites. Confira como ativar sequências de botões direto no controle ou discar números secretos pelo celular de Lucia e Jason.',
    extraDetail:
      'Libere dinheiro extra, vida e colete no máximo, munição infinita, veículos blindados e mudanças de clima instantâneas. Dica essencial: salve seu progresso manualmente antes de ativar qualquer cheat, pois conquistas e troféus ficam desativados durante a sessão.',
    imageUrl:
      '/assets/aistudio/the-secret-controls-gta-6-doesnt-tell-you-about-how-to-flip_uwcf_181c7b25.jpg',
    imageAlt: 'Lucia e Jason em cena de ação intensa em Grand Theft Auto VI',
    ctaLabel: 'Ver Comandos Ocultos',
    accentColor: '#FFB951',
    reverseLayout: true,
  },
];

const cardsContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.05,
    },
  },
};

const cardItemVariants = {
  hidden: {
    opacity: 0,
    y: 24,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.48,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const newsBlockVariants = {
  hidden: {
    opacity: 0,
    y: 28,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.52,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export const FeaturesSection: React.FC<FeaturesSectionProps> = React.memo(
  function FeaturesSection({ selectedModule, onSelectModule }) {
    const renderCardIcon = (key: FeatureCardItem['key']) => {
      switch (key) {
        case 'mapa':
          return <MapPin className="w-5 h-5 text-[#BE5F8C]" />;
        case 'comandos':
          return <Gamepad2 className="w-5 h-5 text-[#CC5E5A]" />;
        case 'guia':
          return <Star className="w-5 h-5 text-[#E17E78]" />;
      }
    };

    return (
      <section
        id="explorar"
        className="relative py-10 sm:py-16 scroll-mt-16 overflow-hidden"
      >
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header with Scroll Reveal */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mb-8 sm:mb-10"
          >
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-6 h-0.5 bg-gradient-to-r from-[#A34890] via-[#FF4DC4] to-[#E17E78] shadow-[0_0_10px_#A34890]" />
              <span className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#FFB951] drop-shadow-[0_1px_6px_rgba(9,13,32,0.9)]">
                Módulos do Portal
              </span>
            </div>
            <h2
              className="font-display font-extrabold uppercase tracking-tight text-white drop-shadow-[0_4px_16px_rgba(9,13,32,0.8)]"
              style={{
                fontSize: 'clamp(1.65rem, 3vw, 2.25rem)',
                textWrap: 'balance',
              }}
            >
              EXPLORE O UNIVERSO DE GTA VI
            </h2>
          </motion.div>

          {/* Two Wide Balanced Interactive Cards — Staggered Scroll Fade-In */}
          <motion.div
            variants={cardsContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 lg:gap-10"
          >
            {FEATURE_CARDS.map((card) => {
              const isSelected = selectedModule === card.key;
              return (
                <motion.div
                  key={card.id}
                  variants={cardItemVariants}
                  whileHover={{ y: -6, scale: 1.012 }}
                  whileTap={{ scale: 0.988 }}
                  className="relative group will-change-transform"
                >
                  <button
                    type="button"
                    id={`card-${card.key}`}
                    onClick={() => onSelectModule(card.key)}
                    className={`relative w-full text-left rounded-2xl bg-[#161530]/60 hover:bg-[#1E1C3F]/70 backdrop-blur-md border border-[#5A4078]/65 hover:border-[#A34890] overflow-hidden flex flex-col scroll-mt-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E17E78] transition-colors duration-300 ${
                      isSelected
                        ? 'shadow-[0_0_24px_rgba(163,72,144,0.35)]'
                        : 'shadow-[0_12px_32px_rgba(9,13,32,0.65)]'
                    }`}
                  >
                    {/* Thematic Illustration Backdrop Header (Translucent so sunset & palms show through) */}
                    <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#090D20]/25">
                      <CardThematicArtwork variant={card.key} />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(9,13,32,0.05) 0%, rgba(34,32,68,0.45) 100%)',
                        }}
                      />

                      {/* Thematic Icon in Top Right with Neon Ring */}
                      <div className="absolute top-3.5 right-4">
                        <div className="w-9 h-9 rounded-xl bg-[#090D20]/65 backdrop-blur-sm border border-[#A34890]/80 group-hover:border-[#E17E78] flex items-center justify-center shadow-[0_0_14px_rgba(163,72,144,0.45)] group-hover:shadow-[0_0_18px_rgba(225,126,120,0.7)] transition-all">
                          {renderCardIcon(card.key)}
                        </div>
                      </div>
                    </div>

                    {/* Card Body: Strictly the Name over Translucent Frosted Footer */}
                    <div className="px-4 py-4.5 flex items-center justify-center bg-[#222044]/45 border-t border-[#A34890]/25">
                      <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wider text-white group-hover:text-[#E17E78] transition-colors text-center drop-shadow-[0_2px_10px_rgba(9,13,32,0.85)]">
                        {card.title}
                      </h3>
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </motion.div>

          {/* =====================================================================
              NOTÍCIAS E DESTAQUES EM PARALELO (Mapa Interativo & Comandos Ocultos)
             ===================================================================== */}
          <div className="mt-16 sm:mt-24 space-y-10 sm:space-y-14">
            {NEWS_HIGHLIGHTS.map((news) => (
              <motion.article
                key={news.id}
                variants={newsBlockVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                whileHover={{ y: -5, scale: 1.006 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onSelectModule(news.moduleKey)}
                className={`group relative rounded-2xl bg-[#161530]/60 hover:bg-[#1E1C3F]/75 backdrop-blur-md border border-[#5A4078]/65 hover:border-[#A34890] shadow-[0_14px_38px_rgba(9,13,32,0.68)] hover:shadow-[0_18px_46px_rgba(163,72,144,0.32)] overflow-hidden flex flex-col ${
                  news.reverseLayout ? 'md:flex-row-reverse' : 'md:flex-row'
                } items-stretch cursor-pointer transition-colors duration-300 will-change-transform`}
              >
                {/* Photo Corner Column */}
                <div className="relative md:w-[44%] lg:w-[42%] shrink-0 overflow-hidden bg-[#090D20]/60 min-h-[220px] sm:min-h-[250px]">
                  <img
                    src={news.imageUrl}
                    alt={news.imageAlt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105 will-change-transform"
                  />
                  {/* Subtle Neon Gradient Vignette over Image */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: news.reverseLayout
                        ? 'linear-gradient(270deg, rgba(9,13,32,0.08) 0%, rgba(22,21,48,0.55) 100%)'
                        : 'linear-gradient(90deg, rgba(9,13,32,0.08) 0%, rgba(22,21,48,0.55) 100%)',
                    }}
                  />
                </div>

                {/* Editorial Text Side Column */}
                <div className="flex-1 p-6 sm:p-7 lg:p-8 flex flex-col justify-between bg-gradient-to-b from-transparent to-[#121128]/35">
                  <div>
                    <div className="flex items-center gap-2 mb-2.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: news.accentColor,
                          boxShadow: `0 0 10px ${news.accentColor}`,
                        }}
                      />
                      <span className="text-[11px] font-mono-num uppercase tracking-[0.16em] text-[#FFB951]">
                        {news.badge}
                      </span>
                    </div>

                    <h3 className="font-display text-lg sm:text-xl lg:text-2xl font-extrabold uppercase tracking-wide text-white group-hover:text-[#FF73B5] transition-colors leading-snug mb-3 drop-shadow-[0_2px_10px_rgba(9,13,32,0.85)]">
                      {news.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#F4F4F8]/90 leading-relaxed mb-2.5">
                      {news.summary}
                    </p>

                    <p className="text-xs sm:text-sm text-[#D1CFE2]/80 leading-relaxed">
                      {news.extraDetail}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#5A4078]/40 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FFB951] group-hover:text-[#FF4DC4] transition-colors">
                      <span>{news.ctaLabel}</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                    <span className="text-[10px] font-mono-num uppercase tracking-widest text-[#B8B3D1]/70">
                      GTA6 ALL • Guia
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    );
  }
);
