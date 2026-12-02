import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FEATURE_CARDS,
  NAV_ITEMS,
  PORTAL_SEARCH_ITEMS,
  filterPortalSections,
  getReservedModuleNotice,
} from './hubNavigation';
import {
  CHEAT_CODES,
  HIDDEN_COMMANDS,
  HIDDEN_COMMAND_CATEGORIES,
  HOW_TO_USE_STEPS,
  filterCheatCodes,
  filterHiddenCommands,
  formatDPadArrow,
} from './cheatCodesData';
import {
  DEFAULT_MAIN_CATEGORY_IDS,
  filterLeonidaLocations,
  getDefaultActiveCategoryIds,
  getLeonidaTileUrl,
  latLngToLeonidaUnit,
  normalizeSearchText,
  parseLocationDetails,
  prepareLeonidaDataset,
  translateCategoryTitle,
  translateGroupTitle,
  translateSectionTitle,
  translateSecurityLevel,
  translateStealableItem,
} from './leonidaMapUtils';

test('NAV_ITEMS contains the 4 mandatory navigation links in order', () => {
  const labels = NAV_ITEMS.map((item) => item.label);
  assert.deepEqual(labels, ['Início', 'Mapa', 'Comandos', 'Sobre']);
});

test('FEATURE_CARDS defines the 2 required Vice City portal cards with authentic descriptions', () => {
  assert.equal(FEATURE_CARDS.length, 2);
  assert.equal(FEATURE_CARDS[0].title, 'Mapa Interativo');
  assert.equal(FEATURE_CARDS[1].title, 'Comandos Ocultos/Cheats');
});

test('filterPortalSections filters hub items by title, description, or category', () => {
  const all = filterPortalSections(PORTAL_SEARCH_ITEMS, '');
  assert.equal(all.length, PORTAL_SEARCH_ITEMS.length);

  const mapMatches = filterPortalSections(PORTAL_SEARCH_ITEMS, 'pontos de interesse');
  assert.equal(mapMatches.length, 1);
  assert.equal(mapMatches[0].title, 'Mapa Interativo');

  const commandMatches = filterPortalSections(PORTAL_SEARCH_ITEMS, 'COMANDOS');
  assert.equal(commandMatches.length, 1);
  assert.equal(commandMatches[0].title, 'Comandos Ocultos');

  const emptyMatches = filterPortalSections(PORTAL_SEARCH_ITEMS, 'inexistente_xyz');
  assert.equal(emptyMatches.length, 0);
});

test('getReservedModuleNotice returns truthful non-fictional status for future modules', () => {
  const mapaNotice = getReservedModuleNotice('mapa');
  assert.equal(mapaNotice.title, 'Mapa Interativo');
  assert.ok(mapaNotice.subtitle.includes('próxima etapa'));
});

test('CHEAT_CODES and HOW_TO_USE_STEPS match the reference guide accurately', () => {
  assert.equal(HOW_TO_USE_STEPS.length, 4);
  assert.equal(CHEAT_CODES.length, 17);

  const combateCodes = filterCheatCodes(CHEAT_CODES, 'combate', '');
  assert.equal(combateCodes.length, 6);

  const explosiveSearch = filterCheatCodes(CHEAT_CODES, 'todos', 'Balas Explosivas');
  assert.equal(explosiveSearch.length, 1);
  assert.equal(explosiveSearch[0].requirement, 'Cause dano explosivo a 20 inimigos');
  assert.equal(formatDPadArrow(explosiveSearch[0].sequence[0]), '↓');

  const moneySearch = filterCheatCodes(CHEAT_CODES, 'todos', 'dinheiro infinito');
  assert.equal(moneySearch.length, 1);
  assert.equal(moneySearch[0].id, 'cheat-250k');
  assert.equal(moneySearch[0].name, '$250,000');
});

test('Leonida Interactive Map projection, default main categories, PT-BR translations, and robbery parser work accurately', () => {
  // Downtown Shorefront Bank coordinates from MapGenie
  const { u, v } = latLngToLeonidaUnit(0.65910518790741, -0.57274423001547);
  assert.ok(u > 0.3 && u < 0.8, `Expected u in Leonida bounds, got ${u}`);
  assert.ok(v > 0.2 && v < 0.8, `Expected v in Leonida bounds, got ${v}`);

  // Default main categories include Gas Stations (29033), Gyms (29030), Clothing stores (29042), and exclude ATMs (29021) & Collectible Cards (29167)
  assert.ok(DEFAULT_MAIN_CATEGORY_IDS.includes(29033), 'Gas Station should be active by default');
  assert.ok(DEFAULT_MAIN_CATEGORY_IDS.includes(29030), 'Gym should be active by default');
  assert.ok(DEFAULT_MAIN_CATEGORY_IDS.includes(29042), 'Clothing store should be active by default');
  assert.ok(!DEFAULT_MAIN_CATEGORY_IDS.includes(29021), 'ATMs (223) should be hidden by default');
  assert.ok(!DEFAULT_MAIN_CATEGORY_IDS.includes(29167), 'Collectible cards should be hidden by default');

  const activeSet = getDefaultActiveCategoryIds([
    {
      id: 1,
      sectionId: 8,
      title: 'Test Group',
      order: 1,
      categories: [
        { id: 29033, groupId: 1, title: 'Gas Station', icon: 'gas', color: '#4c8dff', count: 57, visibleByDefault: true, description: null, glyph: null, marker: null },
        { id: 29167, groupId: 1, title: 'Los Santos Corkers', icon: 'card', color: '#4c8dff', count: 24, visibleByDefault: true, description: null, glyph: null, marker: null },
      ],
    },
  ]);
  assert.equal(activeSet.has(29033), true);
  assert.equal(activeSet.has(29167), false);

  // Portuguese translations for HUD, categories, security, and stealable items
  assert.equal(translateSectionTitle('Locations'), 'Locais');
  assert.equal(translateGroupTitle('Points of Interest'), 'Pontos de Interesse');
  assert.equal(translateGroupTitle('Robberies'), 'Roubos');
  assert.equal(translateCategoryTitle('Gas Station'), 'Posto de Gasolina');
  assert.equal(translateCategoryTitle('Gym'), 'Academia');
  assert.equal(translateSecurityLevel('Medium'), 'Médio');
  assert.equal(translateSecurityLevel('Low'), 'Baixo');
  assert.equal(translateSecurityLevel('High'), 'Alto');
  assert.equal(translateStealableItem('Cash Drawer'), 'Gaveta de dinheiro');

  // Local cache for z=10 vs remote CDN for z=14
  assert.equal(getLeonidaTileUrl('day', 10, 509, 510), '/tiles/day/10/510/509.jpg');
  assert.equal(
    getLeonidaTileUrl('night', 14, 8161, 8173),
    'https://tiles.mapgenie.io/games/grand-theft-auto-6/leonida/night-v3/14/8173/8161.jpg'
  );

  // Robbery description parsing (Take Value, Security, Features, Things to Steal)
  const bankMarkdown =
    '**Features:**\n- ATM\n\n**Security:** Medium\n\n**Take Value:** $15,000 - $45,000\n\n**Things to Steal:**\n- Cash Drawer\n- Safe';
  const parsed = parseLocationDetails(bankMarkdown);
  assert.equal(parsed.takeValue, '$15,000–$45,000');
  assert.equal(parsed.security, 'Medium');
  assert.deepEqual(parsed.features, ['ATM']);
  assert.deepEqual(parsed.thingsToSteal, ['Cash Drawer', 'Safe']);
});

