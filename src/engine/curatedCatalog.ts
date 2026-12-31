import { BlueprintMeta, BiomeType, BuildSize, CategoryId, Difficulty } from './types';

interface CuratedSpec {
  archetype: string;
  styleLabel: string;
  category: CategoryId;
  count: number;
  names: string[];
  biomes: BiomeType[];
  palettes: string[];
  sizes: BuildSize[];
  difficulties: Difficulty[];
  primaryMaterials: string[];
  descriptions: string[];
  paramGen: (i: number) => Record<string, number | string | boolean>;
}

const CURATED_SPECS: CuratedSpec[] = [
  // =========================================================================
  // PART A: 8 CONTIGUOUS / CONNECTED MULTI-HOUSE ARCHETYPES (32 BUILDS)
  // =========================================================================
  {
    archetype: 'contiguous_canal_row',
    styleLabel: 'Canal Row',
    category: 'contiguous',
    count: 4,
    names: [
      'Amsterdam Contiguous Canal Townhouse Row',
      'Bruges Brick & Plaster Canal Block',
      'Venetian Grand Canal Palazzo Row',
      'Bryggen Nordic Fjord Wharf Row',
    ],
    biomes: ['Plains', 'Plains', 'Ocean', 'Taiga'],
    palettes: ['original', 'darkoak_bricks', 'birch_sandstone', 'spruce_deepslate'],
    sizes: ['Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Hard', 'Hard', 'Master', 'Hard'],
    primaryMaterials: ['Brick & Deepslate', 'Terracotta & Brick', 'Sandstone & Copper', 'Spruce & Red Clay'],
    descriptions: [
      'Four wall-to-wall 3-story Dutch canal houses sharing party walls with staggered facades, crow-stepped gables, attic hoist beams, and an arched stone canal bridge.',
      'Contiguous four-house Bruges waterfront streetscape uniting warm medieval brick, white plaster gables, shuttered flower windows, and a lantern-lit canal quay.',
      'Three contiguous Venetian palazzos linked shoulder-to-shoulder along a stone promenade with terracotta roofs, arched loggia windows, and waterfront mooring docks.',
      'Colorful four-house Bergen-inspired Nordic timber wharf row packed tightly along a harbor canal with steep gables, hoist pulleys, and warm pier lanterns.',
    ],
    paramGen: (i) => ({ styleKey: 'amsterdam_canal', variant: i }),
  },
  {
    archetype: 'terraced_hillside_row',
    styleLabel: 'Terraced Row',
    category: 'contiguous',
    count: 4,
    names: [
      'Cinque Terre Terraced Hillside Row',
      'Santorini Stepped Whitewash Slope Row',
      'Alpine Snow-Slope Terraced Chalet Row',
      'Tuscan Clay Ridge Terraced Cluster',
    ],
    biomes: ['Ocean', 'Ocean', 'Mountains', 'Savanna'],
    palettes: ['original', 'cherry_quartz', 'spruce_deepslate', 'birch_sandstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Large'],
    difficulties: ['Hard', 'Hard', 'Master', 'Hard'],
    primaryMaterials: ['Terracotta & Stone', 'White Concrete', 'Spruce & Deepslate', 'Sandstone & Clay'],
    descriptions: [
      'Four warm coastal houses stepping down a rocky cliff slope where lower rooftops double as sunlit garden balconies for uphill neighbors, linked by stone stair-alleys.',
      'Stepped Cycladic hillside village of four contiguous whitewashed houses climbing a bright cliff with cyan window glazing, flat sun-decks, and hanging lantern chains.',
      'Four timber-and-deepslate alpine dwellings terraced along a snow-dusted mountain slope with shared stone retaining walls and stepped village walkways.',
      'Sun-baked terracotta and sandstone hillside townhouses cascading diagonally down a Mediterranean ridge with clay hip roofs and floral window planters.',
    ],
    paramGen: (i) => ({ styleKey: 'cinque_terre', variant: i }),
  },
  {
    archetype: 'bridge_twin_villas',
    styleLabel: 'Bridge Villas',
    category: 'contiguous',
    count: 4,
    names: [
      'Rivendell Gorge Bridge-Linked Twin Villas',
      'Ponte Vecchio Arch-Bridge Twin Manors',
      'Alpine Ravine Covered-Bridge Twin Chalets',
      'Sakura Canyon Pagoda-Bridge Twin Villas',
    ],
    biomes: ['Mountains', 'Forest', 'Snowy', 'Cherry Grove'],
    palettes: ['original', 'darkoak_bricks', 'spruce_deepslate', 'cherry_quartz'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Master'],
    primaryMaterials: ['Deepslate & Spruce', 'Stone & Timber', 'Cobbled Deepslate', 'Cherry & Slate'],
    descriptions: [
      'Two distinct cliffside villas anchoring opposite sides of a turquoise river gorge, fused at floor two by an inhabited covered stone-arch gallery bridge and boat dock.',
      'Twin medieval timber-framed cliff manors joined across a misty river chasm by a sweeping parabolic stone arch carrying a windowed bridge-house corridor.',
      'Snow-draped twin alpine cliffside chalets linked high above a frozen mountain gorge by a warm lantern-lit timber bridge house with stone piers.',
      'Blossom-framed twin canyon villas connected across a flowing creek by a flared pagoda-roofed covered bridge gallery and hanging lantern chains.',
    ],
    paramGen: (i) => ({ styleKey: 'rivendell_gorge', variant: i }),
  },
  {
    archetype: 'medieval_courtyard_compound',
    styleLabel: 'Courtyard Compound',
    category: 'contiguous',
    count: 4,
    names: [
      'Guild Square Medieval Courtyard Compound',
      'Tudor Four-Wing Timber Manor Square',
      'Blackstone Citadel Courtyard Compound',
      'Autumn Harvest Courtyard Hamlet',
    ],
    biomes: ['Plains', 'Forest', 'Mountains', 'Taiga'],
    palettes: ['original', 'darkoak_bricks', 'crimson_blackstone', 'oak_cobble'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Hard'],
    primaryMaterials: ['Dark Oak & Calcite', 'Timber & Brick', 'Deepslate & Slate', 'Terracotta & Oak'],
    descriptions: [
      'Four seamlessly joined medieval buildings—2-story manor hall, smoking blacksmith forge, circular watch spire, and timber gatehouse—wrapping a fountain courtyard and cloister.',
      'Enclosed Tudor guild manor uniting living quarters, workshop wing, corner enchanting turret, and wagon gatehouse via continuous sheltered wooden walkways.',
      'Fortified dark-stone courtyard compound pairing a deepslate great hall with flanking smithy and spire wings around a central lantern plaza.',
      'Warm brick-and-plaster autumn village compound locking four distinct medieval roofs around an intimate cobblestone market fountain.',
    ],
    paramGen: (i) => ({ styleKey: 'guild_courtyard', variant: i }),
  },
  {
    archetype: 'canopy_treehouse_village',
    styleLabel: 'Canopy Village',
    category: 'contiguous',
    count: 4,
    names: [
      'Oak Kingdom Linked Canopy Treehouse Village',
      'Giant Spruce Rope-Bridge Canopy Village',
      'Sakura Blossom Linked Treetop Village',
      'Azalea Jungle Multi-Tree Canopy Complex',
    ],
    biomes: ['Forest', 'Taiga', 'Cherry Grove', 'Jungle'],
    palettes: ['original', 'spruce_deepslate', 'cherry_quartz', 'bamboo_copper'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Hard', 'Hard', 'Hard', 'Master'],
    primaryMaterials: ['Oak & Moss', 'Spruce & Lanterns', 'Cherry Wood', 'Azalea & Oak'],
    descriptions: [
      'Three distinct treehouse dwellings perched at staggered heights across sculpted flared-root mega-oaks, physically linked by swaying catenary suspension rope bridges.',
      'Alpine evergreen canopy village uniting a main spruce lodge, elevated enchanting lookout pod, and greenhouse deck via chain-hung suspension walkways.',
      'Pastel pink cherry-wood canopy complex threading three blossom treehouses together with lantern-draped catenary bridges above a winding forest brook.',
      'Lush flowering-azalea jungle canopy sanctuary linking living, storage, and enchanting tree pods high above mossy roots.',
    ],
    paramGen: (i) => ({ styleKey: 'canopy_kingdom', variant: i }),
  },
  {
    archetype: 'japanese_koi_compound',
    styleLabel: 'Japanese Compound',
    category: 'contiguous',
    count: 4,
    names: [
      'Shiomi Japanese Connected Koi Compound',
      'Kyoto Sakura Walled Ryokan Estate',
      'Bamboo Mist Connected Tea Compound',
      'Winter Onsen Japanese Courtyard Estate',
    ],
    biomes: ['Cherry Grove', 'Cherry Grove', 'Jungle', 'Snowy'],
    palettes: ['original', 'cherry_quartz', 'bamboo_copper', 'spruce_deepslate'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Hard', 'Master'],
    primaryMaterials: ['White Plaster & Slate', 'Cherry & Crimson', 'Bamboo & Slate', 'Snow & Dark Oak'],
    descriptions: [
      'Three interconnected Japanese pavilions inside a tiled plaster wall—two-tier shogun hall, L-wing ryokan, and koi-island tea house—linked by a covered Watari-Roka bridge.',
      'Serene Kyoto blossom estate uniting shoji living halls and a waterfront tea pavilion via a crimson roofed gallery bridge and kabukimon entry gate.',
      'Tranquil bamboo-trimmed Japanese garden compound wrapping a lily-pad koi pond and raked zen gravel court with flared slate roofs.',
      'Snow-draped feudal Japanese winter compound glowing with warm shoji windows, covered crimson koi bridge, and evergreen garden pines.',
    ],
    paramGen: (i) => ({ styleKey: 'shiomi_japan', variant: i }),
  },
  {
    archetype: 'modern_skybridge_duplex',
    styleLabel: 'Skybridge Duplex',
    category: 'contiguous',
    count: 4,
    names: [
      'Light & Noir Twin Glass Skybridge Duplex',
      'Nordic Quartz & Spruce Skybridge Compound',
      'Coastal Azure Twin-Villa Skybridge Estate',
      'Desert Sandstone Twin Pavilion Duplex',
    ],
    biomes: ['Plains', 'Taiga', 'Ocean', 'Desert'],
    palettes: ['original', 'spruce_deepslate', 'bamboo_copper', 'birch_sandstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Large'],
    difficulties: ['Hard', 'Hard', 'Master', 'Hard'],
    primaryMaterials: ['White & Gray Concrete', 'Quartz & Spruce', 'White & Cyan Glass', 'Sandstone & Mud Brick'],
    descriptions: [
      'Two contrasting 2-story contemporary villas—crisp white quartz vs. charcoal basalt—united overhead by a glowing tinted-glass skybridge spanning a sunken lap pool.',
      'Twin Nordic minimalist volumes framing a stepping-stone courtyard pool, connected by an illuminated second-floor glass walkway and rooftop timber pergola.',
      'Sun-bright coastal duplex pairing white concrete and warm sandstone wings across an aqua reflecting pool beneath a panoramic cyan-glass skybridge.',
      'Warm desert contemporary twin pavilions joined by an amber-glazed upper breezeway over a shaded oasis courtyard pool.',
    ],
    paramGen: (i) => ({ styleKey: 'skybridge_noir', variant: i }),
  },
  {
    archetype: 'survival_cloister_complex',
    styleLabel: 'Survival Cloister',
    category: 'contiguous',
    count: 4,
    names: [
      'Plains SMP Modular Survival Cloister',
      'Taiga Homestead Four-Wing Cloister',
      'Copper Workshop Connected Base Complex',
      'Cherry Blossom Four-Wing Farmstead',
    ],
    biomes: ['Plains', 'Taiga', 'Forest', 'Cherry Grove'],
    palettes: ['original', 'spruce_deepslate', 'bamboo_copper', 'cherry_quartz'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Medium', 'Hard', 'Hard', 'Medium'],
    primaryMaterials: ['Oak & Stone Bricks', 'Spruce & Deepslate', 'Copper & Mud Bricks', 'Cherry & Stone'],
    descriptions: [
      'Four purpose-built connected survival wings—2-floor lodge, gambrel chest barn, glass crop greenhouse, and smelter/enchanting forge—linked by a covered timber cloister.',
      'Northern survival headquarters combining sheltered cloister circulation with dedicated living, storage, greenhouse, and blacksmith-enchanting wings.',
      'Patina-copper-trimmed SMP craft compound connecting four distinct functional roofs around a warm campfire courtyard plaza.',
      'Pastel cherry-wood four-wing survival village hub keeping every workstation, crop row, and storage barrel connected under one continuous breezeway.',
    ],
    paramGen: (i) => ({ styleKey: 'survival_cloister', variant: i }),
  },

  // =========================================================================
  // PART B: 8 ELEVATED STANDALONE SHOWPIECE ARCHETYPES (16 BUILDS)
  // =========================================================================
  {
    archetype: 'survival_timber_deepslate_estate',
    styleLabel: 'Survival Mansion',
    category: 'medieval',
    count: 2,
    names: [
      'Grand Timber & Deepslate Waterfall Estate',
      'Highland Spruce & Deepslate Survival Manor',
    ],
    biomes: ['Cherry Grove', 'Taiga'],
    palettes: ['original', 'spruce_deepslate'],
    sizes: ['Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard'],
    primaryMaterials: ['Deepslate & Spruce', 'Spruce & Calcite'],
    descriptions: [
      'Flagship 2.5-story H-plan timber-and-deepslate survival mansion with recessed calcite walls, jetty stair corbels, cross-gabled slate roofs, cherry garden, and pool terrace.',
      'Grand alpine survival estate featuring heavy cobbled deepslate foundations, proud spruce beam framing, twin stone chimneys, and an enchanting loft.',
    ],
    paramGen: (i) => ({ styleKey: 'timber_deepslate', variant: i }),
  },
  {
    archetype: 'fallingwater_cantilever',
    styleLabel: 'Cantilever Villa',
    category: 'modern',
    count: 2,
    names: [
      'Fallingwater Cantilever Waterfall Villa',
      'Sandstone Gorge Cantilever Stream Residence',
    ],
    biomes: ['Forest', 'Mountains'],
    palettes: ['original', 'birch_sandstone'],
    sizes: ['Large', 'Large'],
    difficulties: ['Hard', 'Hard'],
    primaryMaterials: ['Quartz & Tuff', 'Sandstone & Stone'],
    descriptions: [
      'Three perpendicular cantilevered quartz trays slicing dramatically across a rough stone hearth core and plunging woodland waterfall with frameless wrap-around glazing.',
      'Mirrored warm sandstone cantilevered residence suspended directly above a cascading mountain creek with stepped plunge terraces and forest canopy.',
    ],
    paramGen: (i) => ({ styleKey: 'fallingwater', variant: i }),
  },
  {
    archetype: 'storybook_botanical_manor',
    styleLabel: 'Botanical Manor',
    category: 'cottages',
    count: 2,
    names: [
      'Storybook Botanical & Moss-Roof Manor',
      'Sakura Glass-Conservatory Cottage Manor',
    ],
    biomes: ['Forest', 'Cherry Grove'],
    palettes: ['original', 'cherry_quartz'],
    sizes: ['Large', 'Large'],
    difficulties: ['Medium', 'Medium'],
    primaryMaterials: ['Mossy Cobble & Calcite', 'Cherry & Calcite'],
    descriptions: [
      'Asymmetrical cottagecore manor fusing a mossy dark-oak gabled home with a rounded glass conservatory wing, crooked smoking chimney, and flowering window shutters.',
      'Blossom-draped botanical manor pairing pink cherry roof eaves and azalea planters with a sunlit domed flower greenhouse.',
    ],
    paramGen: (i) => ({ styleKey: 'botanical_manor', variant: i }),
  },
  {
    archetype: 'nordic_panorama_aframe',
    styleLabel: 'Nordic A-Frame',
    category: 'cottages',
    count: 2,
    names: [
      'Nordic Panorama A-Frame & Hearth Chalet',
      'Evergreen Ridge Timber A-Frame Lodge',
    ],
    biomes: ['Snowy', 'Taiga'],
    palettes: ['original', 'spruce_deepslate'],
    sizes: ['Large', 'Large'],
    difficulties: ['Medium', 'Medium'],
    primaryMaterials: ['Spruce & Snow', 'Deepslate & Spruce'],
    descriptions: [
      'Steep 60-degree snow-draped A-frame chalet with a double-height triangular glass cathedral facade revealing a glowing basalt fireplace and pier-supported snow deck.',
      'Woodland evergreen panorama A-frame lodge perched on sturdy stone piers with exposed spruce trusses and warm hanging deck lanterns.',
    ],
    paramGen: (i) => ({ styleKey: 'nordic_aframe', variant: i }),
  },
  {
    archetype: 'kyoto_shogun_koi_villa',
    styleLabel: 'Shogun Villa',
    category: 'medieval',
    count: 2,
    names: [
      'Kyoto Sakura Shogun Villa & Koi Pavilion',
      'Jade-Ridge Japanese Shogun Water Villa',
    ],
    biomes: ['Cherry Grove', 'Forest'],
    palettes: ['original', 'bamboo_copper'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Hard', 'Master'],
    primaryMaterials: ['Dark Oak & Slate', 'Copper & Bamboo'],
    descriptions: [
      'Two-tier irimoya curved-roof Japanese villa featuring deep engawa verandas, an arched crimson footbridge across a lily-pad koi pond, and overhanging cherry boughs.',
      'Copper-ridged feudal Japanese estate uniting shoji screen galleries, bamboo tatami floors, and serene stepping-stone water gardens.',
    ],
    paramGen: (i) => ({ styleKey: 'shiomi_japan', variant: i }),
  },
  {
    archetype: 'cliffside_infinity_villa',
    styleLabel: 'Cliff Villa',
    category: 'modern',
    count: 2,
    names: [
      'Cliffside Infinity Glass Villa',
      'Warm Quartz Cascade Cliff Mansion',
    ],
    biomes: ['Mountains', 'Ocean'],
    palettes: ['original', 'spruce_deepslate'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Hard', 'Master'],
    primaryMaterials: ['White Concrete & Basalt', 'Quartz & Dark Oak'],
    descriptions: [
      'Three-tier modern cliff villa anchored by bold dark basalt columns, featuring a glass-walled cantilevered infinity pool cascading straight down the rock face.',
      'Warm quartz and dark-oak tiered cliffside residence pairing vertical timber louver screens with an overflowing turquoise infinity waterfall.',
    ],
    paramGen: (i) => ({ styleKey: 'skybridge_noir', variant: i }),
  },
  {
    archetype: 'amalfi_terracotta_villa',
    styleLabel: 'Mediterranean',
    category: 'modern',
    count: 2,
    names: [
      'Amalfi Cliffside Terracotta Villa',
      'Santorini Copper-Dome Coastal Villa',
    ],
    biomes: ['Ocean', 'Ocean'],
    palettes: ['original', 'birch_sandstone'],
    sizes: ['Large', 'Large'],
    difficulties: ['Hard', 'Hard'],
    primaryMaterials: ['Sandstone & Brick', 'White & Copper'],
    descriptions: [
      'Sun-drenched Amalfi coastal villa pairing an arched limestone loggia and tall viewing bell tower with terracotta hip roofs, a leafy timber pergola, and plunge pool.',
      'Crisp whitewashed Santorini cliff villa crowned by an oxidized verdigris dome, cyan glazing, vine-covered veranda, and luminous plunge terrace.',
    ],
    paramGen: (i) => ({ styleKey: 'amalfi_coastal', variant: i }),
  },
  {
    archetype: 'copper_cupola_apothecary',
    styleLabel: 'Copper Manor',
    category: 'cottages',
    count: 2,
    names: [
      'Patina Copper-Cupola Apothecary Estate',
      'Soul-Lantern Verdigris Arcane Manor',
    ],
    biomes: ['Forest', 'Dark Forest'],
    palettes: ['original', 'bamboo_copper'],
    sizes: ['Large', 'Large'],
    difficulties: ['Hard', 'Master'],
    primaryMaterials: ['Weathered Copper & Calcite', 'Copper & Amethyst'],
    descriptions: [
      'Textured vertical-gradient manor fading from damp deepslate foundation to cream calcite plaster, crowned by an octagonal weathered-copper dome turret and library.',
      'Mystical arcane apothecary estate lit by cyan soul lanterns with patina bronze-to-verdigris cupola roofing and an amethyst enchanting spire.',
    ],
    paramGen: (i) => ({ styleKey: 'copper_apothecary', variant: i }),
  },
];

export function buildCuratedBlueprints(startIndex = 361): BlueprintMeta[] {
  const list: BlueprintMeta[] = [];
  let idx = startIndex;

  for (const spec of CURATED_SPECS) {
    const slugBase = spec.archetype.replace(/_/g, '-');
    // Strict 1-of-1 invariant: emit only flagship variant 0 per unique archetype
    for (let i = 0; i < 1; i++) {
      const name = spec.names[i] || `${spec.styleLabel} Curated #${i + 1}`;
      const biome = spec.biomes[i % spec.biomes.length];
      const difficulty = spec.difficulties[i % spec.difficulties.length];
      const size = spec.sizes[i % spec.sizes.length];
      const defaultPaletteId = spec.palettes[i % spec.palettes.length];
      const primaryMaterial = spec.primaryMaterials[i % spec.primaryMaterials.length];
      const description = spec.descriptions[i] || spec.descriptions[0];
      const params = spec.paramGen(i);

      list.push({
        id: `cur-${slugBase}-${String(i + 1).padStart(2, '0')}`,
        index: idx,
        name,
        category: spec.category,
        archetype: spec.archetype,
        style: spec.styleLabel,
        biome,
        difficulty,
        size,
        primaryMaterial,
        defaultPaletteId,
        description,
        tags: [
          spec.styleLabel,
          biome,
          primaryMaterial,
          size,
          difficulty,
          spec.category === 'contiguous' ? 'Contiguous Compound' : 'Community Showpiece',
        ],
        seed: idx * 104729 + 7717,
        params,
        toolTip:
          difficulty === 'Master'
            ? 'Netherite/Diamond Efficiency V, Silk Touch & Scaffolding'
            : difficulty === 'Hard'
            ? 'Diamond Pickaxe & Axe w/ Efficiency III, Silk Touch for glass'
            : 'Iron/Diamond Tools & Scaffolding recommended',
        placementTip:
          spec.category === 'contiguous'
            ? `Contiguous multi-house compound: clear a wide flat ${biome} site (or riverside/slope edge) and follow Phases 1–6 to align shared party walls & bridges.`
            : `Best framed against ${biome} terrain; preview inside matching 3D Surrounding Environments in the Studio.`,
      });
      idx++;
    }
  }

  return list;
}
