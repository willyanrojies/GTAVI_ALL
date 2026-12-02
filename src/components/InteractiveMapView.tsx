/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Crosshair,
  DollarSign,
  Eye,
  EyeOff,
  Layers,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  filterLeonidaLocations,
  getCachedLeonidaMapAssets,
  getLeonidaTileUrl,
  LeonidaCategory,
  LeonidaGroup,
  LeonidaMapDataset,
  LeonidaRegion,
  normalizeSearchText,
  preloadLeonidaMapAssets,
  PreparedLeonidaDataset,
  PreparedLeonidaLocation,
  SpriteRect,
  translateCategoryTitle,
  translateFeatureItem,
  translateGroupTitle,
  translateSectionTitle,
  translateSecurityLevel,
  translateStealableItem,
  translateStyleOrSpecialty,
} from '../utils/leonidaMapUtils';

interface InteractiveMapViewProps {
  onBackToHub: () => void;
}

const FOUND_STORAGE_KEY = 'gta6all_leonida_found_locations_v1';

/**
 * Renders an authentic category icon from the MapGenie GTA 6 sprite atlas
 * (`public/assets/leonida-icon-atlas.png`) for sidebar buttons and popup headers.
 */
const CategorySpriteIcon = React.memo(function CategorySpriteIcon({
  sprite,
  atlasUrl,
  atlasWidth,
  atlasHeight,
  size = 20,
  fallbackColor = '#ff4dc6',
}: {
  sprite: SpriteRect | null;
  atlasUrl: string;
  atlasWidth: number;
  atlasHeight: number;
  size?: number;
  fallbackColor?: string;
}) {
  if (!sprite || sprite.w <= 0 || sprite.h <= 0) {
    return (
      <span
        className="inline-block rounded-full shrink-0 border border-white/40"
        style={{
          width: size * 0.65,
          height: size * 0.65,
          backgroundColor: fallbackColor,
        }}
      />
    );
  }

  const scale = size / sprite.w;
  const bgWidth = atlasWidth * scale;
  const bgHeight = atlasHeight * scale;
  const bgPosX = -sprite.x * scale;
  const bgPosY = -sprite.y * scale;

  return (
    <span
      className="inline-block shrink-0 select-none pointer-events-none"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundImage: `url(${atlasUrl})`,
        backgroundSize: `${bgWidth}px ${bgHeight}px`,
        backgroundPosition: `${bgPosX}px ${bgPosY}px`,
        backgroundRepeat: 'no-repeat',
      }}
    />
  );
});

/**
 * Memoized Floating Categories & Search Drawer so 60fps map panning/zooming never re-renders the 70+ category buttons.
 */
