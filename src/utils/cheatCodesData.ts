export type DPadDirection = 'up' | 'down' | 'left' | 'right';

export type CheatCategoryKey =
  | 'todos'
  | 'jogador_clima'
  | 'combate'
  | 'veiculos'
  | 'filtros';

export interface HowToUseStep {
  number: string;
  text: string;
}

export interface CheatCodeItem {
  id: string;
  name: string;
  category: Exclude<CheatCategoryKey, 'todos'>;
  categoryLabel: string;
  requirement: string;
  sequence: DPadDirection[];
  searchKeywords?: string[];
}

export const HOW_TO_USE_STEPS: HowToUseStep[] = [
  {
    number: '01',
    text: 'Termine a história principal e desbloqueie o código.',
  },
  {
    number: '02',
    text: 'Aperte ↑ no direcional (D-pad) para abrir o celular no jogo.',
  },
  {
    number: '03',
    text: 'PS5: Segure L1, aperte R1. Xbox: Segure LB, aperte RB.',
  },
  {
    number: '04',
    text: 'Digite o código no direcional (D-pad).',
  },
];

export const CHEAT_WARNING_NOTICE =
  'SALVE ANTES | Códigos bloqueiam salvamento, troféus e conquistas nessa sessão.';

export const CHEAT_CATEGORIES: {
  key: CheatCategoryKey;
  label: string;
}[] = [
  { key: 'todos', label: 'Todos os Códigos' },
  { key: 'jogador_clima', label: 'Jogador e Clima' },
  { key: 'combate', label: 'Códigos de Combate' },
  { key: 'veiculos', label: 'Gerar Veículos' },
  { key: 'filtros', label: 'Filtros de Tela' },
];

