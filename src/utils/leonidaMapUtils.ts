/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SpriteRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LeonidaCategory {
  id: number;
  groupId: number;
  title: string;
  icon: string;
  color: string;
  count: number;
  visibleByDefault: boolean;
  description: string | null;
  glyph: SpriteRect | null;
  marker: SpriteRect | null;
}

export interface LeonidaGroup {
  id: number;
  sectionId: number;
  title: string;
  order: number;
  categories: LeonidaCategory[];
}

export interface LeonidaSection {
  id: number;
  title: string;
  order: number;
}

export interface LeonidaRegion {
  id: number;
  parentId: number | null;
  title: string;
  lat: number;
  lng: number;
}

export interface LeonidaLocation {
  id: number;
  c: number; // category_id
  r: number | null; // region_id
  t: string; // title
  d: string; // markdown description
  lat: number;
  lng: number;
  catPt?: string;
  descPt?: string;
  rowsPt?: Array<[string, string]>;
  valuablesPt?: string[];
  secPt?: string;
  takePt?: string;
  featuresPt?: string[];
}

export interface LeonidaMapDataset {
  map: {
    id: number;
    title: string;
    slug: string;
  };
  atlas: {
    url: string;
    width: number;
    height: number;
  };
  config: {
    initialZoom: number;
    startLat: number;
    startLng: number;
  };
  sections: LeonidaSection[];
  groups: LeonidaGroup[];
  regions: LeonidaRegion[];
  locations: LeonidaLocation[];
}

export interface ParsedLocationDetails {
  takeValue: string | null;
  security: string | null;
  features: string[];
  thingsToSteal: string[];
  keyValuables: string[];
  customRows: Array<[string, string]>;
  descriptionText: string | null;
  popupCategoryLabel: string | null;
  membershipCost: string | null;
  specialty: string | null;
  style: string | null;
  challenge: string | null;
  timeToBeat: string | null;
  trackMarshal: string | null;
  waiver: string | null;
  locationNote: string | null;
  extraNotes: string[];
}

export interface PreparedLeonidaLocation extends LeonidaLocation {
  u: number;
  v: number;
  searchHaystack: string;
  parsedDetails: ParsedLocationDetails;
}

export interface PreparedLeonidaRegion extends LeonidaRegion {
  u: number;
  v: number;
}

export interface PreparedLeonidaDataset {
  dataset: LeonidaMapDataset;
  categoriesById: Map<number, LeonidaCategory>;
  groupsById: Map<number, LeonidaGroup>;
  regionsById: Map<number, LeonidaRegion>;
  allCategoryIds: number[];
  defaultActiveCategoryIds: Set<number>;
  locationsWithUV: PreparedLeonidaLocation[];
  regionsWithUV: PreparedLeonidaRegion[];
  highValueRobberies: PreparedLeonidaLocation[];
  atlasImage: HTMLImageElement | null;
}

/**
 * Normalizes a string for fast accent-insensitive search.
 */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Converts Web Mercator longitude/latitude to fractional slippy-map tile coordinates (tileX, tileY)
 * at a given zoom level `z`.
 * On MapGenie's Leonida map, z=8 corresponds to tile (127, 127).
 */
export function latLngToTileCoords(
  lat: number,
  lng: number,
  zoom: number
): { tileX: number; tileY: number } {
  const n = Math.pow(2, zoom);
  const tileX = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const tileY =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { tileX, tileY };
}

/**
 * Converts Web Mercator longitude/latitude into normalized [0, 1] coordinates
 * within the Leonida root tile (z=8, x=127, y=127).
 * u=0 is the left edge of tile (8, 127, 127), u=1 is the right edge.
 * v=0 is the top edge of tile (8, 127, 127), v=1 is the bottom edge.
 */
