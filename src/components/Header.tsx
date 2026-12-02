import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X, ArrowRight } from 'lucide-react';
import {
  CHEAT_CODES,
  HIDDEN_COMMANDS,
  filterCheatCodes,
  filterHiddenCommands,
  formatDPadArrow,
} from '../utils/cheatCodesData';

interface HeaderProps {
  onSelectCommandId: (commandId: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onSelectCommandId }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isExpanded) {
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
    }
  }, [isExpanded]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsExpanded(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsExpanded(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const trimmedQuery = query.trim();
  const matchingCheats = trimmedQuery
    ? filterCheatCodes(CHEAT_CODES, 'todos', trimmedQuery)
    : [];
  const matchingHiddenCommands = trimmedQuery
    ? filterHiddenCommands(HIDDEN_COMMANDS, trimmedQuery)
    : [];
  const totalResultsCount =
    matchingCheats.length + matchingHiddenCommands.length;

  const handleChooseItem = (id: string) => {
    setIsExpanded(false);
    setQuery('');
    onSelectCommandId(id);
  };

  return (
    <div className="absolute top-0 inset-x-0 z-40 pointer-events-none">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 flex justify-end">
        <div
          ref={containerRef}
          className="pointer-events-auto relative flex flex-col items-end"
        >
          {/* Expandable Magnifying Glass Search Pill */}
          <motion.div
            initial={false}
            animate={{
              width: isExpanded ? 240 : 40,
            }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="h-10 rounded-xl bg-[#161530]/85 hover:bg-[#1E1C3F]/90 border border-[#A34890]/75 focus-within:border-[#E17E78] shadow-[0_0_20px_rgba(9,13,32,0.65)] backdrop-blur-md overflow-hidden flex items-center"
          >
            <button
              type="button"
              onClick={() => {
                if (!isExpanded) {
                  setIsExpanded(true);
                } else if (!trimmedQuery) {
                  setIsExpanded(false);
                } else {
                  inputRef.current?.focus();
                }
              }}
              aria-label="Pesquisar comando oculto"
              title="Pesquisar comando oculto"
              className="w-10 h-10 flex items-center justify-center shrink-0 cursor-pointer focus:outline-none"
            >
              <Search className="w-4 h-4 text-[#E17E78]" />
            </button>

            {isExpanded && (
              <div className="flex-1 flex items-center pr-2.5 min-w-0">
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Pesquisar..."
                  aria-label="Pesquisar"
                  className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-[#D1CFE2]/60 focus:outline-none truncate"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    aria-label="Limpar busca"
                    className="p-1 text-[#D1CFE2]/70 hover:text-white transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </motion.div>

          {/* Dropdown Balloon Below the Expanded Search Bar (Appears ONLY when user types) */}
          <AnimatePresence>
            {isExpanded && trimmedQuery.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="mt-2 w-[280px] sm:w-[320px] rounded-2xl bg-[#161530]/92 backdrop-blur-xl border border-[#5A4078]/85 shadow-[0_16px_40px_rgba(9,13,32,0.85)] overflow-hidden"
              >
                {totalResultsCount === 0 ? (
                  <div className="px-4 py-4 text-center">
                    <p className="text-xs font-medium text-[#D1CFE2]">
                      Nenhum comando encontrado
                    </p>
                  </div>
                ) : (
                  <div className="max-h-64 overflow-y-auto divide-y divide-[#5A4078]/35">
                    {matchingCheats.map((code) => (
                      <button
                        key={code.id}
                        type="button"
                        onClick={() => handleChooseItem(code.id)}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-[#5A4078]/45 transition-colors flex items-center justify-between gap-3 group cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-xs sm:text-sm font-bold text-white group-hover:text-[#E17E78] transition-colors truncate">
                              {code.name}
                            </span>
                            <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#222044] text-[#BE5F8C] border border-[#5A4078]/60 shrink-0">
                              Cheat
                            </span>
                          </div>
                          <p className="text-[11px] font-mono-num text-[#D1CFE2]/85 truncate">
                            {code.sequence.map(formatDPadArrow).join(' ')}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#BE5F8C] group-hover:text-[#E17E78] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    ))}
                    {matchingHiddenCommands.map((cmd) => (
                      <button
                        key={cmd.id}
                        type="button"
                        onClick={() => handleChooseItem(cmd.id)}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-[#5A4078]/45 transition-colors flex items-center justify-between gap-3 group cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-xs sm:text-sm font-bold text-white group-hover:text-[#E17E78] transition-colors truncate">
                              #{cmd.number} {cmd.name}
                            </span>
                            <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#222044] text-[#E17E78] border border-[#5A4078]/60 shrink-0">
                              Oculto
                            </span>
                          </div>
                          <p className="text-[11px] font-mono-num text-[#D1CFE2]/85 truncate">
                            {cmd.contextLabel}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#BE5F8C] group-hover:text-[#E17E78] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
