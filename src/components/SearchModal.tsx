import React, { useEffect, useRef, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import {
  PORTAL_SEARCH_ITEMS,
  PortalSearchItem,
  ReservedModuleKey,
  SectionId,
  filterPortalSections,
} from '../utils/hubNavigation';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (sectionId: SectionId) => void;
  onSelectReservedModule: (key: ReservedModuleKey) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectResult,
  onSelectReservedModule,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredItems = filterPortalSections(PORTAL_SEARCH_ITEMS, query);

  const handleItemClick = (item: PortalSearchItem) => {
    onClose();
    if (
      item.sectionId === 'mapa' ||
      item.sectionId === 'comandos' ||
      item.sectionId === 'guia'
    ) {
      onSelectReservedModule(item.sectionId);
      return;
    }
    onSelectResult(item.sectionId);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#090D20]/85 backdrop-blur-md transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Panel */}
      <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-[#222044] border border-[#5A4078] shadow-2xl overflow-hidden">
        {/* Top Sunset Accent Line */}
        <div
          className="h-1 w-full"
          style={{
            background:
              'linear-gradient(90deg, #7F4584 0%, #A34890 35%, #CC5E5A 70%, #E17E78 100%)',
          }}
        />

        <div className="p-4 sm:p-6 border-b border-[#5A4078]/60">
          <div className="flex items-center justify-between mb-3">
            <h2
              id="search-modal-title"
              className="font-display text-lg font-bold uppercase tracking-wider text-white"
            >
              Pesquisar no Portal GTA6 ALL
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar pesquisa"
              className="p-1.5 rounded-lg text-[#D1CFE2] hover:text-white hover:bg-[#5A4078]/40 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex items-center">
            <Search className="w-5 h-5 text-[#E17E78] absolute left-4 pointer-events-none" />
            <label htmlFor="portal-search-input" className="sr-only">
              Buscar seções ou módulos do GTA6 ALL
            </label>
            <input
              id="portal-search-input"
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por Mapa Interativo, Comandos Ocultos, Guia GTA VI..."
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[#090D20] text-white placeholder-[#D1CFE2]/50 border border-[#5A4078] focus:border-[#E17E78] focus:outline-none text-sm sm:text-base transition-colors"
            />
          </div>
        </div>

        {/* Results List */}
        <div className="p-4 sm:p-6 max-h-[60vh] overflow-y-auto space-y-3">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-base font-medium text-white mb-1">
                Nenhum resultado encontrado para &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs sm:text-sm text-[#D1CFE2]">
                Tente pesquisar por Mapa, Comandos, Guia ou Vice City.
              </p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleItemClick(item)}
                className="w-full text-left p-4 rounded-xl bg-[#090D20]/70 hover:bg-[#090D20] border border-[#5A4078]/60 hover:border-[#BE5F8C] transition-all flex items-center justify-between gap-4 group cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#E17E78] mb-1">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D1CFE2]">{item.status}</span>
                  </div>
                  <div className="font-display text-xl font-bold uppercase tracking-wide text-white group-hover:text-[#E17E78] transition-colors">
                    {item.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[#D1CFE2] mt-1 line-clamp-2">
                    {item.description}
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 text-[#BE5F8C] group-hover:text-[#E17E78] group-hover:translate-x-1 transition-all shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
