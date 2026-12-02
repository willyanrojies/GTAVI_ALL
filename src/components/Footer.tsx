import React from 'react';
import { NAV_ITEMS, NavItem, ReservedModuleKey } from '../utils/hubNavigation';

interface FooterProps {
  onNavigate: (item: NavItem) => void;
  onSelectModule: (key: ReservedModuleKey) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onSelectModule,
}) => {
  const handleFooterNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    e.preventDefault();
    if (item.id === 'mapa') {
      onSelectModule('mapa');
      return;
    }
    if (item.id === 'comandos') {
      onSelectModule('comandos');
      return;
    }
    onNavigate(item);
  };

  return (
    <footer
      id="sobre"
      className="relative z-10 text-[#D1CFE2] py-6 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Fan Disclaimer without Logo */}
          <p className="text-[11px] sm:text-xs text-[#F4F4F8]/80 text-center sm:text-left drop-shadow-[0_1px_6px_rgba(9,13,32,0.9)]">
            Portal independente de fãs sobre Grand Theft Auto VI, sem vínculo
            oficial com a Rockstar Games.
          </p>

          {/* Compact Inline Navigation Links */}
          <nav
            className="flex flex-wrap items-center justify-center gap-4 text-xs"
            aria-label="Links do rodapé"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleFooterNav(e, item)}
                className="text-[#D1CFE2]/80 hover:text-[#E17E78] transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
};