export function latLngToLeonidaUnit(
  lat: number,
  lng: number
): { u: number; v: number } {
  const { tileX, tileY } = latLngToTileCoords(lat, lng, 8);
  return {
    u: tileX - 127,
    v: tileY - 127,
  };
}

/**
 * Builds the URL for a Leonida map tile at zoom `z`, row `y`, col `x` for `'day'` or `'night'` mode.
 * Zoom levels 8..11 are cached locally under `/tiles/{mode}/{z}/{y}/{x}.jpg` for instant zero-latency rendering,
 * while higher zoom levels (12..16) stream directly from `https://tiles.mapgenie.io`.
 */
export function getLeonidaTileUrl(
  mode: 'day' | 'night',
  z: number,
  x: number,
  y: number
): string {
  if (z >= 8 && z <= 11) {
    return `/tiles/${mode}/${z}/${y}/${x}.jpg`;
  }
  const remoteFolder =
    mode === 'day'
      ? 'grand-theft-auto-6/leonida/day-v2'
      : 'grand-theft-auto-6/leonida/night-v3';
  return `https://tiles.mapgenie.io/games/${remoteFolder}/${z}/${y}/${x}.jpg`;
}

/**
 * Default "factory" main points of interest that come pre-selected when opening the Interactive Map:
 * - Gas Stations (Postos de Gasolina - 29033)
 * - Gyms (Academias - 29030), Clubs (29031), Ammu-Nation (29041)
 * - Clothing & Style Stores (Lojas de Roupas & Estilo: Casual & Street 29042, Sportswear 29043,
 *   Formal 29044, Souvenir & Swimwear 29045, Thrift 29046, Footwear 29047, Hair & Beauty 29048, Tattoos 29049)
 * - Vehicle Shops (Pay 'N' Spray 29029, Mod Shop 29032)
 * - Major Robbery Targets (Bank 29022, Big Bank 29023, Payday Loans 29024, Low-End Jewelry Store 29025,
 *   High-End Jewelry Store 29026, Pawn Shop 29027)
 */
export const DEFAULT_MAIN_CATEGORY_IDS: readonly number[] = [
  // Points of Interest (Gym, Club, Ammu-Nation)
  29030, 29031, 29041,
  // Vehicles (Gas Station, Pay 'N' Spray, Mod Shop)
  29033, 29029, 29032,
  // Clothing & Style Stores (Casual & Street, Sportswear, Formal, Souvenir & Swimwear, Thrift, Footwear, Hair & Beauty, Tattoos)
  29042, 29043, 29044, 29045, 29046, 29047, 29048, 29049,
  // Major Store & Bank Robberies (Bank, Big Bank, Payday Loans, Low-End Jewelry, High-End Jewelry, Pawn Shop)
  29022, 29023, 29024, 29025, 29026, 29027,
];

export function getDefaultActiveCategoryIds(groups: LeonidaGroup[]): Set<number> {
  const defaultSet = new Set<number>(DEFAULT_MAIN_CATEGORY_IDS);
  const available = new Set<number>();
  for (const group of groups) {
    for (const cat of group.categories) {
      if (defaultSet.has(cat.id)) {
        available.add(cat.id);
      }
    }
  }
  return available;
}

const SECTION_PT_BR: Record<string, string> = {
  Locations: 'Locais',
  Collections: 'Colecionáveis',
  Activities: 'Atividades',
};

const GROUP_PT_BR: Record<string, string> = {
  'Points of Interest': 'Pontos de Interesse',
  Robberies: 'Roubos',
  Vehicles: 'Veículos',
  Style: 'Estilo e Roupas',
  'Food & Drink': 'Comida e Bebida',
  Exploration: 'Exploração',
  "Kenton's Treasures": 'Tesouros do Kenton',
  'Collectible Cards': 'Cartas Colecionáveis',
  'WAiNK Locations': 'Locais WAiNK',
  'AHOL Street Art - Geographies of Trash': 'Arte de Rua AHOL',
  Sports: 'Esportes',
  Activities: 'Atividades',
  Stunts: 'Acrobacias',
  Racing: 'Corridas',
  'Illegal Operations': 'Operações Ilegais',
};