export const CHEAT_CODES: CheatCodeItem[] = [
  // JOGADOR E CLIMA
  {
    id: 'cheat-250k',
    name: '$250,000',
    category: 'jogador_clima',
    categoryLabel: 'Jogador e Clima',
    requirement: 'Apenas história principal',
    sequence: ['up', 'right', 'down', 'left', 'up', 'left', 'down', 'right'],
    searchKeywords: [
      'dinheiro',
      'dinheiro infinito',
      'grana',
      '250k',
      '250000',
      '250.000',
      'dolar',
      'rico',
    ],
  },
  {
    id: 'cheat-foco-ilimitado',
    name: 'Foco Ilimitado',
    category: 'jogador_clima',
    categoryLabel: 'Jogador e Clima',
    requirement: 'Apenas história principal',
    sequence: [
      'down',
      'up',
      'up',
      'down',
      'up',
      'down',
      'up',
      'down',
      'up',
      'right',
    ],
    searchKeywords: ['foco', 'foco infinito', 'habilidade', 'camera lenta'],
  },
  {
    id: 'cheat-alterar-clima',
    name: 'Alterar Clima',
    category: 'jogador_clima',
    categoryLabel: 'Jogador e Clima',
    requirement: 'Apenas história principal',
    sequence: ['down', 'right', 'up', 'down', 'right', 'up', 'right'],
    searchKeywords: ['clima', 'tempo', 'chuva', 'sol', 'mudar clima'],
  },
  {
    id: 'cheat-aumentar-procurado',
    name: 'Aumentar Procurado',
    category: 'jogador_clima',
    categoryLabel: 'Jogador e Clima',
    requirement: 'Perca 3 estrelas de procurado 25 vezes',
    sequence: ['left', 'down', 'right', 'down', 'up', 'down', 'up'],
    searchKeywords: ['policia', 'estrelas', 'nivel de procurado', 'procurado'],
  },
  {
    id: 'cheat-colete-balistico',
    name: 'Colete Balístico',
    category: 'jogador_clima',
    categoryLabel: 'Jogador e Clima',
    requirement: 'Complete 100 treinos',
    sequence: [
      'down',
      'up',
      'left',
      'up',
      'up',
      'up',
      'up',
      'up',
      'down',
      'down',
    ],
    searchKeywords: ['colete', 'vida', 'armadura', 'defesa', 'escudo'],
  },

  // CÓDIGOS DE COMBATE
  {
    id: 'cheat-municao-maxima',
    name: 'Munição Máxima',
    category: 'combate',
    categoryLabel: 'Códigos de Combate',
    requirement: '25 medalhas de bronze+ nos estandes de tiro',
    sequence: [
      'down',
      'up',
      'right',
      'down',
      'left',
      'left',
      'up',
      'up',
      'down',
      'left',
    ],
    searchKeywords: ['municao', 'balas', 'armas', 'tiro'],
  },
  {
    id: 'cheat-municao-infinita',
    name: 'Munição Infinita',
    category: 'combate',
    categoryLabel: 'Códigos de Combate',
    requirement: '25 medalhas de prata+ nos estandes de tiro',
    sequence: [
      'down',
      'up',
      'right',
      'down',
      'left',
      'left',
      'up',
      'down',
      'down',
      'down',
    ],
    searchKeywords: ['municao infinita', 'balas infinitas', 'armas', 'tiro'],
  },
  {
    id: 'cheat-sem-recarregar',
    name: 'Sem Recarregar',
    category: 'combate',
    categoryLabel: 'Códigos de Combate',
    requirement: '25 medalhas de ouro nos estandes de tiro',
    sequence: [
      'down',
      'up',
      'right',
      'down',
      'left',
      'left',
      'up',
      'down',
      'down',
      'up',
    ],
    searchKeywords: ['recarregar', 'pente infinito', 'tiro rapido'],
  },
  {
    id: 'cheat-forca-ataque',
    name: 'Força de Ataque',
    category: 'combate',
    categoryLabel: 'Códigos de Combate',
    requirement: 'Apenas história principal',
    sequence: [
      'down',
      'up',
      'left',
      'left',
      'right',
      'down',
      'down',
      'up',
      'down',
    ],
    searchKeywords: ['forca', 'soco', 'ataque', 'dano'],
  },
  {
    id: 'cheat-balas-explosivas',
    name: 'Balas Explosivas',
    category: 'combate',
    categoryLabel: 'Códigos de Combate',
    requirement: 'Cause dano explosivo a 20 inimigos',
    sequence: [
      'down',
      'up',
      'left',
      'left',
      'right',
      'down',
      'down',
      'up',
      'right',
    ],
    searchKeywords: ['explosao', 'tiro explosivo', 'balas', 'combate'],
  },
  {
    id: 'cheat-forca-veicular',
    name: 'Força Veicular',
    category: 'combate',
    categoryLabel: 'Códigos de Combate',
    requirement: 'Mate 25 inimigos usando um veículo',
    sequence: [
      'down',
      'up',
      'left',
      'left',
      'right',
      'down',
      'left',
      'up',
      'down',
    ],
    searchKeywords: ['carro forte', 'veiculo', 'batida', 'carro indestrutivel'],
  },

  // GERAR VEÍCULOS
  {
    id: 'cheat-maibatsu-boomazoom',
    name: 'Maibatsu Boomazoom',
    category: 'veiculos',
    categoryLabel: 'Gerar Veículos',
    requirement: 'Complete 5 desafios de compras',
    sequence: ['left', 'up', 'right', 'down', 'left', 'left', 'up', 'left'],
    searchKeywords: ['moto', 'veiculo', 'carro', 'maibatsu', 'boomazoom'],
  },
  {
    id: 'cheat-mtl-pumper',
    name: 'MTL Pumper',
    category: 'veiculos',
    categoryLabel: 'Gerar Veículos',
    requirement: 'Descubra no menu Progresso',
    sequence: ['left', 'up', 'right', 'down', 'left', 'right', 'right', 'up'],
    searchKeywords: ['caminhao', 'bombeiro', 'veiculo', 'mtl', 'pumper'],
  },
  {
    id: 'cheat-hvy-bulldozer',
    name: 'HVY Bulldozer',
    category: 'veiculos',
    categoryLabel: 'Gerar Veículos',
    requirement: 'Descubra no menu Progresso',
    sequence: [
      'left',
      'up',
      'right',
      'down',
      'left',
      'right',
      'right',
      'down',
    ],
    searchKeywords: ['trator', 'escavadeira', 'bulldozer', 'veiculo', 'hvy'],
  },

  // FILTROS DE TELA
  {
    id: 'cheat-cataclismo',
    name: 'Cataclismo',
    category: 'filtros',
    categoryLabel: 'Filtros de Tela',
    requirement: 'Descubra Martha’s Vamos no menu Progresso',
    sequence: [
      'down',
      'down',
      'up',
      'right',
      'right',
      'up',
      'left',
      'left',
      'right',
      'right',
    ],
    searchKeywords: ['filtro', 'tela', 'efeito', 'cataclismo'],
  },
  {
    id: 'cheat-casa-de-bonecas',
    name: 'Casa de Bonecas',
    category: 'filtros',
    categoryLabel: 'Filtros de Tela',
    requirement: 'Passe 8 horas com seu parceiro',
    sequence: [
      'down',
      'down',
      'up',
      'right',
      'right',
      'up',
      'left',
      'left',
      'down',
      'right',
    ],
    searchKeywords: ['filtro', 'tela', 'boneca', 'efeito'],
  },
  {
    id: 'cheat-gloria-desbotada',
    name: 'Glória Desbotada',
    category: 'filtros',
    categoryLabel: 'Filtros de Tela',
    requirement: 'Roube 50 lojas com seu parceiro',
    sequence: [
      'down',
      'down',
      'up',
      'right',
      'right',
      'up',
      'left',
      'left',
      'left',
      'right',
    ],
    searchKeywords: ['filtro', 'tela', 'gloria', 'desbotada', 'efeito'],
  },
];

