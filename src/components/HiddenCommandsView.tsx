import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  AlertTriangle,
  Gamepad2,
} from 'lucide-react';
import {
  CHEAT_CODES,
  CheatCategoryKey,
  CheatCodeItem,
  ControllerButtonShape,
  DPadDirection,
  HIDDEN_COMMANDS,
  HIDDEN_COMMAND_CATEGORIES,
  HiddenCommandItem,
  HiddenCommandToken,
  HOW_TO_USE_STEPS,
  formatDPadArrow,
} from '../utils/cheatCodesData';

const cheatCardsContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

const cheatCardItemVariants = {
  hidden: {
    opacity: 0,
    y: 16,
    scale: 0.99,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.32,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

// Pre-group static cheat categories once at module initialization
const GROUPED_CHEAT_CATEGORIES: ReadonlyArray<{
  key: Exclude<CheatCategoryKey, 'todos'>;
  label: string;
  rightColumnHeader: string;
  items: CheatCodeItem[];
}> = [
  {
    key: 'jogador_clima',
    label: 'JOGADOR E CLIMA',
    rightColumnHeader: 'COMANDOS NO D-PAD',
    items: CHEAT_CODES.filter((c) => c.category === 'jogador_clima'),
  },
  {
    key: 'combate',
    label: 'CÓDIGOS DE COMBATE',
    rightColumnHeader: 'REQUISITO DE DESBLOQUEIO',
    items: CHEAT_CODES.filter((c) => c.category === 'combate'),
  },
  {
    key: 'veiculos',
    label: 'GERAR VEÍCULOS',
    rightColumnHeader: 'COMANDOS NO D-PAD',
    items: CHEAT_CODES.filter((c) => c.category === 'veiculos'),
  },
  {
    key: 'filtros',
    label: 'FILTROS DE TELA',
    rightColumnHeader: 'COMANDOS NO D-PAD',
    items: CHEAT_CODES.filter((c) => c.category === 'filtros'),
  },
];

// Pre-group static 27 hidden commands categories once at module initialization
const GROUPED_HIDDEN_COMMAND_CATEGORIES: ReadonlyArray<{
  key: string;
  label: string;
  rightColumnHeader: string;
  items: HiddenCommandItem[];
}> = HIDDEN_COMMAND_CATEGORIES.map((cat) => ({
  key: cat.key,
  label: cat.label,
  rightColumnHeader: cat.rightColumnHeader,
  items: HIDDEN_COMMANDS.filter((item) => item.category === cat.key),
}));

const renderDPadIcon = (dir: DPadDirection) => {
  switch (dir) {
    case 'up':
      return <ArrowUp className="w-4 h-4 text-[#E17E78]" />;
    case 'down':
      return <ArrowDown className="w-4 h-4 text-[#E17E78]" />;
    case 'left':
      return <ArrowLeft className="w-4 h-4 text-[#E17E78]" />;
    case 'right':
      return <ArrowRight className="w-4 h-4 text-[#E17E78]" />;
  }
};

/**
 * Renders the geometric PlayStation button shape SVG (Triangle, Circle, Square, Cross)
 */
const renderPlayStationShapeSvg = (shape: ControllerButtonShape) => {
  switch (shape) {
    case 'triangle':
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#00FF9D] shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="12,4 20,19 4,19" />
        </svg>
      );
    case 'circle':
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#FF6B8B] shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="7.5" />
        </svg>
      );
    case 'square':
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#FF73B5] shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="5" y="5" width="14" height="14" rx="2" />
        </svg>
      );
    case 'cross':
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#70B5FF] shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
  }
};

/**
 * Renders an Analog Stick SVG icon with center cap
 */
const renderAnalogStickSvg = () => (
  <svg
    viewBox="0 0 24 24"
    className="w-4 h-4 text-[#E17E78] shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="8.5" strokeOpacity="0.65" />
    <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.25" />
  </svg>
);