const CATEGORY_PT_BR: Record<string, string> = {
  // Points of Interest
  ATM: 'Caixa Eletrônico',
  Gym: 'Academia',
  Club: 'Clube / Boate',
  'Ammu-Nation': 'Ammu-Nation',
  // Robberies
  Bank: 'Banco',
  'Big Bank': 'Grande Banco',
  'Payday Loans': 'Financeira',
  'Low-End Jewelry Store': 'Joalheria Popular',
  'High-End Jewelry Store': 'Joalheria de Luxo',
  'Pawn Shop': 'Loja de Penhores',
  'ATM (Towable)': 'Caixa Eletrônico (Rebocável)',
  'Convenience Store': 'Loja de Conveniência',
  'Fast Food': 'Fast Food',
  'Liquor Store': 'Loja de Bebidas',
  Contact: 'Contato',
  Safe: 'Cofre',
  'Kitty Litter Lab': 'Laboratório Clandestino',
  // Vehicles
  "Pay 'N' Spray": "Pay 'N' Spray (Oficina)",
  'Mod Shop': 'Oficina de Tuning',
  'Gas Station': 'Posto de Gasolina',
  'Car Wash': 'Lava-Rápido',
  'Electric Charger': 'Carregador Elétrico',
  'Bus Stop': 'Ponto de Ônibus',
  'Train Station': 'Estação de Trem',
  'Ferry Terminal': 'Terminal de Balsa',
  'Rental Vehicle': 'Aluguel de Veículos',
  'Purchasable Garage': 'Garagem Comprável',
  Garage: 'Garagem',
  'Standout Vehicle': 'Veículo Especial',
  'Randy Vehicle': 'Veículo do Randy',
  'Moses Vehicle': 'Veículo do Moses',
  "Wyman's Untowables": 'Veículos do Wyman',
  // Style
  'Casual & Street': 'Roupas Casuais e Street',
  Sportswear: 'Roupas Esportivas',
  Formal: 'Roupas Formais',
  'Souvenir & Swimwear': 'Moda Praia e Souvenirs',
  Thrift: 'Brechó',
  Footwear: 'Calçados',
  'Hair & Beauty': 'Cabelo e Beleza',
  Tattoos: 'Estúdio de Tatuagem',
  Electronics: 'Eletrônicos',
  'Unique Style': 'Roupa Exclusiva',
  'Unique Look': 'Visual Exclusivo',
  Watch: 'Relojoaria',
  // Food & Drink
  'Cafes & Takeout': 'Cafés e Lanchonetes',
  Bar: 'Bar',
  'Street Food': 'Comida de Rua',
  // Exploration
  'Underwater Discoveries': 'Descobertas Subaquáticas',
  Meteorite: 'Meteorito',
  'Book Swap': 'Troca de Livros',
  'Unique Weapon Variant': 'Arma Exclusiva',
  'Cocaine Flamingo': 'Flamingo Colecionável',
  'Magazine, Book, or Comic': 'Revista, Livro ou HQ',
  'Unique Playlist': 'Playlist Exclusiva',
  '1010 Mural': 'Mural 1010',
  // Kenton's Treasures
  'Gold Doubloon': 'Dobrão de Ouro',
  Shipwreck: 'Naufrágio',
  "Kenton's Treasure": 'Tesouro do Kenton',
  // WAiNK Locations
  Landmark: 'Marco Histórico',
  Curiosity: 'Curiosidade',
  Sculpture: 'Escultura',
  'Peewee Billboard': 'Outdoor Peewee',
  'NoFlusher Tag': 'Grafite NoFlusher',
  // AHOL Street Art
  Armchair: 'Poltrona',
  Bucket: 'Balde',
  Chair: 'Cadeira',
  Cone: 'Cone',
  Container: 'Contêiner',
  Fridge: 'Geladeira',
  Mattress: 'Colchão',
  Pallet: 'Palete',
  Tire: 'Pneu',
  TV: 'TV',
  Wheel: 'Roda',
  // Sports
  'Basketball Hoop': 'Quadra de Basquete',
  'Golf Course': 'Campo de Golfe',
  'Mini-Golf Course': 'Minigolfe',
  'Pool Table': 'Mesa de Sinuca',
  'Meditation Spot': 'Ponto de Meditação',
  // Activities
  'Shooting Range': 'Estande de Tiro',
  'Arcade Machine': 'Fliperama',
  'Fishing Hotspot': 'Ponto de Pesca',
  // Stunts
  'Stunt Jump': 'Salto Acrobático',
  'Base Jump': 'Salto de Paraquedas',
  'Knife Flight': 'Voo de Faca',
  'Under the Bridge': 'Sob a Ponte',
  // Racing
  'Racing Introduction': 'Introdução de Corrida',
  'Racing Challenge': 'Desafio de Corrida',
  'Thrillbilly Mud Club': 'Clube da Lama Thrillbilly',
  'Animal Crackers': 'Corrida Animal Crackers',
  "Hit 'n' Run VC": "Corrida Hit 'n' Run VC",
  'Hamlet Boone Speedway': 'Autódromo Hamlet Boone',
  'Ambrosia Raceway': 'Autódromo de Ambrosia',
  'Gellhorn Raceway': 'Autódromo de Gellhorn',
  'Top Fun Drones': 'Corrida de Drones Top Fun',
  // Illegal Operations
  Criminals: 'Criminosos',
};