function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterCheatCodes(
  items: CheatCodeItem[],
  category: CheatCategoryKey,
  searchQuery: string
): CheatCodeItem[] {
  const normalizedQuery = normalizeSearchText(searchQuery);
  const queryTokens = normalizedQuery.split(/\s+/).filter(Boolean);

  return items.filter((item) => {
    const matchesCategory =
      category === 'todos' || item.category === category;
    if (!matchesCategory) return false;
    if (queryTokens.length === 0) return true;

    const searchableHaystack = normalizeSearchText(
      [
        item.name,
        item.requirement,
        item.categoryLabel,
        ...(item.searchKeywords ?? []),
      ].join(' ')
    );

    return queryTokens.every((token) => searchableHaystack.includes(token));
  });
}

export function formatDPadArrow(dir: DPadDirection): string {
  switch (dir) {
    case 'up':
      return '↑';
    case 'down':
      return '↓';
    case 'left':
      return '←';
    case 'right':
      return '→';
  }
}

export type HiddenCommandCategoryKey =
  | 'veiculos_interacao'
  | 'exploracao_leonida'
  | 'combate_luta'
  | 'barcos_avioes';

export type ControllerButtonShape = 'triangle' | 'circle' | 'square' | 'cross';

export type HiddenCommandToken =
  | {
      type: 'shape_button';
      shape: ControllerButtonShape;
      xboxLetter: 'Y' | 'B' | 'X' | 'A';
      label: string;
    }
  | {
      type: 'dpad';
      direction: DPadDirection;
      label: string;
    }
  | {
      type: 'stick';
      stick: 'L' | 'R' | 'L3' | 'R3';
      direction?: DPadDirection;
      label: string;
    }
  | {
      type: 'shoulder';
      ps: 'L1' | 'R1' | 'L2' | 'R2';
      xbox: 'LB' | 'RB' | 'LT' | 'RT';
      label: string;
    }
  | {
      type: 'modifier';
      label: string;
    }
  | {
      type: 'sep';
      label: string;
    };

export interface HiddenCommandItem {
  id: string;
  number: string;
  name: string;
  category: HiddenCommandCategoryKey;
  categoryLabel: string;
  description: string;
  contextLabel: string;
  tokens: HiddenCommandToken[];
  searchKeywords?: string[];
}

export const HIDDEN_COMMAND_CATEGORIES: ReadonlyArray<{
  key: HiddenCommandCategoryKey;
  label: string;
  rightColumnHeader: string;
}> = [
  {
    key: 'veiculos_interacao',
    label: 'INTERAÇÃO COM VEÍCULOS',
    rightColumnHeader: 'PS5 / XBOX SERIES X|S',
  },
  {
    key: 'exploracao_leonida',
    label: 'EXPLORAÇÃO EM LEONIDA',
    rightColumnHeader: 'PS5 / XBOX SERIES X|S',
  },
  {
    key: 'combate_luta',
    label: 'COMBATE E LUTA CORPORAL',
    rightColumnHeader: 'PS5 / XBOX SERIES X|S',
  },
  {
    key: 'barcos_avioes',
    label: 'BARCOS, AVIÕES E NAVEGAÇÃO',
    rightColumnHeader: 'PS5 / XBOX SERIES X|S',
  },
];