/**
 * Renders a Controller Shoulder Bumper / Trigger SVG icon
 */
const renderShoulderSvg = () => (
  <svg
    viewBox="0 0 24 24"
    className="w-4 h-4 text-[#BE5F8C] shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 15V9a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v6H4Z" />
  </svg>
);

const getXboxButtonColorClass = (letter: 'Y' | 'B' | 'X' | 'A'): string => {
  switch (letter) {
    case 'Y':
      return 'text-[#FFE066]';
    case 'B':
      return 'text-[#FF6B8B]';
    case 'X':
      return 'text-[#70B5FF]';
    case 'A':
      return 'text-[#00FF9D]';
  }
};

const renderHiddenCommandToken = (
  token: HiddenCommandToken,
  cmdId: string,
  index: number
) => {
  const key = `${cmdId}-tok-${index}`;

  if (token.type === 'sep') {
    return (
      <span
        key={key}
        className="inline-flex items-center justify-center px-1 font-mono-num text-xs sm:text-sm font-bold text-[#E17E78]"
      >
        {token.label}
      </span>
    );
  }

  if (token.type === 'modifier') {
    return (
      <span
        key={key}
        className="inline-flex items-center justify-center h-8 sm:h-9 px-2.5 rounded-lg bg-[#161432] border border-[#5A4078]/85 group-hover:border-[#A34890] font-mono-num text-xs font-bold uppercase tracking-wider text-[#F4F4F8] shadow-inner transition-colors"
      >
        {token.label}
      </span>
    );
  }

  if (token.type === 'dpad') {
    return (
      <span
        key={key}
        className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#090D20]/90 border border-[#7F4584]/80 group-hover:border-[#BE5F8C] shadow-inner transition-colors"
      >
        {renderDPadIcon(token.direction)}
      </span>
    );
  }

  if (token.type === 'shape_button') {
    return (
      <span
        key={key}
        className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2 rounded-lg bg-[#090D20]/90 border border-[#7F4584]/80 group-hover:border-[#BE5F8C] shadow-inner transition-colors"
      >
        {/* PS5 Geometric Shape Circle */}
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#1C1A38] border border-white/15">
          {renderPlayStationShapeSvg(token.shape)}
        </span>
        <span className="text-[#5A4078] font-mono-num text-xs font-bold">/</span>
        {/* Xbox Button Symbol Circle */}
        <span
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#1C1A38] border border-white/15 font-mono-num text-xs font-extrabold ${getXboxButtonColorClass(
            token.xboxLetter
          )}`}
        >
          {token.xboxLetter}
        </span>
      </span>
    );
  }

  if (token.type === 'stick') {
    return (
      <span
        key={key}
        title={token.label}
        className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 rounded-lg bg-[#090D20]/90 border border-[#7F4584]/80 group-hover:border-[#BE5F8C] shadow-inner transition-colors"
      >
        {renderAnalogStickSvg()}
        <span className="font-mono-num text-xs font-bold text-white">
          {token.label}
        </span>
        {token.direction && renderDPadIcon(token.direction)}
      </span>
    );
  }

  if (token.type === 'shoulder') {
    return (
      <span
        key={key}
        title={token.label}
        className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 rounded-lg bg-[#090D20]/90 border border-[#7F4584]/80 group-hover:border-[#BE5F8C] shadow-inner transition-colors"
      >
        {renderShoulderSvg()}
        <span className="font-mono-num text-xs font-bold text-white">
          {token.ps}
        </span>
        <span className="text-[#5A4078] font-mono-num text-xs">/</span>
        <span className="font-mono-num text-xs font-bold text-[#E17E78]">
          {token.xbox}
        </span>
      </span>
    );
  }

  return null;
};

interface HiddenCommandsViewProps {
  onBackToHub: () => void;
  targetCheatId?: string | null;
}

export const HiddenCommandsView: React.FC<HiddenCommandsViewProps> = React.memo(
  function HiddenCommandsView({ onBackToHub, targetCheatId }) {
    const [highlightedId, setHighlightedId] = useState<string | null>(
      targetCheatId ?? null
    );

    useEffect(() => {
      if (targetCheatId) {
        setHighlightedId(targetCheatId);

        const scrollTimer = window.setTimeout(() => {
          const el = document.getElementById(`cheat-card-${targetCheatId}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 120);

        const clearHighlightTimer = window.setTimeout(() => {
          setHighlightedId(null);
        }, 3600);

        return () => {
          window.clearTimeout(scrollTimer);
          window.clearTimeout(clearHighlightTimer);
        };
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }, [targetCheatId]);

    const scrollToSection = (sectionId: string) => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    return (
      <section
        id="comandos-ocultos-view"
        className="relative min-h-screen pt-16 pb-16 text-[#F4F4F8] overflow-hidden"
      >
        {/* Ambient Vice City Sunset Backlight */}
        <div
          className="absolute top-12 left-1/2 -translate-x-1/2 w-full max-w-5xl h-80 pointer-events-none opacity-20 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, #A34890 0%, #5A4078 48%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Bar inside Comandos View: Back to Hub button */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pr-28 sm:pr-32">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#222044] hover:bg-[#5A4078]/70 text-white border border-[#5A4078] hover:border-[#BE5F8C] transition-all text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#E17E78]" />
              <span>Voltar ao Hub</span>
            </button>
          </div>

          {/* Header & Instructions */}
          <div>
            <div className="mb-6">
              <div className="text-xs font-mono-num font-bold uppercase tracking-widest text-[#E17E78] mb-1.5">
                CHEATS &amp; COMANDOS OCULTOS
              </div>
              <h1
                className="font-display font-extrabold uppercase tracking-tight text-white leading-none mb-2"
                style={{ fontSize: 'clamp(2rem, 4.5vw, 3.25rem)' }}
              >
                <span>DESBLOQUEAR E </span>
                <span className="text-vice-gradient">USAR CHEATS</span>
              </h1>
              <p className="font-display text-base sm:text-xl font-bold tracking-wide text-[#BE5F8C]">
                PS5 e Xbox Series X|S · Termine a história principal antes de usar qualquer código.
              </p>
            </div>

            {/* How to Unlock & Use Instructions Box (Steps 01 to 04) */}
            <div className="rounded-2xl bg-[#222044]/90 border border-[#A34890]/80 p-5 sm:p-7 mb-5 shadow-xl shadow-[#090D20]/60">
              <div className="space-y-3.5">
                {HOW_TO_USE_STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="flex items-start sm:items-center gap-3.5"
                  >
                    <span className="inline-flex items-center justify-center w-8 h-7 rounded-md bg-[#5A4078]/65 border border-[#BE5F8C]/50 font-mono-num text-xs font-bold text-[#E17E78] shrink-0">
                      {step.number}
                    </span>
                    <p className="text-sm sm:text-base font-medium text-[#F4F4F8] leading-snug">
                      {step.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* SALVE ANTES Warning Banner */}
            <div className="rounded-xl bg-[#222044] border border-[#CC5E5A]/80 px-5 py-3.5 mb-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 shadow-md">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono-num font-bold uppercase tracking-wider text-[#E17E78] shrink-0">
                <AlertTriangle className="w-4 h-4 text-[#CC5E5A] shrink-0" />
                <span>SALVE ANTES</span>
              </div>
              <span
                className="hidden sm:inline text-[#5A4078]"
                aria-hidden="true"
              >
                |
              </span>
              <p className="text-xs sm:text-sm text-[#F4F4F8]">
                Códigos bloqueiam salvamento, troféus e conquistas nessa sessão.
              </p>
            </div>

            {/* Two Navigation Balloons Below SALVE ANTES: Direct Jump to Trapaça or Comandos Ocultos */}
            <div
              className="flex flex-wrap items-center gap-3 mb-10"
              role="navigation"
              aria-label="Ir direto para Trapaça ou Comandos Ocultos"
            >
              <button
                type="button"
                onClick={() => scrollToSection('secao-cheats-lista')}
                className="group inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full font-display text-sm sm:text-base font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer backdrop-blur-md bg-[#222044]/90 hover:bg-gradient-to-r hover:from-[#A34890]/55 hover:to-[#CC5E5A]/45 text-[#F4F4F8] hover:text-white border border-[#5A4078] hover:border-[#E17E78] hover:shadow-[0_0_22px_rgba(225,126,120,0.32)]"
              >
                <span
                  className="w-2 h-2 rounded-full bg-[#E17E78] group-hover:shadow-[0_0_8px_#E17E78] transition-all"
                  aria-hidden="true"
                />
                <span>Trapaça</span>
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#090D20]/70 border border-white/10 font-mono-num text-[11px] font-bold text-[#E17E78]">
                  17
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('secao-comandos-ocultos-lista')}
                className="group inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full font-display text-sm sm:text-base font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer backdrop-blur-md bg-[#222044]/90 hover:bg-gradient-to-r hover:from-[#A34890]/55 hover:to-[#CC5E5A]/45 text-[#F4F4F8] hover:text-white border border-[#5A4078] hover:border-[#E17E78] hover:shadow-[0_0_22px_rgba(225,126,120,0.32)]"
              >
                <Gamepad2 className="w-4 h-4 text-[#BE5F8C] group-hover:text-[#E17E78] transition-colors" />
                <span>Comandos Ocultos</span>
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#090D20]/70 border border-white/10 font-mono-num text-[11px] font-bold text-[#E17E78]">
                  27
                </span>
              </button>
            </div>
          </div>

          {/* =================================================================
              PART 1: CHEATS & CÓDIGOS DE TRAPAÇA (Appears First in the List)
             ================================================================= */}
          <div id="secao-cheats-lista" className="scroll-mt-20">
            {/* Cheat Codes List Grouped by Category */}
            <div className="space-y-12">
              {GROUPED_CHEAT_CATEGORIES.map((group) => (
                <div key={group.key} className="space-y-4">
                  {/* Category Header Row */}
                  <div className="flex items-center justify-between gap-4 px-1">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#BE5F8C] to-[#CC5E5A]"
                        aria-hidden="true"
                      />
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-wider text-[#E17E78]">
                        {group.label}
                      </h2>
                    </div>
                    <span className="text-xs font-mono-num uppercase tracking-widest text-[#D1CFE2]/80">
                      {group.rightColumnHeader}
                    </span>
                  </div>

                  {/* Codes Cards inside Category — Staggered Scroll Fade-In */}
                  <motion.div
                    variants={cheatCardsContainerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.08 }}
                    className="space-y-3.5"
                  >
                    {group.items.map((item) => {
                      const isHighlighted = highlightedId === item.id;
                      return (
                        <motion.article
                          key={item.id}
                          id={`cheat-card-${item.id}`}
                          variants={cheatCardItemVariants}
                          className={`group relative rounded-xl bg-[#222044]/90 hover:bg-[#222044] border transition-colors duration-200 p-4 sm:p-5 shadow-lg overflow-hidden scroll-mt-24 ${
                            isHighlighted
                              ? 'border-[#E17E78] ring-2 ring-[#E17E78]/65 shadow-[0_0_28px_rgba(225,126,120,0.45)]'
                              : 'border-[#5A4078] hover:border-[#A34890]'
                          }`}
                        >
                          {/* Top subtle sunset highlight line on card */}
                          <div
                            className="absolute top-0 inset-x-0 h-[2px] opacity-75 group-hover:opacity-100 transition-opacity"
                            style={{
                              background:
                                'linear-gradient(90deg, transparent 0%, #A34890 30%, #E17E78 50%, #A34890 70%, transparent 100%)',
                            }}
                            aria-hidden="true"
                          />

                          {/* Row 1: Command Title + Unlock Requirement */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 mb-3.5">
                            <h3 className="font-sans text-lg sm:text-xl font-bold text-white tracking-tight">
                              {item.name}
                            </h3>
                            <span className="text-xs sm:text-sm text-[#D1CFE2]">
                              {item.requirement}
                            </span>
                          </div>

                          {/* Row 2: D-Pad Directional Buttons Sequence */}
                          <div
                            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
                            aria-label={`Sequência no direcional: ${item.sequence
                              .map(formatDPadArrow)
                              .join(' ')}`}
                          >
                            {item.sequence.map((dir, index) => (
                              <span
                                key={`${item.id}-dpad-${index}`}
                                className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#090D20]/90 border border-[#7F4584]/80 group-hover:border-[#BE5F8C] shadow-inner transition-colors"
                                title={`Direcional: ${formatDPadArrow(dir)}`}
                              >
                                {renderDPadIcon(dir)}
                              </span>
                            ))}
                          </div>
                        </motion.article>
                      );
                    })}
                  </motion.div>
                </div>
              ))}
            </div>
          </div>

          {/* =================================================================
              PART 2: COMANDOS OCULTOS & MECÂNICAS SECRETAS (27 Commands,
              Separated Below Cheats with Drawn Controller Shapes)
             ================================================================= */}
          <div
            id="secao-comandos-ocultos-lista"
            className="mt-16 pt-12 border-t border-[#5A4078]/70 scroll-mt-20"
          >
            {/* Section Title & Explanation */}
            <div className="mb-6">
              <div className="text-xs font-mono-num font-bold uppercase tracking-widest text-[#F4F4F8]/90 mb-1.5 flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 text-[#FFE066]" />
                <span>27 MECÂNICAS E INTERAÇÕES SECRETAS</span>
              </div>
              <h2
                className="font-display font-extrabold uppercase tracking-tight text-white leading-none mb-2 drop-shadow-sm"
                style={{ fontSize: 'clamp(1.85rem, 4.2vw, 3rem)' }}
              >
                <span>COMANDOS </span>
                <span className="text-vice-gradient">OCULTOS</span>
              </h2>
              <p className="font-display text-base sm:text-xl font-bold tracking-wide text-[#BE5F8C]">
                27 comandos úteis que o jogo não fala nos tutoriais · Funcionam a qualquer momento para Jason e Lucia.
              </p>
            </div>

            {/* Info Banner explaining that Hidden Commands do not block achievements */}
            <div className="rounded-2xl bg-[#222044]/90 border border-[#A34890]/80 p-5 sm:p-6 mb-10 shadow-xl shadow-[#090D20]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-mono-num font-bold uppercase tracking-wider text-[#00FF9D]">
                  LIBERADOS DESDE O INÍCIO · TROFÉUS E CONQUISTAS ATIVOS
                </div>
                <p className="text-xs sm:text-sm text-[#F4F4F8] leading-relaxed">
                  Diferente dos códigos de trapaça acima, estes 27 comandos ocultos são mecânicas nativas de jogabilidade no PS5 e Xbox Series X|S e não desativam conquistas ou o salvamento automático.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#090D20]/90 border border-[#7F4584]/80">
                  {renderPlayStationShapeSvg('triangle')}
                </span>
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#090D20]/90 border border-[#7F4584]/80">
                  {renderPlayStationShapeSvg('circle')}
                </span>
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#090D20]/90 border border-[#7F4584]/80">
                  {renderPlayStationShapeSvg('square')}
                </span>
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#090D20]/90 border border-[#7F4584]/80">
                  {renderPlayStationShapeSvg('cross')}
                </span>
              </div>
            </div>

            {/* 27 Hidden Commands Grouped into 4 Categories */}
            <div className="space-y-12">
              {GROUPED_HIDDEN_COMMAND_CATEGORIES.map((group) => (
                <div key={group.key} className="space-y-4">
                  {/* Category Header Row */}
                  <div className="flex items-center justify-between gap-4 px-1">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#BE5F8C] to-[#CC5E5A]"
                        aria-hidden="true"
                      />
                      <h3 className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-wider text-[#E17E78]">
                        {group.label}
                      </h3>
                    </div>
                    <span className="text-xs font-mono-num uppercase tracking-widest text-[#D1CFE2]/80">
                      {group.rightColumnHeader}
                    </span>
                  </div>

                  {/* Hidden Commands Cards inside Category */}
                  <motion.div
                    variants={cheatCardsContainerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.06 }}
                    className="space-y-3.5"
                  >
                    {group.items.map((cmd) => {
                      const isHighlighted = highlightedId === cmd.id;
                      return (
                        <motion.article
                          key={cmd.id}
                          id={`cheat-card-${cmd.id}`}
                          variants={cheatCardItemVariants}
                          className={`group relative rounded-xl bg-[#222044]/90 hover:bg-[#222044] border transition-colors duration-200 p-4 sm:p-5 shadow-lg overflow-hidden scroll-mt-24 ${
                            isHighlighted
                              ? 'border-[#E17E78] ring-2 ring-[#E17E78]/65 shadow-[0_0_28px_rgba(225,126,120,0.45)]'
                              : 'border-[#5A4078] hover:border-[#A34890]'
                          }`}
                        >
                          {/* Top subtle sunset highlight line on card */}
                          <div
                            className="absolute top-0 inset-x-0 h-[2px] opacity-75 group-hover:opacity-100 transition-opacity"
                            style={{
                              background:
                                'linear-gradient(90deg, transparent 0%, #A34890 30%, #E17E78 50%, #A34890 70%, transparent 100%)',
                            }}
                            aria-hidden="true"
                          />

                          {/* Row 1: Number Badge + Command Title + Button Summary */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 mb-2">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="inline-flex items-center justify-center w-8 h-7 rounded-md bg-[#5A4078]/65 border border-[#BE5F8C]/50 font-mono-num text-xs font-bold text-[#E17E78] shrink-0">
                                {cmd.number}
                              </span>
                              <h4 className="font-sans text-lg sm:text-xl font-bold text-white tracking-tight">
                                {cmd.name}
                              </h4>
                            </div>
                            <span className="text-xs sm:text-sm font-medium text-[#E17E78] sm:text-right">
                              {cmd.contextLabel}
                            </span>
                          </div>

                          {/* Row 2: Detailed Description */}
                          <p className="text-xs sm:text-sm text-[#D1CFE2] leading-relaxed mb-3.5">
                            {cmd.description}
                          </p>

                          {/* Row 3: Controller Shapes & Button Badges */}
                          <div
                            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
                            aria-label={`Atalho no controle: ${cmd.contextLabel}`}
                          >
                            {cmd.tokens.map((tok, idx) =>
                              renderHiddenCommandToken(tok, cmd.id, idx)
                            )}
                          </div>
                        </motion.article>
                      );
                    })}
                  </motion.div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Reference Bar */}
          <div className="mt-12 pt-6 border-t border-[#5A4078]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono-num uppercase tracking-wider text-[#D1CFE2]/80">
            <span>CHEATS (17) + COMANDOS OCULTOS (27) · PS5 &amp; XBOX SERIES X|S</span>
            <button
              type="button"
              onClick={onBackToHub}
              className="text-[#E17E78] hover:text-white transition-colors cursor-pointer"
            >
              ← RETORNAR PARA A TELA INICIAL DO HUB
            </button>
          </div>
        </div>
      </section>
    );
  }
);