const SECURITY_PT_BR: Record<string, string> = {
  Low: 'Baixo',
  low: 'Baixo',
  Baixa: 'Baixo',
  Medium: 'Médio',
  medium: 'Médio',
  Média: 'Médio',
  High: 'Alto',
  high: 'Alto',
  Alta: 'Alto',
  None: 'Nenhum',
  none: 'Nenhum',
  Nenhuma: 'Nenhum',
  'Very High': 'Muito alto',
  alarmed: 'Com alarme',
  deactivated: 'Alarme desativado',
};

const STEALABLE_PT_BR: Record<string, string> = {
  'Cash Drawer': 'Gaveta de dinheiro',
  Safe: 'Cofre',
  Vault: 'Caixa-forte',
  'Deposit Boxes': 'Caixas de depósito',
  'Jewelry Case': 'Vitrine de joias',
  'Jewelry Cases': 'Vitrines de joias',
  'Display Case': 'Vitrine',
  'Display Cases': 'Vitrines',
  ATM: 'Caixa eletrônico',
  Cash: 'Dinheiro',
  Weapons: 'Armas',
  Drugs: 'Drogas',
};

const FEATURE_PT_BR: Record<string, string> = {
  ATM: 'Caixa eletrônico',
  'Changing Room': 'Provador',
  CHANGING: 'Provador',
  Food: 'Comida',
  FOOD: 'Comida',
  Drink: 'Bebidas',
  Drinks: 'Bebidas',
  DRINKS: 'Bebidas',
  Restroom: 'Banheiro',
  Vending: 'Máquina de vendas',
  'Vending Machine': 'Máquina de vendas',
  'Pool Table': 'Mesa de sinuca',
  POOL: 'Mesa de sinuca',
  'Arcade Machine': 'Máquina de fliperama',
  ARCADE: 'Máquina de fliperama',
  WEAPON_LOCKER: 'Armário de armas',
  FISHING_LICENSE: 'Licença de pesca',
  MAKEUP: 'Maquiagem',
  NAIL_TECH: 'Manicure',
  HANGER: 'Guarda-roupa',
};