export const HIDDEN_COMMANDS: HiddenCommandItem[] = [
  // 1. INTERAÇÃO COM VEÍCULOS (01 - 10)
  {
    id: 'cmd-01-manter-carro-ligado',
    number: '01',
    name: 'Manter o carro ligado ao sair',
    category: 'veiculos_interacao',
    categoryLabel: 'Interação com Veículos',
    contextLabel: 'Ao sair do veículo',
    description:
      'Dê dois toques rápidos ao sair do veículo para deixar o motor e os faróis ligados, ideal para fugas rápidas.',
    tokens: [
      { type: 'modifier', label: '2x Toques' },
      {
        type: 'shape_button',
        shape: 'triangle',
        xboxLetter: 'Y',
        label: 'Triângulo',
      },
    ],
    searchKeywords: ['motor', 'carro ligado', 'triangulo', 'farol', 'sair'],
  },
  {
    id: 'cmd-02-acionar-setas',
    number: '02',
    name: 'Acionar as setas do veículo',
    category: 'veiculos_interacao',
    categoryLabel: 'Interação com Veículos',
    contextLabel: 'Direcional para esquerda ou direita',
    description:
      'Use o direcional para a esquerda ou para a direita enquanto dirige para ligar os piscas de conversão.',
    tokens: [
      { type: 'dpad', direction: 'left', label: 'Esquerda' },
      { type: 'sep', label: 'ou' },
      { type: 'dpad', direction: 'right', label: 'Direita' },
    ],
    searchKeywords: ['seta', 'pisca', 'direcional', 'carro', 'transito'],
  },
  {
    id: 'cmd-03-alternar-farois',
    number: '03',
    name: 'Alternar os faróis',
    category: 'veiculos_interacao',
    categoryLabel: 'Interação com Veículos',
    contextLabel: 'Dirigindo qualquer veículo',
    description:
      'Acione o comando enquanto dirige para alternar entre farol baixo, farol alto e luzes apagadas.',
    tokens: [
      { type: 'modifier', label: 'Pressionar' },
      {
        type: 'shape_button',
        shape: 'circle',
        xboxLetter: 'B',
        label: 'Círculo',
      },
    ],
    searchKeywords: ['farol', 'luz', 'circulo', 'noite', 'carro'],
  },
  {
    id: 'cmd-04-esconder-atras-volante',
    number: '04',
    name: 'Esconder-se atrás do volante',
    category: 'veiculos_interacao',
    categoryLabel: 'Interação com Veículos',
    contextLabel: 'Com o veículo estacionado',
    description:
      'Mantenha o botão pressionado dentro do carro estacionado para abaixar a cabeça e dificultar a visão da polícia.',
    tokens: [
      { type: 'modifier', label: 'Segurar' },
      {
        type: 'shape_button',
        shape: 'circle',
        xboxLetter: 'B',
        label: 'Círculo',
      },
    ],
    searchKeywords: ['esconder', 'volante', 'policia', 'furtivo', 'agachar'],
  },
  {
    id: 'cmd-05-controlar-vidros',
    number: '05',
    name: 'Controlar vidros e outras funções',
    category: 'veiculos_interacao',
    categoryLabel: 'Interação com Veículos',
    contextLabel: 'Segure direcional esquerdo + analógico direito para cima',
    description:
      'Mantenha o direcional esquerdo pressionado e mova o analógico direito para cima para subir/descer vidros e operar funções da cabine.',
    tokens: [
      { type: 'modifier', label: 'Segurar' },
      { type: 'dpad', direction: 'left', label: 'Esquerda' },
      { type: 'sep', label: '+' },
      { type: 'stick', stick: 'R', direction: 'up', label: 'Analógico R' },
    ],
    searchKeywords: ['vidros', 'janela', 'capota', 'cabine', 'carro'],
  },
  {
    id: 'cmd-06-provocar-motoristas',
    number: '06',
    name: 'Provocar outros motoristas',
    category: 'veiculos_interacao',
    categoryLabel: 'Interação com Veículos',
    contextLabel: 'Pressione R3 / RS',
    description:
      'Clique no analógico direito (R3 / RS) ao volante para buzinar e provocar reações nos motoristas ao redor.',
    tokens: [
      { type: 'modifier', label: 'Pressionar' },
      { type: 'stick', stick: 'R3', label: 'R3 / RS' },
    ],
    searchKeywords: ['buzina', 'provocar', 'motorista', 'r3', 'rs'],
  },
  {
    id: 'cmd-07-golpear-com-porta',
    number: '07',
    name: 'Golpear com a porta do carro',
    category: 'veiculos_interacao',
    categoryLabel: 'Interação com Veículos',
    contextLabel: 'Ao abrir a porta do veículo',
    description:
      'Acione o comando para abrir a porta com impacto e derrubar inimigos ou ciclistas próximos.',
    tokens: [
      { type: 'modifier', label: 'Pressionar' },
      {
        type: 'shape_button',
        shape: 'square',
        xboxLetter: 'X',
        label: 'Quadrado',
      },
    ],
    searchKeywords: ['porta', 'golpe', 'bater', 'quadrado'],
  },
  {
    id: 'cmd-08-empurrar-veiculos',
    number: '08',
    name: 'Empurrar veículos',
    category: 'veiculos_interacao',
    categoryLabel: 'Interação com Veículos',
    contextLabel: 'Acione L3 / LS junto ao para-choque',
    description:
      'Aproxime-se do para-choque dianteiro ou traseiro a pé e pressione L3 / LS para empurrar o carro manualmente.',
    tokens: [
      { type: 'modifier', label: 'No Para-choque' },
      { type: 'stick', stick: 'L3', label: 'L3 / LS' },
    ],
    searchKeywords: ['empurrar', 'para-choque', 'l3', 'ls', 'carro'],
  },
  {
    id: 'cmd-09-desvirar-carros-capotados',
    number: '09',
    name: 'Desvirar carros capotados',
    category: 'veiculos_interacao',
    categoryLabel: 'Interação com Veículos',
    contextLabel: 'Acione L3 / LS na lateral do veículo',
    description:
      'Aproxime-se da lateral de um carro capotado e use o mesmo comando de empurrar (L3 / LS) para colocá-lo de volta nas rodas.',
    tokens: [
      { type: 'modifier', label: 'Na Lateral' },
      { type: 'stick', stick: 'L3', label: 'L3 / LS' },
    ],
    searchKeywords: ['desvirar', 'capotado', 'virar carro', 'l3', 'ls'],
  },
  {
    id: 'cmd-10-dedo-meio-veiculo',
    number: '10',
    name: 'Mostrar o dedo do meio (no veículo)',
    category: 'veiculos_interacao',
    categoryLabel: 'Interação com Veículos',
    contextLabel: 'Aperte R1 / RB e mova a câmera com o analógico direito',
    description:
      'Sem arma equipada no veículo, pressione R1 / RB e gire o analógico direito para estender o braço pela janela.',
    tokens: [
      { type: 'shoulder', ps: 'R1', xbox: 'RB', label: 'R1 / RB' },
      { type: 'sep', label: '+' },
      { type: 'stick', stick: 'R', label: 'Analógico R' },
    ],
    searchKeywords: ['dedo do meio', 'gesto', 'janela', 'provocar', 'r1'],
  },

  // 2. EXPLORAÇÃO EM LEONIDA (11 - 16)
  {
    id: 'cmd-11-ouvir-radio-a-pe',
    number: '11',
    name: 'Ouvir rádio a pé',
    category: 'exploracao_leonida',
    categoryLabel: 'Exploração em Leonida',
    contextLabel: 'Compre e equipe fones de ouvido',
    description:
      'Adquira fones de ouvido nas lojas de Leonida e equipe-os no inventário para ouvir todas as rádios enquanto caminha.',
    tokens: [
      { type: 'modifier', label: 'Inventário' },
      { type: 'sep', label: '→' },
      { type: 'modifier', label: 'Equipar Fones de Ouvido' },
    ],
    searchKeywords: ['radio', 'fones', 'musica', 'a pe', 'caminhar'],
  },
  {
    id: 'cmd-12-descansar-apoiar-estruturas',
    number: '12',
    name: 'Descansar e apoiar-se em estruturas',
    category: 'exploracao_leonida',
    categoryLabel: 'Exploração em Leonida',
    contextLabel: 'Próximo a paredes, postes ou muretas',
    description:
      'Mantenha o botão pressionado perto de paredes, postes ou muretas para Jason ou Lucia encostarem e interagirem com o ambiente.',
    tokens: [
      { type: 'modifier', label: 'Segurar' },
      {
        type: 'shape_button',
        shape: 'circle',
        xboxLetter: 'B',
        label: 'Círculo',
      },
    ],
    searchKeywords: ['descansar', 'apoiar', 'parede', 'encostar', 'circulo'],
  },
  {
    id: 'cmd-13-apoiar-corrimao',
    number: '13',
    name: 'Apoiar-se num corrimão',
    category: 'exploracao_leonida',
    categoryLabel: 'Exploração em Leonida',
    contextLabel: 'Segure L3 / LS próximo ao corrimão',
    description:
      'Mantenha o analógico esquerdo (L3 / LS) pressionado diante de parapeitos, píeres ou varandas para se debruçar.',
    tokens: [
      { type: 'modifier', label: 'Segurar' },
      { type: 'stick', stick: 'L3', label: 'L3 / LS' },
    ],
    searchKeywords: ['corrimao', 'varanda', 'pier', 'apoiar', 'l3'],
  },
  {
    id: 'cmd-14-dedo-meio-a-pe',
    number: '14',
    name: 'Mostrar o dedo do meio (a pé)',
    category: 'exploracao_leonida',
    categoryLabel: 'Exploração em Leonida',
    contextLabel: 'Desarmado, segure L2 / LT e pressione R1 / RB',
    description:
      'Com as mãos livres, mire/foque com L2 / LT em um NPC e aperte R1 / RB para provocar diretamente.',
    tokens: [
      { type: 'modifier', label: 'Segurar' },
      { type: 'shoulder', ps: 'L2', xbox: 'LT', label: 'L2 / LT' },
      { type: 'sep', label: '+' },
      { type: 'shoulder', ps: 'R1', xbox: 'RB', label: 'R1 / RB' },
    ],
    searchKeywords: ['dedo do meio', 'provocar', 'npc', 'a pe', 'l2', 'r1'],
  },
  {
    id: 'cmd-15-trocar-objeto-mao',
    number: '15',
    name: 'Trocar um objeto de mão',
    category: 'exploracao_leonida',
    categoryLabel: 'Exploração em Leonida',
    contextLabel: 'Aperte o direcional esquerdo',
    description:
      'Ao carregar bebidas, garrafas ou itens leves, toque no direcional esquerdo para passar o objeto de uma mão para a outra.',
    tokens: [{ type: 'dpad', direction: 'left', label: 'Esquerda' }],
    searchKeywords: ['trocar de mao', 'objeto', 'bebida', 'direcional'],
  },
  {
    id: 'cmd-16-examinar-objetos-primeira-pessoa',
    number: '16',
    name: 'Examinar objetos em primeira pessoa',
    category: 'exploracao_leonida',
    categoryLabel: 'Exploração em Leonida',
    contextLabel: 'Segure L2 / LT + R3 / RS (e R2 / RT para ampliar)',
    description:
      'Segure L2 / LT e clique em R3 / RS para focar em itens ou pistas em primeira pessoa, usando R2 / RT para dar zoom.',
    tokens: [
      { type: 'modifier', label: 'Segurar' },
      { type: 'shoulder', ps: 'L2', xbox: 'LT', label: 'L2 / LT' },
      { type: 'sep', label: '+' },
      { type: 'stick', stick: 'R3', label: 'R3 / RS' },
      { type: 'sep', label: '+' },
      { type: 'shoulder', ps: 'R2', xbox: 'RT', label: 'R2 / RT (Zoom)' },
    ],
    searchKeywords: ['examinar', 'primeira pessoa', 'zoom', 'objeto', 'l2'],
  },

  // 3. COMBATE E LUTA CORPORAL (17 - 22)
  {
    id: 'cmd-17-alternar-ombro-mira',
    number: '17',
    name: 'Alternar o ombro durante a mira',
    category: 'combate_luta',
    categoryLabel: 'Combate e Luta Corporal',
    contextLabel: 'Direcional esquerdo enquanto mira',
    description:
      'Enquanto estiver mirando com uma arma de fogo, toque no direcional esquerdo para inverter o lado da câmera sobre o ombro.',
    tokens: [
      { type: 'shoulder', ps: 'L2', xbox: 'LT', label: 'Mirar (L2 / LT)' },
      { type: 'sep', label: '+' },
      { type: 'dpad', direction: 'left', label: 'Esquerda' },
    ],
    searchKeywords: ['ombro', 'mira', 'camera', 'tiroteio', 'combate'],
  },
  {
    id: 'cmd-18-rolar-durante-tiroteio',
    number: '18',
    name: 'Rolar durante um tiroteio',
    category: 'combate_luta',
    categoryLabel: 'Combate e Luta Corporal',
    contextLabel: 'Durante a mira em combate',
    description:
      'Mirando com L2 / LT, incline o analógico esquerdo para a direção desejada e acione o comando para realizar um rolamento tático.',
    tokens: [
      { type: 'shoulder', ps: 'L2', xbox: 'LT', label: 'L2 / LT' },
      { type: 'sep', label: '+' },
      { type: 'stick', stick: 'L', label: 'Mover L' },
      { type: 'sep', label: '+' },
      {
        type: 'shape_button',
        shape: 'cross',
        xboxLetter: 'A',
        label: 'X',
      },
    ],
    searchKeywords: ['rolar', 'esquiva', 'tiroteio', 'cambalhota', 'combate'],
  },
  {
    id: 'cmd-19-chutes-media-distancia',
    number: '19',
    name: 'Chutes de média distância',
    category: 'combate_luta',
    categoryLabel: 'Combate e Luta Corporal',
    contextLabel: 'Combate corpo a corpo a média distância',
    description:
      'Mantenha uma leve distância do oponente e combine o direcional com o comando de ataque para desferir chutes potentes.',
    tokens: [
      { type: 'dpad', direction: 'right', label: 'Direcional' },
      { type: 'sep', label: '+' },
      {
        type: 'shape_button',
        shape: 'square',
        xboxLetter: 'X',
        label: 'Quadrado',
      },
    ],
    searchKeywords: ['chute', 'luta', 'corpo a corpo', 'quadrado'],
  },
  {
    id: 'cmd-20-agarrao-e-chaves',
    number: '20',
    name: 'Agarrão e chaves',
    category: 'combate_luta',
    categoryLabel: 'Combate e Luta Corporal',
    contextLabel: 'Combate corpo a corpo próximo',
    description:
      'Segure R2 / RT para agarrar o inimigo no corpo a corpo e combine o botão de ação com o analógico para aplicar quedas e arremessos.',
    tokens: [
      { type: 'modifier', label: 'Segurar' },
      { type: 'shoulder', ps: 'R2', xbox: 'RT', label: 'R2 / RT' },
      { type: 'sep', label: '+' },
      {
        type: 'shape_button',
        shape: 'square',
        xboxLetter: 'X',
        label: 'Quadrado',
      },
      { type: 'sep', label: '+' },
      { type: 'stick', stick: 'L', label: 'Analógico L' },
    ],
    searchKeywords: ['agarrao', 'chave', 'queda', 'luta', 'r2'],
  },
  {
    id: 'cmd-21-mata-leao',
    number: '21',
    name: 'Mata-leão',
    category: 'combate_luta',
    categoryLabel: 'Combate e Luta Corporal',
    contextLabel: 'Finalização furtiva ou corpo a corpo',
    description:
      'Após agarrar com R2 / RT, mantenha o botão de ataque pressionado para encaixar o estrangulamento e repita para finalizar.',
    tokens: [
      { type: 'shoulder', ps: 'R2', xbox: 'RT', label: 'R2 / RT' },
      { type: 'sep', label: '+' },
      { type: 'modifier', label: 'Segurar e Repetir' },
      {
        type: 'shape_button',
        shape: 'square',
        xboxLetter: 'X',
        label: 'Quadrado',
      },
    ],
    searchKeywords: ['mata-leao', 'estrangular', 'finalizar', 'furtivo', 'luta'],
  },
  {
    id: 'cmd-22-investida-golpe-aereo',
    number: '22',
    name: 'Investida com golpe aéreo',
    category: 'combate_luta',
    categoryLabel: 'Combate e Luta Corporal',
    contextLabel: 'Em corrida na direção do alvo',
    description:
      'Em corrida embalada na direção do adversário, acione o comando de ataque para executar um golpe aéreo de impacto.',
    tokens: [
      { type: 'modifier', label: 'Correndo' },
      { type: 'sep', label: '+' },
      {
        type: 'shape_button',
        shape: 'square',
        xboxLetter: 'X',
        label: 'Quadrado',
      },
    ],
    searchKeywords: ['investida', 'golpe aereo', 'correr', 'soco', 'luta'],
  },

  // 4. BARCOS, AVIÕES E NAVEGAÇÃO (23 - 27)
  {
    id: 'cmd-23-barco-navegando-sozinho',
    number: '23',
    name: 'Deixar o barco navegando sozinho',
    category: 'barcos_avioes',
    categoryLabel: 'Barcos e Aviões',
    contextLabel: 'No comando de barcos e lanchas',
    description:
      'Dê dois toques rápidos ao sair do leme para soltar os controles mantendo a propulsão da embarcação ligada.',
    tokens: [
      { type: 'modifier', label: '2x Toques' },
      {
        type: 'shape_button',
        shape: 'triangle',
        xboxLetter: 'Y',
        label: 'Triângulo',
      },
    ],
    searchKeywords: ['barco', 'lancha', 'navegar', 'triangulo', 'mar'],
  },
  {
    id: 'cmd-24-desencalhar-barcos-jetskis',
    number: '24',
    name: 'Desencalhar barcos e jet skis',
    category: 'barcos_avioes',
    categoryLabel: 'Barcos e Aviões',
    contextLabel: 'Segure L1 / LB próximo à embarcação',
    description:
      'Se o barco ou jet ski ficar preso na areia ou no pântano, desça na margem e segure L1 / LB para empurrá-lo de volta à água.',
    tokens: [
      { type: 'modifier', label: 'Segurar' },
      { type: 'shoulder', ps: 'L1', xbox: 'LB', label: 'L1 / LB' },
    ],
    searchKeywords: ['desencalhar', 'barco', 'jet ski', 'areia', 'l1', 'lb'],
  },
  {
    id: 'cmd-25-transportar-embarcacoes',
    number: '25',
    name: 'Transportar embarcações',
    category: 'barcos_avioes',
    categoryLabel: 'Barcos e Aviões',
    contextLabel: 'Engate um reboque utilizando uma caminhonete ou SUV',
    description:
      'Alinhe a traseira de uma caminhonete ou SUV com engate à carreta náutica para rebocar lanchas e jet skis pelas rodovias.',
    tokens: [
      { type: 'modifier', label: 'SUV / Caminhonete' },
      { type: 'sep', label: '→' },
      { type: 'modifier', label: 'Engatar Reboque Náutico' },
    ],
    searchKeywords: ['reboque', 'transportar', 'barco', 'suv', 'caminhonete'],
  },
  {
    id: 'cmd-26-recolher-trem-de-pouso',
    number: '26',
    name: 'Recolher ou baixar o trem de pouso',
    category: 'barcos_avioes',
    categoryLabel: 'Barcos e Aviões',
    contextLabel: 'Pressione L3 / LS durante o voo',
    description:
      'Após decolar com aviões retráteis, clique no analógico esquerdo (L3 / LS) para recolher ou estender o trem de pouso.',
    tokens: [
      { type: 'modifier', label: 'Durante o Voo' },
      { type: 'stick', stick: 'L3', label: 'L3 / LS' },
    ],
    searchKeywords: ['aviao', 'trem de pouso', 'voo', 'rodas', 'l3'],
  },
  {
    id: 'cmd-27-direcao-automatica',
    number: '27',
    name: 'Acionar a direção automática',
    category: 'barcos_avioes',
    categoryLabel: 'Barcos e Aviões',
    contextLabel: 'Destino marcado no GPS + câmera cinematográfica',
    description:
      'Defina um ponto no GPS do mapa, ative a câmera cinematográfica e mantenha o botão pressionado para o veículo seguir a rota.',
    tokens: [
      { type: 'modifier', label: 'Destino no GPS' },
      { type: 'sep', label: '+' },
      { type: 'modifier', label: 'Segurar' },
      {
        type: 'shape_button',
        shape: 'circle',
        xboxLetter: 'B',
        label: 'Círculo',
      },
    ],
    searchKeywords: ['piloto automatico', 'direcao automatica', 'gps', 'camera'],
  },
];

export function filterHiddenCommands(
  items: HiddenCommandItem[],
  searchQuery: string
): HiddenCommandItem[] {
  const normalizedQuery = normalizeSearchText(searchQuery);
  const queryTokens = normalizedQuery.split(/\s+/).filter(Boolean);
  if (queryTokens.length === 0) return items;

  return items.filter((item) => {
    const haystack = normalizeSearchText(
      [
        item.number,
        item.name,
        item.contextLabel,
        item.description,
        item.categoryLabel,
        ...(item.searchKeywords ?? []),
      ].join(' ')
    );
    return queryTokens.every((token) => haystack.includes(token));
  });
}