test('prepareLeonidaDataset precomputes UV, normalized searchHaystack, parsedDetails, and fast filtering', () => {
  assert.equal(normalizeSearchText('Estação de Trem & Joalheria'), 'estacao de trem & joalheria');

  const prepared = prepareLeonidaDataset({
    map: { id: 1, title: 'Leonida', slug: 'leonida' },
    atlas: { url: '/assets/leonida-icon-atlas.png', width: 512, height: 512 },
    config: { initialZoom: 10, startLat: 0.65, startLng: -0.57 },
    sections: [{ id: 8, title: 'Locations', order: 1 }],
    groups: [
      {
        id: 10,
        sectionId: 8,
        title: 'Robberies',
        order: 1,
        categories: [
          {
            id: 29025,
            groupId: 10,
            title: 'Low-End Jewelry Store',
            icon: 'jewelry',
            color: '#62d154',
            count: 1,
            visibleByDefault: true,
            description: null,
            glyph: null,
            marker: null,
          },
        ],
      },
    ],
    regions: [{ id: 100, parentId: null, title: 'Vice City', lat: 0.65, lng: -0.57 }],
    locations: [
      {
        id: 1096688,
        c: 29025,
        r: 100,
        t: 'Joalheria Victoria Lee',
        d: '',
        lat: 0.67859,
        lng: -0.834374,
        catPt: 'Roubos rápidos',
        descPt:
          'Joalheria pequena e sofisticada. Oferece joias de luxo para uma clientela de alto padrão.',
        secPt: 'Médio',
        takePt: '$9,000–$20,000',
      },
    ],
  });

  assert.equal(prepared.locationsWithUV.length, 1);
  assert.equal(prepared.highValueRobberies.length, 1);
  assert.equal(prepared.locationsWithUV[0].parsedDetails.takeValue, '$9,000–$20,000');
  assert.equal(prepared.locationsWithUV[0].parsedDetails.security, 'Médio');
  assert.equal(prepared.locationsWithUV[0].parsedDetails.popupCategoryLabel, 'Roubos rápidos');
  assert.ok(
    prepared.locationsWithUV[0].parsedDetails.descriptionText?.includes(
      'Joalheria pequena e sofisticada'
    )
  );
  assert.ok(prepared.locationsWithUV[0].searchHaystack.includes('victoria lee'));

  const filtered = filterLeonidaLocations(
    prepared.locationsWithUV,
    prepared.defaultActiveCategoryIds,
    'Joalheria Victoria Lee',
    prepared.categoriesById,
    prepared.regionsById
  );
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 1096688);
});

test('HIDDEN_COMMANDS includes all 27 hidden mechanics across 4 distinct categories', () => {
  assert.equal(HIDDEN_COMMAND_CATEGORIES.length, 4);
  assert.equal(HIDDEN_COMMANDS.length, 27);

  const veiculos = HIDDEN_COMMANDS.filter((item) => item.category === 'veiculos_interacao');
  const exploracao = HIDDEN_COMMANDS.filter((item) => item.category === 'exploracao_leonida');
  const combateLuta = HIDDEN_COMMANDS.filter((item) => item.category === 'combate_luta');
  const navegacao = HIDDEN_COMMANDS.filter((item) => item.category === 'barcos_avioes');

  assert.equal(veiculos.length, 10);
  assert.equal(exploracao.length, 6);
  assert.equal(combateLuta.length, 6);
  assert.equal(navegacao.length, 5);

  const mataLeaoSearch = filterHiddenCommands(HIDDEN_COMMANDS, 'Mata-leão');
  assert.equal(mataLeaoSearch.length, 1);
  assert.equal(mataLeaoSearch[0].number, '21');

  const pilotoAutoSearch = filterHiddenCommands(HIDDEN_COMMANDS, 'piloto automático');
  assert.ok(pilotoAutoSearch.some((item) => item.number === '27'));
});