const STYLE_PT_BR: Record<string, string> = {
  Casual: 'Casual',
  Street: 'Urbano',
  Sportswear: 'Esportivo',
  Formal: 'Formal / Luxo',
  Swimwear: 'Moda Praia',
  Thrift: 'Brechó',
  Footwear: 'Calçados',
  Retro: 'Retrô',
  Muscle: 'Muscle Cars',
  Exotic: 'Carros Exóticos',
  Tuner: 'Tuning',
  Offroad: 'Off-Road',
};

export function translateSectionTitle(title: string): string {
  return SECTION_PT_BR[title] || title;
}

export function translateGroupTitle(title: string): string {
  return GROUP_PT_BR[title] || title;
}

export function translateCategoryTitle(title: string): string {
  return CATEGORY_PT_BR[title] || title;
}

export function translateSecurityLevel(security: string | null): string | null {
  if (!security) return null;
  return SECURITY_PT_BR[security] || security;
}

export function translateStealableItem(item: string): string {
  return STEALABLE_PT_BR[item] || item;
}

export function translateFeatureItem(feature: string): string {
  return FEATURE_PT_BR[feature] || feature;
}

export function translateStyleOrSpecialty(val: string | null): string | null {
  if (!val) return null;
  return STYLE_PT_BR[val] || val;
}

/**
 * Parses MapGenie's structured markdown description (e.g. Robberies Take Value, Security,
 * Features, Things to Steal, Key Valuables, Location notes) into clean structured fields.
 */
export function parseLocationDetails(description: string): ParsedLocationDetails {
  const result: ParsedLocationDetails = {
    takeValue: null,
    security: null,
    features: [],
    thingsToSteal: [],
    keyValuables: [],
    customRows: [],
    descriptionText: null,
    popupCategoryLabel: null,
    membershipCost: null,
    specialty: null,
    style: null,
    challenge: null,
    timeToBeat: null,
    trackMarshal: null,
    waiver: null,
    locationNote: null,
    extraNotes: [],
  };

  if (!description || !description.trim()) {
    return result;
  }

  const lines = description
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim());

  let currentListTarget: 'features' | 'thingsToSteal' | 'keyValuables' | 'extra' | null =
    null;

  for (const line of lines) {
    if (!line) {
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      const itemText = line.slice(2).trim();
      if (!itemText) continue;
      if (currentListTarget === 'features') {
        result.features.push(itemText);
      } else if (currentListTarget === 'thingsToSteal') {
        result.thingsToSteal.push(itemText);
      } else if (currentListTarget === 'keyValuables') {
        result.keyValuables.push(itemText);
      } else {
        result.extraNotes.push(itemText);
      }
      continue;
    }

    const kvMatch =
      line.match(/^\*\*([^*]+?):\*\*\s*(.*)$/) ||
      line.match(/^([A-Za-z\s]+):\s*(.*)$/);
    if (kvMatch) {
      const rawKey = kvMatch[1].trim().toLowerCase();
      const value = kvMatch[2].trim();

      if (rawKey === 'take value') {
        result.takeValue = value ? value.replace(/\s*-\s*/g, '–') : null;
        currentListTarget = null;
      } else if (rawKey === 'security') {
        result.security = value || null;
        currentListTarget = null;
      } else if (rawKey === 'features') {
        currentListTarget = 'features';
        if (value) result.features.push(value);
      } else if (rawKey === 'things to steal') {
        currentListTarget = 'thingsToSteal';
        if (value) result.thingsToSteal.push(value);
      } else if (rawKey === 'key valuables') {
        currentListTarget = 'keyValuables';
        if (value) result.keyValuables.push(value);
      } else if (rawKey === 'membership cost') {
        result.membershipCost = value || null;
        currentListTarget = null;
      } else if (rawKey === 'specialty') {
        result.specialty = value || null;
        currentListTarget = null;
      } else if (rawKey === 'style') {
        result.style = value || null;
        currentListTarget = null;
      } else if (rawKey === 'challenge') {
        result.challenge = value || null;
        currentListTarget = null;
      } else if (rawKey === 'time to beat') {
        result.timeToBeat = value || null;
        currentListTarget = null;
      } else if (rawKey === 'track marshal') {
        result.trackMarshal = value || null;
        currentListTarget = null;
      } else if (rawKey === 'waiver') {
        result.waiver = value || null;
        currentListTarget = null;
      } else if (rawKey === 'location') {
        result.locationNote = value || null;
        currentListTarget = null;
      } else if (rawKey === 'ranges') {
        currentListTarget = 'extra';
      } else {
        result.extraNotes.push(`${kvMatch[1].trim()}: ${value}`);
        currentListTarget = null;
      }
      continue;
    }

    const cleaned = line.replace(/\*\*/g, '').trim();
    if (cleaned) {
      if (!result.locationNote && lines.length === 1) {
        result.locationNote = cleaned;
      } else {
        result.extraNotes.push(cleaned);
      }
    }
  }

  return result;
}