const MapCategoriesDrawer = React.memo(function MapCategoriesDrawer({
  dataset,
  categoriesById,
  regionsById,
  activeCategoryIds,
  foundCount,
  filteredCount,
  searchQuery,
  quickSearchMatches,
  collapsedSections,
  collapsedGroups,
  onClose,
  onSearchChange,
  onResetDefaultCategories,
  onShowAllCategories,
  onHideAllCategories,
  onToggleSection,
  onToggleGroupCollapse,
  onToggleGroupAll,
  onToggleCategory,
  onFocusLocation,
}: {
  dataset: LeonidaMapDataset;
  categoriesById: Map<number, LeonidaCategory>;
  regionsById: Map<number, LeonidaRegion>;
  activeCategoryIds: Set<number>;
  foundCount: number;
  filteredCount: number;
  searchQuery: string;
  quickSearchMatches: PreparedLeonidaLocation[];
  collapsedSections: Set<number>;
  collapsedGroups: Set<number>;
  onClose: () => void;
  onSearchChange: (q: string) => void;
  onResetDefaultCategories: () => void;
  onShowAllCategories: () => void;
  onHideAllCategories: () => void;
  onToggleSection: (sectionId: number) => void;
  onToggleGroupCollapse: (groupId: number) => void;
  onToggleGroupAll: (group: LeonidaGroup) => void;
  onToggleCategory: (catId: number) => void;
  onFocusLocation: (loc: PreparedLeonidaLocation) => void;
}) {
  return (
    <aside
      data-map-ui="true"
      className="absolute bottom-20 left-5 z-40 w-[330px] sm:w-[365px] max-h-[calc(100vh-160px)] flex flex-col rounded-2xl bg-[#161530]/82 backdrop-blur-xl border border-[#5A4078]/75 shadow-[0_20px_55px_rgba(0,0,0,0.65)] overflow-hidden pointer-events-auto animate-in fade-in slide-in-from-bottom-3 duration-200"
    >
      {/* Header + Icon-Only Quick Filters + Search */}
      <div className="px-4 pt-3.5 pb-3 border-b border-white/10 bg-gradient-to-b from-[#201A42]/80 to-transparent">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-white">
            <MapIcon className="w-4 h-4 text-[#FF73B5]" />
            <span>Filtros do Mapa</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu do mapa"
            className="p-1.5 rounded-full bg-white/8 hover:bg-white/15 text-[#C7C2DC] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Icon-Only Quick Filter Row: Map (Principais) / Green Eye (Mostrar Tudo) / Crossed Eye (Ocultar Tudo) */}
        <div className="grid grid-cols-3 gap-2 mt-2.5">
          <button
            type="button"
            onClick={onResetDefaultCategories}
            title="Exibir apenas os pontos principais padrão"
            aria-label="Pontos principais padrão"
            className="flex items-center justify-center py-2 px-3 rounded-xl bg-gradient-to-r from-[#8E3572]/85 to-[#59297A]/85 hover:from-[#A34890] hover:to-[#6C3494] border border-[#FF73B5]/45 text-white transition-all cursor-pointer shadow-sm"
          >
            <MapIcon className="w-4 h-4 text-[#FFE066]" />
          </button>
          <button
            type="button"
            onClick={onShowAllCategories}
            title="Mostrar todas as categorias"
            aria-label="Mostrar tudo"
            className="flex items-center justify-center py-2 px-3 rounded-xl bg-[#232044]/80 hover:bg-[#2E2A57] border border-white/12 text-white transition-colors cursor-pointer shadow-sm"
          >
            <Eye className="w-4 h-4 text-[#00FF88]" />
          </button>
          <button
            type="button"
            onClick={onHideAllCategories}
            title="Ocultar todas as categorias"
            aria-label="Ocultar tudo"
            className="flex items-center justify-center py-2 px-3 rounded-xl bg-[#232044]/80 hover:bg-[#2E2A57] border border-white/12 text-[#D5D2E4] transition-colors cursor-pointer shadow-sm"
          >
            <EyeOff className="w-4 h-4 text-[#FF6B8B]" />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mt-2.5">
          <Search className="w-4 h-4 text-[#B6B1CC] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Pesquisar locais, postos, lojas, bancos..."
            aria-label="Pesquisar locais no mapa"
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#0B0A1A]/75 border border-white/15 focus:border-[#FF73B5] focus:outline-none text-xs text-white placeholder-[#8D88A8] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A7A2C2] hover:text-white cursor-pointer"
              aria-label="Limpar pesquisa"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Categories & Search Results */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 custom-scrollbar">
        {/* Live Search Results List when user types */}
        {searchQuery.trim() !== '' && (
          <div className="rounded-xl bg-[#1A1836]/85 border border-[#FF73B5]/35 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between px-1 pb-1 border-b border-white/10">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF73B5]">
                Resultados no Mapa ({quickSearchMatches.length})
              </span>
              <span className="text-[10px] text-[#A8A3C2]">Clique para focar</span>
            </div>
            {quickSearchMatches.length === 0 ? (
              <p className="text-xs text-[#A8A3C2] py-3 text-center">
                Nenhum local encontrado para &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                {quickSearchMatches.map((loc) => {
                  const cat = categoriesById.get(loc.c);
                  const reg = loc.r ? regionsById.get(loc.r) : null;
                  const details = loc.parsedDetails;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => onFocusLocation(loc)}
                      className="w-full text-left px-2.5 py-2 rounded-lg bg-[#121026]/80 hover:bg-[#292452] border border-white/8 hover:border-[#FF73B5]/40 transition-colors flex items-start gap-2.5 cursor-pointer"
                    >
                      <CategorySpriteIcon
                        sprite={cat?.glyph || null}
                        atlasUrl={dataset.atlas.url}
                        atlasWidth={dataset.atlas.width}
                        atlasHeight={dataset.atlas.height}
                        size={18}
                        fallbackColor={cat?.color}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white truncate">
                          {loc.t}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[10px] text-[#BDB8D6]">
                          <span>{cat ? translateCategoryTitle(cat.title) : ''}</span>
                          {reg && <span>• {reg.title}</span>}
                          {details.takeValue && (
                            <span className="text-[#00FF9D] font-semibold">
                              • {details.takeValue}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Sections -> Groups -> Categories Hierarchy */}
        {dataset.sections.map((section) => {
          const sectionGroups = dataset.groups.filter(
            (g) => g.sectionId === section.id
          );
          const isSectionCollapsed = collapsedSections.has(section.id);

          return (
            <div key={section.id} className="space-y-2">
              <button
                type="button"
                onClick={() => onToggleSection(section.id)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#211E42]/85 hover:bg-[#2B2754] border border-white/10 text-xs font-extrabold uppercase tracking-widest text-[#FF8C69] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#FF73B5]" />
                  {translateSectionTitle(section.title)}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#C4BFD9] transition-transform duration-200 ${
                    isSectionCollapsed ? '-rotate-90' : 'rotate-0'
                  }`}
                />
              </button>

              {!isSectionCollapsed && (
                <div className="space-y-2.5 pl-0.5">
                  {sectionGroups.map((group) => {
                    const isGroupCollapsed = collapsedGroups.has(group.id);
                    const activeInGroup = group.categories.filter((c) =>
                      activeCategoryIds.has(c.id)
                    ).length;

                    return (
                      <div
                        key={group.id}
                        className="rounded-xl bg-[#181633]/80 border border-white/10 overflow-hidden"
                      >
                        <div className="flex items-center justify-between px-3 py-2 bg-[#1F1C3F]/75 border-b border-white/8">
                          <button
                            type="button"
                            onClick={() => onToggleGroupCollapse(group.id)}
                            className="flex items-center gap-1.5 text-left text-xs font-bold uppercase tracking-wider text-white hover:text-[#FF73B5] transition-colors cursor-pointer flex-1 min-w-0"
                          >
                            <ChevronDown
                              className={`w-3.5 h-3.5 shrink-0 text-[#A8A3C2] transition-transform ${
                                isGroupCollapsed ? '-rotate-90' : 'rotate-0'
                              }`}
                            />
                            <span className="truncate">
                              {translateGroupTitle(group.title)}
                            </span>
                            {activeInGroup > 0 && (
                              <span className="ml-1 text-[10px] font-mono text-[#00FF9D]">
                                ({activeInGroup}/{group.categories.length})
                              </span>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleGroupAll(group)}
                            className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-white/8 hover:bg-white/15 text-[#D1CCE8] transition-colors cursor-pointer shrink-0"
                            title="Alternar todas as categorias deste grupo"
                          >
                            {activeInGroup === group.categories.length
                              ? 'Ocultar'
                              : 'Ativar'}
                          </button>
                        </div>

                        {!isGroupCollapsed && (
                          <div className="grid grid-cols-2 gap-1 p-1.5">
                            {group.categories.map((cat) => {
                              const isActive = activeCategoryIds.has(cat.id);
                              const ptTitle = translateCategoryTitle(cat.title);
                              return (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() => onToggleCategory(cat.id)}
                                  title={ptTitle}
                                  className={`group flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg text-left transition-all cursor-pointer border ${
                                    isActive
                                      ? 'bg-[#292452]/95 border-white/20 text-white shadow-sm'
                                      : 'bg-[#121024]/50 border-transparent text-[#8580A1] opacity-60 hover:opacity-90 hover:bg-[#1D1A3A]/60'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <CategorySpriteIcon
                                      sprite={cat.glyph}
                                      atlasUrl={dataset.atlas.url}
                                      atlasWidth={dataset.atlas.width}
                                      atlasHeight={dataset.atlas.height}
                                      size={20}
                                      fallbackColor={cat.color}
                                    />
                                    <span
                                      className={`text-[11px] font-medium leading-tight truncate ${
                                        isActive
                                          ? 'text-white'
                                          : 'line-through decoration-white/30'
                                      }`}
                                    >
                                      {ptTitle}
                                    </span>
                                  </div>

                                  <span
                                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                                      isActive
                                        ? 'bg-black/35 text-[#E4E0F5]'
                                        : 'text-[#6E698A]'
                                    }`}
                                  >
                                    {cat.count}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Status */}
      <div className="px-4 py-2.5 border-t border-white/10 bg-[#0F0E22]/80 flex items-center justify-between text-[11px] text-[#B8B3D1]">
        <span>
          Visíveis:{' '}
          <strong className="text-white font-mono">
            {filteredCount.toLocaleString('pt-BR')}
          </strong>{' '}
          / {dataset.locations.length.toLocaleString('pt-BR')}
        </span>
        <span>
          Encontrados:{' '}
          <strong className="text-[#00FF9D] font-mono">{foundCount}</strong>
        </span>
      </div>
    </aside>
  );
});

/**
 * Memoized Floating Progress Tracker Drawer so map pan/zoom never re-renders it.
 */
const MapProgressDrawer = React.memo(function MapProgressDrawer({
  totalLocationsCount,
  highValueRobberies,
  categoriesById,
  foundLocationIds,
  onClose,
  onFocusLocation,
  onResetFound,
}: {
  totalLocationsCount: number;
  highValueRobberies: PreparedLeonidaLocation[];
  categoriesById: Map<number, LeonidaCategory>;
  foundLocationIds: Set<number>;
  onClose: () => void;
  onFocusLocation: (loc: PreparedLeonidaLocation) => void;
  onResetFound: () => void;
}) {
  return (
    <aside
      data-map-ui="true"
      className="absolute bottom-20 left-5 z-40 w-[320px] sm:w-[340px] max-h-[calc(100vh-160px)] flex flex-col rounded-2xl bg-[#161530]/82 backdrop-blur-xl border border-[#5A4078]/75 shadow-[0_20px_55px_rgba(0,0,0,0.65)] overflow-hidden pointer-events-auto animate-in fade-in slide-in-from-bottom-3 duration-200"
    >
      <div className="px-4 pt-3.5 pb-3 border-b border-white/10 bg-gradient-to-b from-[#201A42]/80 to-transparent flex items-start justify-between gap-2">
        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#00FF9D]" />
            <span>Rastreador de Progresso</span>
          </h2>
          <p className="text-[11px] text-[#B6B1CC] mt-1">
            Acompanhe seus roubos e locais descobertos em Leonida.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar rastreador de progresso"
          className="p-1.5 rounded-full bg-white/8 hover:bg-white/15 text-[#C7C2DC] hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {/* Overall Progress Card */}
        <div className="rounded-xl bg-[#1C193A]/85 border border-white/12 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#C7C2DC] font-semibold">Progresso Total</span>
            <span className="font-mono font-bold text-[#00FF9D]">
              {foundLocationIds.size} / {totalLocationsCount}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FF52A2] to-[#00FF9D] transition-all duration-300"
              style={{
                width: `${
                  totalLocationsCount > 0
                    ? Math.min(
                        100,
                        (foundLocationIds.size / totalLocationsCount) * 100
                      )
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        {/* Quick Jump to High-Value Robberies */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#FFE066] flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5" />
            <span>Maiores Roubos (Bancos e Joalherias)</span>
          </div>
          <div className="space-y-1.5">
            {highValueRobberies.map((loc) => {
              const cat = categoriesById.get(loc.c);
              const details = loc.parsedDetails;
              const isFound = foundLocationIds.has(loc.id);
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onFocusLocation(loc)}
                  className="w-full text-left p-2 rounded-lg bg-[#1A1836]/85 hover:bg-[#26224E] border border-white/10 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-bold truncate ${
                        isFound ? 'line-through text-[#8B86A8]' : 'text-white'
                      }`}
                    >
                      {loc.t}
                    </div>
                    <div className="text-[10px] text-[#00FF9D] font-mono">
                      {details.takeValue ||
                        (cat ? translateCategoryTitle(cat.title) : '')}
                    </div>
                  </div>
                  <Crosshair className="w-3.5 h-3.5 text-[#FF73B5] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        {foundLocationIds.size > 0 && (
          <button
            type="button"
            onClick={onResetFound}
            className="w-full py-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-xs font-bold uppercase tracking-wider text-red-200 transition-colors cursor-pointer"
          >
            Resetar Progresso ({foundLocationIds.size})
          </button>
        )}
      </div>
    </aside>
  );
});

export function InteractiveMapView({ onBackToHub }: InteractiveMapViewProps) {
  const initialCached = useMemo(() => getCachedLeonidaMapAssets(), []);

  const [prepared, setPrepared] = useState<PreparedLeonidaDataset | null>(
    initialCached
  );
  const [isLoading, setIsLoading] = useState(!initialCached);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Preloaded HTMLImageElement for the sprite atlas so canvas pin drawing is 60fps
  const atlasImageRef = useRef<HTMLImageElement | null>(
    initialCached?.atlasImage || null
  );
  const [atlasLoadedVersion, setAtlasLoadedVersion] = useState(
    initialCached?.atlasImage ? 1 : 0
  );

  // Floating Drawers state — both closed by default for an uncluttered full-screen map
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(false);
  const [isRightTrackerOpen, setIsRightTrackerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Set<number>>(new Set());
  const [collapsedSections, setCollapsedSections] = useState<Set<number>>(
    // Collapse all 3 tabs (Locais = 8, Colecionáveis = 6, Atividades = 7) by default for a clean initial view
    new Set([8, 6, 7])
  );

  // Map mode & interactivity state — opens in NIGHT mode ('night') by default, with 360° spin counter
  const [mapMode, setMapMode] = useState<'day' | 'night'>('night');
  const [modeRotationDeg, setModeRotationDeg] = useState(0);
  const [touchFindMode, setTouchFindMode] = useState(false);
  const [showRegionLabels, setShowRegionLabels] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Active Categories & Found Locations
  const [activeCategoryIds, setActiveCategoryIds] = useState<Set<number>>(
    () =>
      initialCached
        ? new Set(initialCached.defaultActiveCategoryIds)
        : new Set()
  );
  const [foundLocationIds, setFoundLocationIds] = useState<Set<number>>(() => {
    try {
      const saved = window.localStorage.getItem(FOUND_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return new Set<number>(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
    return new Set<number>();
  });

  // Selected & Hovered Location for Popup Card & Canvas Tooltip
  const [selectedLocation, setSelectedLocation] =
    useState<PreparedLeonidaLocation | null>(null);
  const [hoveredLocation, setHoveredLocation] =
    useState<PreparedLeonidaLocation | null>(null);
  const hoveredIdRef = useRef<number | null>(null);

  // Camera state in normalized Leonida unit coordinates:
  // u in [0, 1], v in [0, 1], zoom in [9.2, 16]
  const [camera, setCamera] = useState<{ u: number; v: number; zoom: number }>({
    u: 0.565,
    v: 0.515,
    zoom: 10.6,
  });
  const cameraRef = useRef(camera);
  cameraRef.current = camera;
  const pendingCameraRef = useRef<{ u: number; v: number; zoom: number } | null>(
    null
  );
  const cameraRafRef = useRef<number | null>(null);
  const cameraAnimRafRef = useRef<number | null>(null);
  const hoverRafRef = useRef<number | null>(null);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const markerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasCtxRef = useRef<CanvasRenderingContext2D | null>(null);
  const rootContainerRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>(
    {
      width: 1280,
      height: 800,
    }
  );

  // Drag panning state
  const dragStateRef = useRef<{
    isDragging: boolean;
    startX: number;
    startY: number;
    startU: number;
    startV: number;
    moved: boolean;
  }>({
    isDragging: false,
    startX: 0,
    startY: 0,
    startU: 0.5,
    startV: 0.5,
    moved: false,
  });

  const cancelCameraAnimation = useCallback(() => {
    if (cameraAnimRafRef.current !== null) {
      window.cancelAnimationFrame(cameraAnimRafRef.current);
      cameraAnimRafRef.current = null;
    }
  }, []);

  // Cleanup any pending rAFs on unmount
  useEffect(() => {
    return () => {
      if (cameraRafRef.current !== null) {
        window.cancelAnimationFrame(cameraRafRef.current);
      }
      if (cameraAnimRafRef.current !== null) {
        window.cancelAnimationFrame(cameraAnimRafRef.current);
      }
      if (hoverRafRef.current !== null) {
        window.cancelAnimationFrame(hoverRafRef.current);
      }
    };
  }, []);

  // Schedule a vsync-coalesced camera update (max 1 React render per animation frame)
  const scheduleCameraUpdate = useCallback(
    (nextCam: { u: number; v: number; zoom: number }) => {
      pendingCameraRef.current = nextCam;
      cameraRef.current = nextCam;
      if (cameraRafRef.current === null) {
        cameraRafRef.current = window.requestAnimationFrame(() => {
          cameraRafRef.current = null;
          if (pendingCameraRef.current) {
            setCamera(pendingCameraRef.current);
          }
        });
      }
    },
    []
  );

  // Smoothly glide camera from current position/zoom to target position/zoom
  const animateCameraTo = useCallback(
    (
      targetCam: { u: number; v: number; zoom: number },
      durationMs = 340
    ) => {
      cancelCameraAnimation();

      const startU = cameraRef.current.u;
      const startV = cameraRef.current.v;
      const startZoom = cameraRef.current.zoom;

      const deltaU = targetCam.u - startU;
      const deltaV = targetCam.v - startV;
      const deltaZoom = targetCam.zoom - startZoom;

      if (
        Math.abs(deltaU) < 0.00001 &&
        Math.abs(deltaV) < 0.00001 &&
        Math.abs(deltaZoom) < 0.001
      ) {
        scheduleCameraUpdate(targetCam);
        return;
      }

      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, Math.max(0, elapsed / durationMs));
        // Cubic ease-out for a snappy, fluid camera glide
        const ease = 1 - Math.pow(1 - t, 3);

        const nextCam = {
          u: startU + deltaU * ease,
          v: startV + deltaV * ease,
          zoom: startZoom + deltaZoom * ease,
        };

        pendingCameraRef.current = nextCam;
        cameraRef.current = nextCam;
        setCamera(nextCam);

        if (t < 1) {
          cameraAnimRafRef.current = window.requestAnimationFrame(step);
        } else {
          cameraAnimRafRef.current = null;
        }
      };

      cameraAnimRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelCameraAnimation, scheduleCameraUpdate]
  );

  // Persist found locations
  useEffect(() => {
    try {
      window.localStorage.setItem(
        FOUND_STORAGE_KEY,
        JSON.stringify(Array.from(foundLocationIds))
      );
    } catch {
      // Ignore storage errors
    }
  }, [foundLocationIds]);

  // Measure viewport
  useEffect(() => {
    const updateSize = () => {
      if (viewportRef.current) {
        const rect = viewportRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setViewportSize((prev) =>
            Math.abs(prev.width - rect.width) > 0.5 ||
            Math.abs(prev.height - rect.height) > 0.5
              ? { width: rect.width, height: rect.height }
              : prev
          );
        }
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });
    const resizeObserver = new ResizeObserver(updateSize);
    if (viewportRef.current) {
      resizeObserver.observe(viewportRef.current);
    }
    return () => {
      window.removeEventListener('resize', updateSize);
      resizeObserver.disconnect();
    };
  }, []);

  // Load or use preloaded Leonida dataset & sprite atlas image
  useEffect(() => {
    let cancelled = false;

    const ensureAtlasLoaded = (data: PreparedLeonidaDataset) => {
      if (data.atlasImage && data.atlasImage.complete) {
        atlasImageRef.current = data.atlasImage;
        setAtlasLoadedVersion((v) => v + 1);
        return;
      }
      const img = new Image();
      img.decoding = 'async';
      img.src = data.dataset.atlas.url;
      img.onload = () => {
        if (!cancelled) {
          data.atlasImage = img;
          atlasImageRef.current = img;
          setAtlasLoadedVersion((v) => v + 1);
        }
      };
    };

    if (initialCached) {
      ensureAtlasLoaded(initialCached);
      return () => {
        cancelled = true;
      };
    }

    setIsLoading(true);
    preloadLeonidaMapAssets()
      .then((data) => {
        if (cancelled) return;
        setPrepared(data);
        setActiveCategoryIds(new Set(data.defaultActiveCategoryIds));
        setIsLoading(false);
        ensureAtlasLoaded(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(
          err instanceof Error ? err.message : 'Erro ao carregar mapa'
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialCached]);

  const dataset = prepared?.dataset || null;
  const categoriesById = useMemo(
    () => prepared?.categoriesById || new Map<number, LeonidaCategory>(),
    [prepared]
  );
  const groupsById = useMemo(
    () => prepared?.groupsById || new Map<number, LeonidaGroup>(),
    [prepared]
  );
  const regionsById = useMemo(
    () => prepared?.regionsById || new Map<number, LeonidaRegion>(),
    [prepared]
  );
  const allCategoryIds = useMemo(
    () => prepared?.allCategoryIds || [],
    [prepared]
  );
  const locationsWithUV = useMemo(
    () => prepared?.locationsWithUV || [],
    [prepared]
  );
  const regionsWithUV = useMemo(
    () => prepared?.regionsWithUV || [],
    [prepared]
  );
  const highValueRobberies = useMemo(
    () => prepared?.highValueRobberies || [],
    [prepared]
  );

  // Filter active locations using precomputed search haystacks
  const filteredLocations = useMemo<PreparedLeonidaLocation[]>(() => {
    if (!prepared) return [];
    return filterLeonidaLocations(
      locationsWithUV,
      activeCategoryIds,
      searchQuery,
      categoriesById,
      regionsById
    );
  }, [
    prepared,
    locationsWithUV,
    activeCategoryIds,
    searchQuery,
    categoriesById,
    regionsById,
  ]);

  // Compute world pixel size at current camera zoom
  const worldSizePx = useMemo(() => {
    return 256 * Math.pow(2, camera.zoom - 8);
  }, [camera.zoom]);

  // Convert normalized unit (u, v) to viewport screen (x, y)
  const unitToScreen = useCallback(
    (u: number, v: number) => {
      const x = viewportSize.width / 2 + (u - camera.u) * worldSizePx;
      const y = viewportSize.height / 2 + (v - camera.v) * worldSizePx;
      return { x, y };
    },
    [viewportSize.width, viewportSize.height, camera.u, camera.v, worldSizePx]
  );

  // Determine visible locations inside the current viewport (with margin)
  const visibleViewportLocations = useMemo<PreparedLeonidaLocation[]>(() => {
    const marginPx = 48;
    const minU = camera.u - (viewportSize.width / 2 + marginPx) / worldSizePx;
    const maxU = camera.u + (viewportSize.width / 2 + marginPx) / worldSizePx;
    const minV = camera.v - (viewportSize.height / 2 + marginPx) / worldSizePx;
    const maxV = camera.v + (viewportSize.height / 2 + marginPx) / worldSizePx;

    const out: PreparedLeonidaLocation[] = [];
    for (let i = 0; i < filteredLocations.length; i++) {
      const loc = filteredLocations[i];
      if (loc.u >= minU && loc.u <= maxU && loc.v >= minV && loc.v <= maxV) {
        out.push(loc);
      }
    }
    return out;
  }, [filteredLocations, camera.u, camera.v, viewportSize, worldSizePx]);

  // Original icon size on canvas depending on zoom level
  const pinDiameter = useMemo(() => {
    return camera.zoom >= 13.5 ? 28 : camera.zoom >= 11.5 ? 24 : 20;
  }, [camera.zoom]);

  // HARDWARE-ACCELERATED HTML5 CANVAS MARKER RENDERER
  useEffect(() => {
    const canvas = markerCanvasRef.current;
    if (!canvas) return;
    let ctx = canvasCtxRef.current;
    if (!ctx) {
      ctx = canvas.getContext('2d');
      canvasCtxRef.current = ctx;
    }
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = viewportSize.width;
    const height = viewportSize.height;
    const targetW = Math.floor(width * dpr);
    const targetH = Math.floor(height * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const atlasImg = atlasImageRef.current;
    const halfW = width * 0.5;
    const halfH = height * 0.5;
    const camU = camera.u;
    const camV = camera.v;

    let selectedLocToDraw: PreparedLeonidaLocation | null = null;
    let hoveredLocToDraw: PreparedLeonidaLocation | null = null;

    const drawPin = (
      loc: PreparedLeonidaLocation,
      isSelected: boolean,
      isHovered: boolean
    ) => {
      const cat = categoriesById.get(loc.c);
      if (!cat) return;

      const x = halfW + (loc.u - camU) * worldSizePx;
      const y = halfH + (loc.v - camV) * worldSizePx;
      const isFound = foundLocationIds.has(loc.id);

      const scaleFactor = isSelected ? 1.32 : isHovered ? 1.18 : 1;
      const iconSize = Math.round(pinDiameter * scaleFactor);
      const halfSize = iconSize * 0.5;
      const drawX = Math.round(x - halfSize);
      const drawY = Math.round(y - halfSize);

      if (isFound && !isSelected) {
        ctx.globalAlpha = 0.45;
      }

      if (atlasImg && cat.glyph && cat.glyph.w > 0 && cat.glyph.h > 0) {
        // Draw ONLY the original authentic icon square with its original colors (no outer circle border)
        ctx.drawImage(
          atlasImg,
          cat.glyph.x,
          cat.glyph.y,
          cat.glyph.w,
          cat.glyph.h,
          drawX,
          drawY,
          iconSize,
          iconSize
        );
      } else {
        ctx.fillStyle = cat.color || '#ff4dc6';
        ctx.fillRect(
          Math.round(x - halfSize * 0.7),
          Math.round(y - halfSize * 0.7),
          Math.round(iconSize * 0.7),
          Math.round(iconSize * 0.7)
        );
      }

      if (isFound) {
        ctx.globalAlpha = 1;
        const badgeX = x + halfSize * 0.75;
        const badgeY = y - halfSize * 0.75;
        ctx.beginPath();
        ctx.arc(badgeX, badgeY, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#00FF9D';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#090D20';
        ctx.stroke();
      } else if (ctx.globalAlpha !== 1) {
        ctx.globalAlpha = 1;
      }
    };

    const selectedId = selectedLocation?.id ?? -1;
    const hoveredId = hoveredLocation?.id ?? -1;

    for (let i = 0; i < visibleViewportLocations.length; i++) {
      const loc = visibleViewportLocations[i];
      if (loc.id === selectedId) {
        selectedLocToDraw = loc;
        continue;
      }
      if (loc.id === hoveredId) {
        hoveredLocToDraw = loc;
        continue;
      }
      drawPin(loc, false, false);
    }

    if (hoveredLocToDraw) {
      drawPin(hoveredLocToDraw, false, true);
    }
    if (selectedLocToDraw) {
      drawPin(selectedLocToDraw, true, false);
    }

    ctx.restore();
  }, [
    visibleViewportLocations,
    viewportSize,
    camera.u,
    camera.v,
    worldSizePx,
    pinDiameter,
    categoriesById,
    foundLocationIds,
    selectedLocation,
    hoveredLocation,
    atlasLoadedVersion,
  ]);

  // Hit-test helper: finds the topmost marker under screen coordinates (mouseX, mouseY)
  const findLocationAtPoint = useCallback(
    (mouseX: number, mouseY: number): PreparedLeonidaLocation | null => {
      const hitRadius = pinDiameter / 2 + 4;
      const hitRadiusSq = hitRadius * hitRadius;
      const halfW = viewportSize.width / 2;
      const halfH = viewportSize.height / 2;
      const camU = cameraRef.current.u;
      const camV = cameraRef.current.v;

      for (let i = visibleViewportLocations.length - 1; i >= 0; i--) {
        const loc = visibleViewportLocations[i];
        const x = halfW + (loc.u - camU) * worldSizePx;
        const y = halfH + (loc.v - camV) * worldSizePx;
        const dx = mouseX - x;
        const dy = mouseY - y;
        if (dx * dx + dy * dy <= hitRadiusSq) {
          return loc;
        }
      }
      return null;
    },
    [
      visibleViewportLocations,
      pinDiameter,
      viewportSize.width,
      viewportSize.height,
      worldSizePx,
    ]
  );

  // Compute high-resolution foreground tiles to render for the current zoom level
  const visibleHighResTiles = useMemo(() => {
    const targetZ = Math.min(16, Math.max(10, Math.round(camera.zoom)));
    if (targetZ <= 10) {
      return [];
    }

    const gridCount = Math.pow(2, targetZ - 8);
    const baseTileIndex = 127 * gridCount;
    const tileDisplaySize = worldSizePx / gridCount;

    const minU = Math.max(0, camera.u - viewportSize.width / 2 / worldSizePx);
    const maxU = Math.min(0.999999, camera.u + viewportSize.width / 2 / worldSizePx);
    const minV = Math.max(0, camera.v - viewportSize.height / 2 / worldSizePx);
    const maxV = Math.min(0.999999, camera.v + viewportSize.height / 2 / worldSizePx);

    const startCol = Math.max(0, Math.floor(minU * gridCount));
    const endCol = Math.min(gridCount - 1, Math.floor(maxU * gridCount));
    const startRow = Math.max(0, Math.floor(minV * gridCount));
    const endRow = Math.min(gridCount - 1, Math.floor(maxV * gridCount));

    const tiles: Array<{
      key: string;
      url: string;
      left: number;
      top: number;
      size: number;
    }> = [];

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const tileX = baseTileIndex + col;
        const tileY = baseTileIndex + row;
        const u = col / gridCount;
        const v = row / gridCount;
        const { x, y } = unitToScreen(u, v);
        tiles.push({
          key: `${mapMode}-${targetZ}-${tileY}-${tileX}`,
          url: getLeonidaTileUrl(mapMode, targetZ, tileX, tileY),
          left: x,
          top: y,
          size: tileDisplaySize + 0.75,
        });
      }
    }

    return tiles;
  }, [
    camera.zoom,
    camera.u,
    camera.v,
    viewportSize,
    worldSizePx,
    mapMode,
    unitToScreen,
  ]);

  // Base z=10 4x4 grid (viewport-culled with 1-tile margin so zoomed-in views don't composite off-screen base images)
  const baseZ10Tiles = useMemo(() => {
    const gridCount = 4;
    const baseTileIndex = 508;
    const tileDisplaySize = worldSizePx / gridCount;

    const minU = Math.max(0, camera.u - viewportSize.width / 2 / worldSizePx);
    const maxU = Math.min(0.999999, camera.u + viewportSize.width / 2 / worldSizePx);
    const minV = Math.max(0, camera.v - viewportSize.height / 2 / worldSizePx);
    const maxV = Math.min(0.999999, camera.v + viewportSize.height / 2 / worldSizePx);

    const startCol = Math.max(0, Math.floor(minU * gridCount) - 1);
    const endCol = Math.min(gridCount - 1, Math.floor(maxU * gridCount) + 1);
    const startRow = Math.max(0, Math.floor(minV * gridCount) - 1);
    const endRow = Math.min(gridCount - 1, Math.floor(maxV * gridCount) + 1);

    const tiles: Array<{
      key: string;
      url: string;
      left: number;
      top: number;
      size: number;
    }> = [];

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const tileX = baseTileIndex + col;
        const tileY = baseTileIndex + row;
        const u = col / gridCount;
        const v = row / gridCount;
        const { x, y } = unitToScreen(u, v);
        tiles.push({
          key: `base10-${mapMode}-${tileY}-${tileX}`,
          url: getLeonidaTileUrl(mapMode, 10, tileX, tileY),
          left: x,
          top: y,
          size: tileDisplaySize + 0.75,
        });
      }
    }
    return tiles;
  }, [
    camera.u,
    camera.v,
    viewportSize,
    worldSizePx,
    mapMode,
    unitToScreen,
  ]);

  // Clamp camera coordinates to keep Leonida map within view
  const clampCamera = useCallback((u: number, v: number, zoom: number) => {
    const clampedZoom = Math.min(16, Math.max(9.2, zoom));
    const clampedU = Math.min(0.88, Math.max(0.18, u));
    const clampedV = Math.min(0.88, Math.max(0.16, v));
    return { u: clampedU, v: clampedV, zoom: clampedZoom };
  }, []);

  // Mouse wheel zoom centered on cursor (rAF-coalesced)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelCameraAnimation();
      const rect = el.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const prev = cameraRef.current;
      const prevWorldSize = 256 * Math.pow(2, prev.zoom - 8);
      const cursorU = prev.u + (mouseX - rect.width / 2) / prevWorldSize;
      const cursorV = prev.v + (mouseY - rect.height / 2) / prevWorldSize;

      const zoomDelta = -e.deltaY * 0.0022;
      const nextZoom = Math.min(16, Math.max(9.2, prev.zoom + zoomDelta));
      const nextWorldSize = 256 * Math.pow(2, nextZoom - 8);

      const nextU = cursorU - (mouseX - rect.width / 2) / nextWorldSize;
      const nextV = cursorV - (mouseY - rect.height / 2) / nextWorldSize;

      scheduleCameraUpdate(clampCamera(nextU, nextV, nextZoom));
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, [cancelCameraAnimation, clampCamera, scheduleCameraUpdate]);

  // Pointer drag & canvas click handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('[data-map-ui="true"]')) {
      return;
    }
    cancelCameraAnimation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      startU: cameraRef.current.u,
      startV: cameraRef.current.v,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDragging) {
      if ((e.target as HTMLElement).closest('[data-map-ui="true"]')) {
        if (hoveredIdRef.current !== null) {
          hoveredIdRef.current = null;
          setHoveredLocation(null);
        }
        return;
      }

      const clientX = e.clientX;
      const clientY = e.clientY;
      if (hoverRafRef.current === null) {
        hoverRafRef.current = window.requestAnimationFrame(() => {
          hoverRafRef.current = null;
          if (!viewportRef.current || dragStateRef.current.isDragging) return;
          const rect = viewportRef.current.getBoundingClientRect();
          const mouseX = clientX - rect.left;
          const mouseY = clientY - rect.top;
          const hit = findLocationAtPoint(mouseX, mouseY);
          const nextId = hit ? hit.id : null;
          if (nextId !== hoveredIdRef.current) {
            hoveredIdRef.current = nextId;
            setHoveredLocation(hit);
          }
        });
      }
      return;
    }

    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragStateRef.current.moved = true;
    }

    const nextU = dragStateRef.current.startU - dx / worldSizePx;
    const nextV = dragStateRef.current.startV - dy / worldSizePx;
    scheduleCameraUpdate(clampCamera(nextU, nextV, cameraRef.current.zoom));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDragging) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
    const wasMoved = dragStateRef.current.moved;
    dragStateRef.current.isDragging = false;

    if (!wasMoved) {
      const rect = e.currentTarget.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const clickedLoc = findLocationAtPoint(mouseX, mouseY);

      if (clickedLoc) {
        if (touchFindMode) {
          handleToggleFoundLocation(clickedLoc.id);
        } else {
          setSelectedLocation(clickedLoc);
          animateCameraTo(
            clampCamera(
              clickedLoc.u,
              clickedLoc.v,
              Math.max(cameraRef.current.zoom, 12.2)
            ),
            340
          );
        }
      } else {
        setSelectedLocation(null);
      }
    }
  };

  // Actions: Reset to Default Main Points / Show All / Hide All / Toggle Category
  const handleResetDefaultCategories = useCallback(() => {
    if (!prepared) return;
    setActiveCategoryIds(new Set(prepared.defaultActiveCategoryIds));
    setSelectedLocation(null);
  }, [prepared]);

  const handleShowAllCategories = useCallback(() => {
    setActiveCategoryIds(new Set(allCategoryIds));
  }, [allCategoryIds]);

  const handleHideAllCategories = useCallback(() => {
    setActiveCategoryIds(new Set());
    setSelectedLocation(null);
  }, []);

  const handleToggleCategory = useCallback((catId: number) => {
    setActiveCategoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) {
        next.delete(catId);
      } else {
        next.add(catId);
      }
      return next;
    });
    setSelectedLocation((prev) => (prev?.c === catId ? null : prev));
  }, []);

  const handleToggleGroupAll = useCallback((group: LeonidaGroup) => {
    const groupCatIds = group.categories.map((c) => c.id);
    setActiveCategoryIds((prev) => {
      const allActive = groupCatIds.every((id) => prev.has(id));
      const next = new Set(prev);
      if (allActive) {
        groupCatIds.forEach((id) => next.delete(id));
      } else {
        groupCatIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }, []);

  const handleToggleSection = useCallback((sectionId: number) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      return next;
    });
  }, []);

  const handleToggleGroupCollapse = useCallback((groupId: number) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }, []);

  const handleToggleFoundLocation = useCallback((locId: number) => {
    setFoundLocationIds((prev) => {
      const next = new Set(prev);
      if (next.has(locId)) {
        next.delete(locId);
      } else {
        next.add(locId);
      }
      return next;
    });
  }, []);

  const handleResetFoundLocations = useCallback(() => {
    setFoundLocationIds(new Set());
  }, []);

  const handleFocusLocation = useCallback(
    (loc: PreparedLeonidaLocation) => {
      setActiveCategoryIds((prev) => {
        if (prev.has(loc.c)) return prev;
        const next = new Set(prev);
        next.add(loc.c);
        return next;
      });
      setSelectedLocation(loc);
      animateCameraTo(
        clampCamera(loc.u, loc.v, Math.max(cameraRef.current.zoom, 13.4)),
        360
      );
    },
    [animateCameraTo, clampCamera]
  );

  const handleZoomBy = useCallback(
    (delta: number) => {
      const prev = cameraRef.current;
      animateCameraTo(clampCamera(prev.u, prev.v, prev.zoom + delta), 220);
    },
    [animateCameraTo, clampCamera]
  );

  const handleResetView = useCallback(() => {
    setSelectedLocation(null);
    animateCameraTo({ u: 0.565, v: 0.515, zoom: 10.6 }, 360);
  }, [animateCameraTo]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement && rootContainerRef.current) {
      rootContainerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  const handleCloseLeftSidebar = useCallback(() => {
    setIsLeftSidebarOpen(false);
  }, []);

  const handleCloseRightTracker = useCallback(() => {
    setIsRightTrackerOpen(false);
  }, []);

  // Search suggestions for quick jump in sidebar (uses precomputed searchHaystack)
  const quickSearchMatches = useMemo(() => {
    if (!prepared || !searchQuery.trim()) return [];
    const q = normalizeSearchText(searchQuery.trim());
    const tokens = q.split(/\s+/).filter(Boolean);

    const results: PreparedLeonidaLocation[] = [];
    const allLocs = prepared.locationsWithUV;
    for (let i = 0; i < allLocs.length; i++) {
      const loc = allLocs[i];
      let matches = true;
      for (let j = 0; j < tokens.length; j++) {
        if (!loc.searchHaystack.includes(tokens[j])) {
          matches = false;
          break;
        }
      }
      if (matches) {
        results.push(loc);
        if (results.length >= 25) break;
      }
    }
    return results;
  }, [prepared, searchQuery]);

  // Selected location metadata & anchored screen coordinates
  const selectedDetails = useMemo(() => {
    if (!selectedLocation) return null;
    const category = categoriesById.get(selectedLocation.c) || null;
    const group = category ? groupsById.get(category.groupId) || null : null;
    const region =
      selectedLocation.r !== null
        ? regionsById.get(selectedLocation.r) || null
        : null;
    const { x, y } = unitToScreen(selectedLocation.u, selectedLocation.v);
    const cardWidth = Math.min(320, viewportSize.width - 24);
    const halfCard = cardWidth / 2;
    const clampedX = Math.max(
      halfCard + 12,
      Math.min(viewportSize.width - halfCard - 12, x)
    );
    const pointerOffsetX = Math.max(
      -halfCard + 22,
      Math.min(halfCard - 22, x - clampedX)
    );
    // Flip below the marker only if the marker is too close to the very top edge of the viewport
    const placeBelow = y < 235;
    const anchorY = placeBelow
      ? y + pinDiameter / 2 + 12
      : y - pinDiameter / 2 - 12;

    const parsed = selectedLocation.parsedDetails;
    const descriptionParagraph =
      parsed.descriptionText ||
      parsed.locationNote ||
      (parsed.extraNotes.length > 0 ? parsed.extraNotes.join(' ') : null) ||
      category?.description ||
      null;

    // Combine custom rows from gta6map.io/pt with any fallback parsed rows
    const displayRows: Array<[string, string]> = [...parsed.customRows];
    if (displayRows.length === 0) {
      if (parsed.specialty) {
        displayRows.push([
          'Especialidade',
          translateStyleOrSpecialty(parsed.specialty) || parsed.specialty,
        ]);
      }
      if (parsed.style) {
        displayRows.push([
          'Estilo',
          translateStyleOrSpecialty(parsed.style) || parsed.style,
        ]);
      }
      if (parsed.membershipCost) {
        displayRows.push(['Mensalidade', parsed.membershipCost]);
      }
      if (parsed.waiver) {
        displayRows.push(['Taxa de entrada', parsed.waiver]);
      }
      if (parsed.trackMarshal) {
        displayRows.push(['Organizador', parsed.trackMarshal]);
      }
      if (parsed.timeToBeat) {
        displayRows.push(['Tempo alvo', parsed.timeToBeat]);
      }
      if (parsed.challenge) {
        displayRows.push(['Desafio', parsed.challenge]);
      }
    }

    const valuablesList =
      parsed.keyValuables.length > 0
        ? parsed.keyValuables
        : parsed.thingsToSteal;

    const hasMetricsSection =
      parsed.features.length > 0 ||
      displayRows.length > 0 ||
      Boolean(parsed.security) ||
      Boolean(parsed.takeValue) ||
      valuablesList.length > 0;

    return {
      category,
      group,
      region,
      parsed,
      descriptionParagraph,
      displayRows,
      valuablesList,
      hasMetricsSection,
      clampedX,
      anchorY,
      pointerOffsetX,
      placeBelow,
    };
  }, [
    selectedLocation,
    categoriesById,
    groupsById,
    regionsById,
    unitToScreen,
    viewportSize.width,
    pinDiameter,
  ]);

  // Hovered location screen position for tooltip
  const hoveredTooltipPos = useMemo(() => {
    if (!hoveredLocation || selectedLocation?.id === hoveredLocation.id) {
      return null;
    }
    const { x, y } = unitToScreen(hoveredLocation.u, hoveredLocation.v);
    const cat = categoriesById.get(hoveredLocation.c);
    return {
      x,
      y,
      title: hoveredLocation.t,
      categoryTitle:
        hoveredLocation.catPt ||
        (cat ? translateCategoryTitle(cat.title) : ''),
    };
  }, [hoveredLocation, selectedLocation, unitToScreen, categoriesById]);

  const mapBgColor = mapMode === 'day' ? '#2f90b0' : '#272963';

  return (
    <div
      ref={rootContainerRef}
      className="fixed inset-0 z-50 flex overflow-hidden select-none font-sans"
      style={{ backgroundColor: mapBgColor }}
    >
      {/* =====================================================================
          1. MAIN INTERACTIVE MAP CANVAS / VIEWPORT (Full-Screen Pan & Zoom)
         ===================================================================== */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative flex-1 h-full overflow-hidden ${
          hoveredLocation
            ? 'cursor-pointer'
            : 'cursor-grab active:cursor-grabbing'
        }`}
        style={{
          backgroundColor: mapBgColor,
          touchAction: 'none',
        }}
      >
        {/* TOP-LEFT HUD: Arrow-only Circular Back Button + Region Names Toggle */}
        <div
          data-map-ui="true"
          className="absolute top-4 left-4 z-30 flex items-center gap-2.5 pointer-events-auto"
        >
          <button
            type="button"
            onClick={onBackToHub}
            title="Voltar ao Hub"
            aria-label="Voltar ao Hub"
            className="w-11 h-11 rounded-full bg-[#161530]/65 hover:bg-[#1E1C3F]/80 backdrop-blur-md border border-[#5A4078]/70 hover:border-[#A34890] flex items-center justify-center text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all duration-200 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>

          {/* Region Names Toggle (Português: LIGADO / DESLIGADO) */}
          <button
            type="button"
            onClick={() => setShowRegionLabels((prev) => !prev)}
            className={`px-3.5 py-2 rounded-full backdrop-blur-md border text-xs font-bold uppercase tracking-wider shadow-[0_8px_24px_rgba(0,0,0,0.45)] cursor-pointer transition-all duration-200 ${
              showRegionLabels
                ? 'bg-[#161530]/65 hover:bg-[#1E1C3F]/80 border-[#5A4078]/75 hover:border-[#A34890] text-white'
                : 'bg-[#161530]/45 hover:bg-[#1E1C3F]/70 border-white/15 text-[#A8A3C2]'
            }`}
          >
            Nomes das Regiões: {showRegionLabels ? 'LIGADO' : 'DESLIGADO'}
          </button>
        </div>

        {/* FLOATING MAP CATEGORIES & SEARCH DRAWER (Memoized) */}
        {isLeftSidebarOpen && dataset && (
          <MapCategoriesDrawer
            dataset={dataset}
            categoriesById={categoriesById}
            regionsById={regionsById}
            activeCategoryIds={activeCategoryIds}
            foundCount={foundLocationIds.size}
            filteredCount={filteredLocations.length}
            searchQuery={searchQuery}
            quickSearchMatches={quickSearchMatches}
            collapsedSections={collapsedSections}
            collapsedGroups={collapsedGroups}
            onClose={handleCloseLeftSidebar}
            onSearchChange={setSearchQuery}
            onResetDefaultCategories={handleResetDefaultCategories}
            onShowAllCategories={handleShowAllCategories}
            onHideAllCategories={handleHideAllCategories}
            onToggleSection={handleToggleSection}
            onToggleGroupCollapse={handleToggleGroupCollapse}
            onToggleGroupAll={handleToggleGroupAll}
            onToggleCategory={handleToggleCategory}
            onFocusLocation={handleFocusLocation}
          />
        )}

        {/* FLOATING PROGRESS TRACKER DRAWER (Memoized) */}
        {isRightTrackerOpen && (
          <MapProgressDrawer
            totalLocationsCount={dataset ? dataset.locations.length : 4071}
            highValueRobberies={highValueRobberies}
            categoriesById={categoriesById}
            foundLocationIds={foundLocationIds}
            onClose={handleCloseRightTracker}
            onFocusLocation={handleFocusLocation}
            onResetFound={handleResetFoundLocations}
          />
        )}

        {/* BOTTOM-LEFT CIRCULAR TRANSLUCENT DOCK: Map Menu + Progress Rising Arrow + 360° Day/Night */}
        <div
          data-map-ui="true"
          className="absolute bottom-5 left-5 z-40 flex items-center gap-3 pointer-events-auto"
        >
          {/* 1. Map Categories Menu Button — Expands on hover to show "Filtro e catálogo de mapa" */}
          <button
            type="button"
            onClick={() => {
              setIsLeftSidebarOpen((prev) => !prev);
              setIsRightTrackerOpen(false);
            }}
            aria-label="Filtro e catálogo de mapa"
            aria-pressed={isLeftSidebarOpen}
            className={`group h-12 min-w-[48px] px-3.5 rounded-full backdrop-blur-md border flex items-center justify-center shadow-[0_8px_28px_rgba(0,0,0,0.5)] transition-all duration-300 ease-out cursor-pointer ${
              isLeftSidebarOpen
                ? 'bg-[#261E4A]/90 border-[#FF73B5] text-[#FF73B5] shadow-[0_0_20px_rgba(255,115,181,0.35)]'
                : 'bg-[#161530]/65 hover:bg-[#1E1C3F]/85 border-[#5A4078]/70 hover:border-[#A34890] text-white'
            }`}
          >
            <MapIcon className="w-5 h-5 shrink-0" />
            <span className="max-w-0 opacity-0 group-hover:max-w-[220px] group-hover:opacity-100 group-hover:ml-2.5 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out text-xs font-bold tracking-wide text-white">
              Filtro e catálogo de mapa
            </span>
          </button>

          {/* 2. Progress Tracker Button (Rising Arrow) — Expands on hover to show "Rastrear progresso" */}
          <button
            type="button"
            onClick={() => {
              setIsRightTrackerOpen((prev) => !prev);
              setIsLeftSidebarOpen(false);
            }}
            aria-label="Rastrear progresso"
            aria-pressed={isRightTrackerOpen}
            className={`group relative h-12 min-w-[48px] px-3.5 rounded-full backdrop-blur-md border flex items-center justify-center shadow-[0_8px_28px_rgba(0,0,0,0.5)] transition-all duration-300 ease-out cursor-pointer ${
              isRightTrackerOpen
                ? 'bg-[#261E4A]/90 border-[#00FF9D] text-[#00FF9D] shadow-[0_0_20px_rgba(0,255,157,0.3)]'
                : 'bg-[#161530]/65 hover:bg-[#1E1C3F]/85 border-[#5A4078]/70 hover:border-[#A34890] text-white'
            }`}
          >
            <TrendingUp className="w-5 h-5 shrink-0" />
            <span className="max-w-0 opacity-0 group-hover:max-w-[180px] group-hover:opacity-100 group-hover:ml-2.5 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out text-xs font-bold tracking-wide text-white">
              Rastrear progresso
            </span>
            {foundLocationIds.size > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00FF9D] text-[#090D20] text-[10px] font-extrabold flex items-center justify-center shadow">
                {foundLocationIds.size}
              </span>
            )}
          </button>

          {/* 3. Animated 360° Moon / Sun Theme Toggle Button (Stays circular icon-only as requested) */}
          <button
            type="button"
            onClick={() => {
              setModeRotationDeg((prev) => prev + 360);
              setMapMode((prev) => (prev === 'night' ? 'day' : 'night'));
            }}
            aria-label={
              mapMode === 'night'
                ? 'Alternar para mapa de Dia'
                : 'Alternar para mapa de Noite'
            }
            className="w-12 h-12 rounded-full bg-[#161530]/65 hover:bg-[#1E1C3F]/80 backdrop-blur-md border border-[#5A4078]/70 hover:border-[#A34890] flex items-center justify-center shadow-[0_8px_28px_rgba(0,0,0,0.5)] cursor-pointer transition-all duration-200"
          >
            <span
              className="inline-flex items-center justify-center transition-transform duration-500 ease-out"
              style={{ transform: `rotate(${modeRotationDeg}deg)` }}
            >
              {mapMode === 'night' ? (
                <Moon className="w-5 h-5 text-[#FFE066]" />
              ) : (
                <Sun className="w-5 h-5 text-[#FFB951]" />
              )}
            </span>
          </button>
        </div>

        {/* LAYER A: Base Z=10 Tiles (GPU-Composited via translate3d for zero layout reflow) */}
        <div className="absolute inset-0 pointer-events-none">
          {baseZ10Tiles.map((tile) => (
            <img
              key={tile.key}
              src={tile.url}
              alt=""
              draggable={false}
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute top-0 left-0 max-w-none select-none pointer-events-none will-change-transform"
              style={{
                transform: `translate3d(${tile.left}px, ${tile.top}px, 0)`,
                width: `${tile.size}px`,
                height: `${tile.size}px`,
              }}
            />
          ))}
        </div>

        {/* LAYER B: High-Resolution Multi-Zoom Tiles (z=11..16, GPU-Composited via translate3d) */}
        {visibleHighResTiles.length > 0 && (
          <div className="absolute inset-0 pointer-events-none">
            {visibleHighResTiles.map((tile) => (
              <img
                key={tile.key}
                src={tile.url}
                alt=""
                draggable={false}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.opacity = '0';
                }}
                className="absolute top-0 left-0 max-w-none select-none pointer-events-none will-change-transform"
                style={{
                  transform: `translate3d(${tile.left}px, ${tile.top}px, 0)`,
                  width: `${tile.size}px`,
                  height: `${tile.size}px`,
                }}
              />
            ))}
          </div>
        )}

        {/* LAYER C: Authentic Leonida Region & City Labels (GPU-Composited via translate3d) */}
        {showRegionLabels && (
          <div className="absolute inset-0 pointer-events-none">
            {regionsWithUV.map((reg) => {
              const isMajorRegion = reg.parentId === null;
              if (!isMajorRegion && camera.zoom < 11.4) {
                return null;
              }
              const { x, y } = unitToScreen(reg.u, reg.v);
              if (
                x < -120 ||
                x > viewportSize.width + 120 ||
                y < -60 ||
                y > viewportSize.height + 60
              ) {
                return null;
              }
              return (
                <div
                  key={reg.id}
                  className="absolute top-0 left-0 text-center select-none pointer-events-none will-change-transform"
                  style={{
                    transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`,
                  }}
                >
                  <span
                    className={`inline-block font-extrabold uppercase tracking-widest drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] ${
                      isMajorRegion
                        ? 'text-xs sm:text-sm text-white/95 bg-black/35 px-2 py-0.5 rounded border border-white/15'
                        : 'text-[10px] text-[#FFE5F1]/90'
                    }`}
                  >
                    {reg.title}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* LAYER D: Hardware-Accelerated 60fps Canvas Marker Layer */}
        <canvas
          ref={markerCanvasRef}
          data-map-canvas="true"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        />

        {/* Quick Hover Tooltip for Canvas Marker (GPU-Composited via translate3d) */}
        {hoveredTooltipPos && (
          <div
            className="absolute top-0 left-0 z-30 px-2.5 py-1 rounded-md bg-[#110F24]/95 border border-white/20 text-white text-[11px] font-bold whitespace-nowrap shadow-xl pointer-events-none will-change-transform"
            style={{
              transform: `translate3d(${hoveredTooltipPos.x}px, ${
                hoveredTooltipPos.y - pinDiameter / 2 - 6
              }px, 0) translate(-50%, -100%)`,
            }}
          >
            {hoveredTooltipPos.title}
            <span className="block text-[9px] font-normal text-[#FF8C69]">
              {hoveredTooltipPos.categoryTitle}
            </span>
          </div>
        )}

        {/* ===================================================================
            LAYER E: INTERACTIVE LOCATION POPUP CARD (Anchored above marker,
            matching Capturar_b3f9d897.PNG layout with Vice City colors)
           =================================================================== */}
        {selectedLocation && selectedDetails && dataset && (
          <div
            data-map-ui="true"
            className="absolute top-0 left-0 z-40 w-[300px] sm:w-[320px] pointer-events-auto will-change-transform"
            style={{
              transform: `translate3d(${selectedDetails.clampedX}px, ${
                selectedDetails.anchorY
              }px, 0) translate(-50%, ${
                selectedDetails.placeBelow ? '0%' : '-100%'
              })`,
            }}
          >
            <motion.div
              key={selectedLocation.id}
              data-testid="location-popup-card"
              initial={{
                opacity: 0,
                scale: 0.92,
                y: selectedDetails.placeBelow ? -8 : 8,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              transition={{
                duration: 0.24,
                delay: 0.03,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                transformOrigin: selectedDetails.placeBelow
                  ? '50% 0%'
                  : '50% 100%',
              }}
              className="relative w-full rounded-xl bg-[#141229]/96 backdrop-blur-xl border border-[#5A4078]/85 shadow-[0_14px_38px_rgba(0,0,0,0.78)] p-3.5 text-white"
            >
              {/* Circular Dark X Close Button (top-right, matching reference) */}
              <button
                type="button"
                onClick={() => setSelectedLocation(null)}
                aria-label="Fechar detalhes do local"
                className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 text-white/90 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Title */}
              <h2 className="pr-9 text-[17px] font-bold leading-snug text-white tracking-tight">
                {selectedLocation.t}
              </h2>

              {/* Category Icon + Portuguese Category Subtitle Row */}
              <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-[#A8A3C2]">
                <CategorySpriteIcon
                  sprite={selectedDetails.category?.glyph || null}
                  atlasUrl={dataset.atlas.url}
                  atlasWidth={dataset.atlas.width}
                  atlasHeight={dataset.atlas.height}
                  size={16}
                  fallbackColor={selectedDetails.category?.color || '#FF73B5'}
                />
                <span className="truncate">
                  {selectedDetails.parsed.popupCategoryLabel ||
                    (selectedDetails.category
                      ? translateCategoryTitle(selectedDetails.category.title)
                      : 'Local')}
                </span>
              </div>

              {/* Description Paragraph */}
              {selectedDetails.descriptionParagraph && (
                <p className="mt-2.5 text-[14px] leading-[1.45] text-[#ECE9F8] max-h-36 overflow-y-auto pr-0.5">
                  {selectedDetails.descriptionParagraph}
                </p>
              )}

              {/* Horizontal Divider + Inline Key-Value Metrics (Nível de segurança, Ganhos, etc.) */}
              {selectedDetails.hasMetricsSection && (
                <dl className="mt-3 pt-2.5 border-t border-white/10 space-y-1.5 text-[14px] leading-snug">
                  {selectedDetails.parsed.features.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <dt className="text-[#A8A3C2]">Comodidades</dt>
                      <dd className="flex flex-wrap items-center gap-1.5">
                        {selectedDetails.parsed.features.map((feat, idx) => (
                          <span
                            key={`${feat}-${idx}`}
                            className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/[0.08] text-[13px] font-medium text-white"
                          >
                            {translateFeatureItem(feat)}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}

                  {selectedDetails.displayRows.map(([label, val], idx) => (
                    <div
                      key={`${label}-${idx}`}
                      className="flex flex-wrap items-baseline gap-x-2"
                    >
                      <dt className="text-[#A8A3C2]">{label}</dt>
                      <dd className="font-semibold text-white">{val}</dd>
                    </div>
                  ))}

                  {selectedDetails.parsed.security && (
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <dt className="text-[#A8A3C2]">Nível de segurança</dt>
                      <dd className="font-semibold text-white">
                        {translateSecurityLevel(selectedDetails.parsed.security)}
                      </dd>
                    </div>
                  )}

                  {selectedDetails.parsed.takeValue && (
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <dt className="text-[#A8A3C2]">Ganhos</dt>
                      <dd className="font-semibold text-white tabular-nums">
                        {selectedDetails.parsed.takeValue}
                      </dd>
                    </div>
                  )}

                  {selectedDetails.valuablesList.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5">
                      <dt className="text-[#A8A3C2]">Itens valiosos</dt>
                      <dd className="flex flex-wrap items-center gap-1.5">
                        {selectedDetails.valuablesList.map((item, idx) => (
                          <span
                            key={`${item}-${idx}`}
                            className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/[0.08] text-[13px] font-medium text-white"
                          >
                            {translateStealableItem(item)}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {/* Bottom Action Bar: ONLY the "[ ☐ Encontrado ]" button (no heart/like or link/share buttons) */}
              <div className="mt-3 pt-0.5 flex items-center">
                <button
                  type="button"
                  onClick={() => handleToggleFoundLocation(selectedLocation.id)}
                  aria-pressed={foundLocationIds.has(selectedLocation.id)}
                  className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-[13px] font-medium transition-colors cursor-pointer ${
                    foundLocationIds.has(selectedLocation.id)
                      ? 'bg-[#00FF9D]/15 border-[#00FF9D]/70 text-[#00FF9D]'
                      : 'bg-white/[0.03] hover:bg-white/[0.09] border-white/15 hover:border-[#FF73B5]/50 text-[#E6E3F5] hover:text-white'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors ${
                      foundLocationIds.has(selectedLocation.id)
                        ? 'bg-[#00FF9D] border-[#00FF9D] text-[#090D20]'
                        : 'border-white/40 bg-transparent'
                    }`}
                  >
                    {foundLocationIds.has(selectedLocation.id) && (
                      <svg
                        viewBox="0 0 24 24"
                        width="12"
                        height="12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </span>
                  <span>Encontrado</span>
                </button>
              </div>

              {/* Pointer Diamond pointing to the selected marker on the map */}
              <span
                aria-hidden="true"
                className={`absolute w-2.5 h-2.5 bg-[#141229] rotate-45 pointer-events-none ${
                  selectedDetails.placeBelow
                    ? '-top-[6px] border-l border-t border-[#5A4078]/85'
                    : '-bottom-[6px] border-r border-b border-[#5A4078]/85'
                }`}
                style={{
                  left: `calc(50% + ${selectedDetails.pointerOffsetX}px - 5px)`,
                }}
              />
            </motion.div>
          </div>
        )}

        {/* ===================================================================
            LAYER F: FLOATING BOTTOM-RIGHT CIRCULAR TRANSLUCENT CONTROLS
           =================================================================== */}
        <div
          data-map-ui="true"
          className="absolute bottom-5 right-5 z-30 flex flex-col items-end gap-2.5 pointer-events-auto"
        >
          <button
            type="button"
            onClick={() => setTouchFindMode((prev) => !prev)}
            aria-label="Marcação rápida"
            className={`group h-11 min-w-[44px] px-3.5 rounded-full backdrop-blur-md border flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all duration-300 ease-out cursor-pointer ${
              touchFindMode
                ? 'bg-[#00FF9D]/25 border-[#00FF9D] text-[#00FF9D] shadow-[0_0_18px_rgba(0,255,157,0.3)]'
                : 'bg-[#161530]/65 hover:bg-[#1E1C3F]/85 border-[#5A4078]/70 hover:border-[#A34890] text-[#D6D2E8] hover:text-white'
            }`}
          >
            <span className="max-w-0 opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:mr-2.5 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out text-xs font-bold tracking-wide text-white">
              Marcação rápida
            </span>
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleResetView}
            aria-label="Centralizar mapa"
            className="group h-11 min-w-[44px] px-3.5 rounded-full bg-[#161530]/65 hover:bg-[#1E1C3F]/85 backdrop-blur-md border border-[#5A4078]/70 hover:border-[#A34890] flex items-center justify-center text-[#D6D2E8] hover:text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all duration-300 ease-out cursor-pointer"
          >
            <span className="max-w-0 opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:mr-2.5 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out text-xs font-bold tracking-wide text-white">
              Centralizar mapa
            </span>
            <RotateCcw className="w-4 h-4 shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Fechar tela cheia' : 'Abrir tela cheia'}
            className="group h-11 min-w-[44px] px-3.5 rounded-full bg-[#161530]/65 hover:bg-[#1E1C3F]/85 backdrop-blur-md border border-[#5A4078]/70 hover:border-[#A34890] flex items-center justify-center text-[#D6D2E8] hover:text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all duration-300 ease-out cursor-pointer"
          >
            <span className="max-w-0 opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:mr-2.5 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out text-xs font-bold tracking-wide text-white">
              {isFullscreen ? 'Fechar tela cheia' : 'Abrir tela cheia'}
            </span>
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 shrink-0" />
            ) : (
              <Maximize2 className="w-4 h-4 shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleZoomBy(0.75)}
            aria-label="Aumentar zoom"
            className="group h-11 min-w-[44px] px-3.5 rounded-full bg-[#161530]/65 hover:bg-[#1E1C3F]/85 backdrop-blur-md border border-[#5A4078]/70 hover:border-[#A34890] flex items-center justify-center text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all duration-300 ease-out cursor-pointer"
          >
            <span className="max-w-0 opacity-0 group-hover:max-w-[150px] group-hover:opacity-100 group-hover:mr-2.5 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out text-xs font-bold tracking-wide text-white">
              Aumentar zoom
            </span>
            <Plus className="w-4 h-4 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => handleZoomBy(-0.75)}
            aria-label="Diminuir zoom"
            className="group h-11 min-w-[44px] px-3.5 rounded-full bg-[#161530]/65 hover:bg-[#1E1C3F]/85 backdrop-blur-md border border-[#5A4078]/70 hover:border-[#A34890] flex items-center justify-center text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all duration-300 ease-out cursor-pointer"
          >
            <span className="max-w-0 opacity-0 group-hover:max-w-[150px] group-hover:opacity-100 group-hover:mr-2.5 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out text-xs font-bold tracking-wide text-white">
              Diminuir zoom
            </span>
            <Minus className="w-4 h-4 shrink-0" />
          </button>
        </div>

        {/* Loading / Error State Overlay */}
        {(isLoading || loadError) && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#090D20]/85 backdrop-blur-md text-center p-6">
            {isLoading ? (
              <>
                <div className="w-12 h-12 rounded-full border-4 border-[#FF52A2]/30 border-t-[#FF52A2] animate-spin mb-4" />
                <p className="text-sm font-bold uppercase tracking-widest text-white">
                  Carregando Mapa Oficial de Leonida...
                </p>
                <p className="text-xs text-[#B5B0CC] mt-1">
                  Sincronizando postos, lojas de roupas, academias e pontos de referência
                </p>
              </>
            ) : (
              <div className="max-w-md rounded-2xl bg-[#181532] border border-red-500/40 p-6 space-y-3">
                <p className="text-sm font-bold text-red-300">{loadError}</p>
                <button
                  type="button"
                  onClick={onBackToHub}
                  className="px-4 py-2 rounded-lg bg-[#FF52A2] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Voltar ao Hub
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
