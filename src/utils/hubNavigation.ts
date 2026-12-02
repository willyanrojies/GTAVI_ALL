export type SectionId = 'inicio' | 'mapa' | 'comandos' | 'guia' | 'sobre';

export type ReservedModuleKey = 'mapa' | 'comandos' | 'guia';

export interface NavItem {
  id: SectionId;
  label: string;
  href: string;
  isFutureModule?: boolean;
}

export interface FeatureCardItem {
  id: string;
  number: string;
  key: 'mapa' | 'comandos' | 'guia';
  title: string;
  description: string;
  accentLabel: string;
  gradientFrom: string;
  gradientTo: string;
  borderColor: string;
  glowColor: string;
  actionLabel: string;
}

export interface PortalSearchItem {
  id: string;
  title: string;
  category: string;
  description: string;
  sectionId: SectionId;
  status: 'Disponível no Hub' | 'Estrutura Preparada';
}

export interface ReservedModuleNotice {
  key: 'mapa' | 'comandos' | 'guia';
  title: string;
  subtitle: string;
  description: string;
  architectureNote: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Início', href: '#inicio' },
  { id: 'mapa', label: 'Mapa', href: '#explorar', isFutureModule: true },
  { id: 'comandos', label: 'Comandos', href: '#explorar', isFutureModule: true },
  { id: 'sobre', label: 'Sobre', href: '#sobre' },
];

export const FEATURE_CARDS: FeatureCardItem[] = [
  {
    id: 'card-01',
    number: '01',
    key: 'mapa',
    title: 'Mapa Interativo',
    description:
      'Explore Vice City e descubra todos os locais, pontos de interesse e segredos espalhados pelo mapa.',
    accentLabel: 'Cartografia & Pontos de Interesse',
    gradientFrom: '#7F4584',
    gradientTo: '#BE5F8C',
    borderColor: '#7F4584',
    glowColor: '#BE5F8C',
    actionLabel: 'Acessar Estrutura do Mapa',
  },
  {
    id: 'card-02',
    number: '02',
    key: 'comandos',
    title: 'Comandos Ocultos/Cheats',
    description:
      'Descubra comandos, códigos e segredos que podem ser encontrados no universo de GTA VI.',
    accentLabel: 'Sistema de Códigos & Segredos',
    gradientFrom: '#A34890',
    gradientTo: '#CC5E5A',
    borderColor: '#A34890',
    glowColor: '#CC5E5A',
    actionLabel: 'Abrir Lista de Comandos',
  },
];

export const RESERVED_MODULES: Record<'mapa' | 'comandos' | 'guia', ReservedModuleNotice> = {
  mapa: {
    key: 'mapa',
    title: 'Mapa Interativo',
    subtitle: 'Módulo reservado para a próxima etapa de desenvolvimento',
    description:
      'Explore Vice City e descubra todos os locais, pontos de interesse e segredos espalhados pelo mapa.',
    architectureNote:
      'A estrutura visual e as rotas de navegação do GTA6 ALL já estão preparadas para integrar a camada cartográfica completa de Vice City sem dados fictícios.',
  },
  comandos: {
    key: 'comandos',
    title: 'Comandos Ocultos',
    subtitle: 'Biblioteca reservada para a próxima etapa de desenvolvimento',
    description:
      'Descubra comandos, códigos e segredos que podem ser encontrados no universo de GTA VI.',
    architectureNote:
      'O sistema de consulta e filtragem por plataforma está estruturado no Hub inicial, aguardando a inclusão oficial de comandos verificados.',
  },
  guia: {
    key: 'guia',
    title: 'Guia GTA VI',
    subtitle: 'Acervo editorial e descobertas do universo',
    description:
      'Um espaço dedicado a reunir informações, descobertas e curiosidades sobre o jogo.',
    architectureNote:
      'Catálogo modular preparado para organizar informações confirmadas, análises de ambiente e referências de Vice City.',
  },
};

export const PORTAL_SEARCH_ITEMS: PortalSearchItem[] = [
  {
    id: 'search-hub',
    title: 'GTA6 ALL — Hub Inicial',
    category: 'Apresentação',
    description:
      'Explore cada detalhe de Vice City. Seu ponto de referência para descobrir segredos, explorar o mapa e conhecer tudo sobre o universo de Grand Theft Auto VI.',
    sectionId: 'inicio',
    status: 'Disponível no Hub',
  },
  {
    id: 'search-mapa',
    title: 'Mapa Interativo',
    category: 'Funcionalidade Principal',
    description:
      'Explore Vice City e descubra todos os locais, pontos de interesse e segredos espalhados pelo mapa.',
    sectionId: 'mapa',
    status: 'Estrutura Preparada',
  },
  {
    id: 'search-comandos',
    title: 'Comandos Ocultos',
    category: 'Funcionalidade Principal',
    description:
      'Descubra comandos, códigos e segredos que podem ser encontrados no universo de GTA VI.',
    sectionId: 'comandos',
    status: 'Estrutura Preparada',
  },
];

export function filterPortalSections(
  items: PortalSearchItem[],
  query: string
): PortalSearchItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return items;
  }
  return items.filter(
    (item) =>
      item.title.toLowerCase().includes(normalized) ||
      item.description.toLowerCase().includes(normalized) ||
      item.category.toLowerCase().includes(normalized)
  );
}

export function getReservedModuleNotice(
  key: 'mapa' | 'comandos' | 'guia'
): ReservedModuleNotice {
  return RESERVED_MODULES[key];
}