/**
 * Filters locations by active category IDs and an optional search query.
 * Uses precomputed `searchHaystack` when available for O(1) string normalization overhead.
 */
export function filterLeonidaLocations<
  T extends LeonidaLocation & { searchHaystack?: string }
>(
  locations: T[],
  activeCategoryIds: Set<number>,
  searchQuery: string,
  categoriesById: Map<number, LeonidaCategory>,
  regionsById: Map<number, LeonidaRegion>
): T[] {
  const trimmed = searchQuery.trim();

  if (!trimmed) {
    const out: T[] = [];
    for (let i = 0; i < locations.length; i++) {
      const loc = locations[i];
      if (activeCategoryIds.has(loc.c)) {
        out.push(loc);
      }
    }
    return out;
  }

  const normalizedQuery = normalizeSearchText(trimmed);
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const out: T[] = [];

  for (let i = 0; i < locations.length; i++) {
    const loc = locations[i];
    if (!activeCategoryIds.has(loc.c)) {
      continue;
    }
    let haystack = loc.searchHaystack;
    if (!haystack) {
      const rawCatTitle = categoriesById.get(loc.c)?.title || '';
      const ptCatTitle = translateCategoryTitle(rawCatTitle);
      const regionTitle = (loc.r && regionsById.get(loc.r)?.title) || '';
      haystack = normalizeSearchText(
        `${loc.t} ${loc.catPt || ''} ${rawCatTitle} ${ptCatTitle} ${regionTitle} ${loc.descPt || ''} ${loc.d}`
      );
    }

    let matchesAll = true;
    for (let j = 0; j < tokens.length; j++) {
      if (!haystack.includes(tokens[j])) {
        matchesAll = false;
        break;
      }
    }
    if (matchesAll) {
      out.push(loc);
    }
  }

  return out;
}

/**
 * Module-level cache for the prepared Leonida map dataset and sprite atlas image.
 * Allows preloading while the user is browsing the Hub so opening the Interactive Map is instantaneous.
 */
let cachedPreparedDataset: PreparedLeonidaDataset | null = null;
let preloadPromise: Promise<PreparedLeonidaDataset> | null = null;

export function getCachedLeonidaMapAssets(): PreparedLeonidaDataset | null {
  return cachedPreparedDataset;
}

export function prepareLeonidaDataset(
  data: LeonidaMapDataset,
  atlasImage: HTMLImageElement | null = null
): PreparedLeonidaDataset {
  const categoriesById = new Map<number, LeonidaCategory>();
  const groupsById = new Map<number, LeonidaGroup>();
  const regionsById = new Map<number, LeonidaRegion>();
  const allCategoryIds: number[] = [];

  for (const group of data.groups) {
    groupsById.set(group.id, group);
    for (const cat of group.categories) {
      categoriesById.set(cat.id, cat);
      allCategoryIds.push(cat.id);
    }
  }

  const regionsWithUV: PreparedLeonidaRegion[] = data.regions.map((region) => {
    regionsById.set(region.id, region);
    const { u, v } = latLngToLeonidaUnit(region.lat, region.lng);
    return {
      ...region,
      u,
      v,
    };
  });

  // Precompute normalized category title pairs once per category
  const catSearchTextById = new Map<number, string>();
  for (const [id, cat] of categoriesById.entries()) {
    catSearchTextById.set(
      id,
      `${cat.title} ${translateCategoryTitle(cat.title)}`
    );
  }

  const locationsWithUV: PreparedLeonidaLocation[] = new Array(
    data.locations.length
  );
  const highValueRobberies: PreparedLeonidaLocation[] = [];

  for (let i = 0; i < data.locations.length; i++) {
    const loc = data.locations[i];
    const { u, v } = latLngToLeonidaUnit(loc.lat, loc.lng);
    const catText = catSearchTextById.get(loc.c) || '';
    const regTitle = loc.r !== null ? regionsById.get(loc.r)?.title || '' : '';
    const searchHaystack = normalizeSearchText(
      `${loc.t} ${loc.catPt || ''} ${catText} ${regTitle} ${loc.descPt || ''} ${loc.takePt || ''} ${loc.d}`
    );
    const parsedDetails = parseLocationDetails(loc.d);

    // Enrich parsedDetails with official gta6map.io/pt fields when present
    if (loc.takePt) {
      parsedDetails.takeValue = loc.takePt;
    }
    if (loc.secPt) {
      parsedDetails.security = loc.secPt;
    }
    if (loc.featuresPt && loc.featuresPt.length > 0) {
      parsedDetails.features = loc.featuresPt;
    }
    if (loc.valuablesPt && loc.valuablesPt.length > 0) {
      parsedDetails.keyValuables = loc.valuablesPt;
    }
    if (loc.rowsPt && loc.rowsPt.length > 0) {
      parsedDetails.customRows = loc.rowsPt;
    }
    if (loc.descPt) {
      parsedDetails.descriptionText = loc.descPt;
    }
    if (loc.catPt) {
      parsedDetails.popupCategoryLabel = loc.catPt;
    }

    const prepared: PreparedLeonidaLocation = {
      ...loc,
      u,
      v,
      searchHaystack,
      parsedDetails,
    };
    locationsWithUV[i] = prepared;

    if (
      highValueRobberies.length < 14 &&
      (loc.c === 29023 || loc.c === 29026 || loc.c === 29022 || loc.c === 29025)
    ) {
      highValueRobberies.push(prepared);
    }
  }

  return {
    dataset: data,
    categoriesById,
    groupsById,
    regionsById,
    allCategoryIds,
    defaultActiveCategoryIds: getDefaultActiveCategoryIds(data.groups),
    locationsWithUV,
    regionsWithUV,
    highValueRobberies,
    atlasImage,
  };
}

export function preloadLeonidaMapAssets(): Promise<PreparedLeonidaDataset> {
  if (cachedPreparedDataset) {
    return Promise.resolve(cachedPreparedDataset);
  }
  if (preloadPromise) {
    return preloadPromise;
  }

  preloadPromise = fetch('/data/leonida-map-data.json')
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Falha ao carregar dados do mapa (${res.status})`);
      }
      return res.json();
    })
    .then((data: LeonidaMapDataset) => {
      const prepared = prepareLeonidaDataset(data, null);
      cachedPreparedDataset = prepared;

      if (typeof Image !== 'undefined') {
        const img = new Image();
        img.decoding = 'async';
        img.src = data.atlas.url;
        img.onload = () => {
          prepared.atlasImage = img;
        };
      }

      return prepared;
    })
    .catch((err) => {
      preloadPromise = null;
      throw err;
    });

  return preloadPromise;
}
