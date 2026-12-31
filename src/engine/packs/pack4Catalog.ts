import { BiomeType, BlueprintMeta, BuildSize, CategoryId, Difficulty } from '../types';

interface Pack4ArchetypeSpec {
  archetype: string;
  styleLabel: string;
  category: CategoryId;
  names: [string, string, string, string, string, string];
  biomes: [BiomeType, BiomeType, BiomeType, BiomeType, BiomeType, BiomeType];
  palettes: [string, string, string, string, string, string];
  sizes: [BuildSize, BuildSize, BuildSize, BuildSize, BuildSize, BuildSize];
  difficulties: [Difficulty, Difficulty, Difficulty, Difficulty, Difficulty, Difficulty];
  primaryMaterials: [string, string, string, string, string, string];
  recommendedEnvs: [string, string, string, string, string, string];
  descriptions: [string, string, string, string, string, string];
  paramGen: (variant: number) => Record<string, number | string | boolean>;
}

const PACK4_SPECS: Pack4ArchetypeSpec[] = [
  // =========================================================================
  // 1. LUSH SINKHOLE CAVE SANCTUARY (6 builds, #643-#648)
  // =========================================================================
  {
    archetype: 'lush_sinkhole_cave_sanctuary',
    styleLabel: 'Lush Sinkhole',
    category: 'underground',
    names: [
      'Azalea Skylight Sinkhole Sanctuary',
      'Sakura Cenote Waterfall Crater Base',
      'Taiga Moss-Cliff Dual-Bridge Sinkhole',
      'Volcanic Caldera Magma-Core Sinkhole',
      'Desert Oasis Canyon Sinkhole Haven',
      'Crystal-Lined Deep Cenote Megabase',
    ],
    biomes: ['Lush Caves', 'Cherry Grove', 'Taiga', 'Nether', 'Desert', 'Lush Caves'],
    palettes: ['original', 'cherry_quartz', 'spruce_deepslate', 'crimson_blackstone', 'birch_sandstone', 'bamboo_copper'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Hard', 'Hard', 'Master', 'Master', 'Hard', 'Master'],
    primaryMaterials: ['Moss & Oak', 'Cherry & Stone', 'Deepslate & Spruce', 'Blackstone & Basalt', 'Sandstone & Moss', 'Amethyst & Moss'],
    recommendedEnvs: ['lush_cavern', 'sakura_grove', 'waterfall_gorge', 'volcanic_caldera', 'desert_oasis', 'amethyst_hollow'],
    descriptions: [
      'Plunging circular skylight cave crater draped in hanging azalea vines and shroomlights, ringed by two-tier cliffside timber dwellings above a lily-pad waterfall pool.',
      'Blossom-rimmed limestone cenote descending into a sunlit terraced grotto with cherry-wood cliff balconies, twin water cascades, and a sunken shrine deck.',
      'Deep taiga sinkhole anchored by cobbled deepslate ledges, three staggered spruce cave houses, and swaying catenary rope bridges crossing above a misty basin.',
      'Dramatic basalt caldera sinkhole carved into volcanic stone with glowing lava falls, obsidian cliffside smithy terraces, and soul-lantern chain walkways.',
      'Arid sandstone canyon sinkhole shielding a hidden palm-and-moss spring pool ringed by recessed desert-wood cliff dwellings and shaded terraces.',
      'Monumental lush cenote megabase uniting mossy terraced cliff rooms, cascading triple waterfalls, hanging glow-vines, and an amethyst-lit underwater pool floor.',
    ],
    paramGen: (v) => ({
      variant: v,
      craterR: [13, 14, 15, 14, 12, 16][v],
      depth: [13, 14, 16, 15, 12, 16][v],
      tiers: [2, 2, 3, 2, 2, 3][v],
      waterfalls: [1, 2, 2, 2, 1, 3][v],
      theme: ['azalea', 'sakura', 'taiga', 'volcanic', 'oasis', 'crystal'][v],
    }),
  },

  // =========================================================================
  // 2. AMETHYST GEODE VAULT BASE (6 builds, #649-#654)
  // =========================================================================
  {
    archetype: 'amethyst_geode_vault_base',
    styleLabel: 'Amethyst Geode',
    category: 'underground',
    names: [
      'Royal Amethyst Geode Sanctum Vault',
      'Obsidian Void Crystal Geode Base',
      'Astral Quartz & Amethyst Geode Core',
      'Deep Prismarine Tidal Geode Residence',
      'Crimson Nether-Crystal Geode Chamber',
      'Lush Moss-Overgrown Geode Retreat',
    ],
    biomes: ['Lush Caves', 'Mountains', 'Mountains', 'Ocean', 'Nether', 'Lush Caves'],
    palettes: ['original', 'crimson_blackstone', 'cherry_quartz', 'bamboo_copper', 'crimson_blackstone', 'spruce_deepslate'],
    sizes: ['Large', 'Monumental', 'Large', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Hard', 'Master', 'Hard', 'Master', 'Master', 'Hard'],
    primaryMaterials: ['Amethyst & Calcite', 'Obsidian & Amethyst', 'Quartz & Amethyst', 'Prismarine & Amethyst', 'Blackstone & Amethyst', 'Moss & Amethyst'],
    recommendedEnvs: ['amethyst_hollow', 'amethyst_hollow', 'alpine_peaks', 'coral_lagoon', 'nether_wastes', 'lush_cavern'],
    descriptions: [
      'Hollowed subterranean amethyst geode cutaway featuring concentric basalt-calcite-crystal shells, circular crystal archways, spiral mezzanine stair, and floating enchanting core.',
      'Oversized dark-obsidian crystal vault lit by cyan soul lanterns with jagged inward-jutting amethyst spires, levitating arcane cube, and recessed potion galleries.',
      'Luminous quartz-and-amethyst subterranean chamber pairing a double-height circular library ring with a suspended starlight enchanting dais over a mirror pool.',
      'Flooded-floor prismarine geode residence linking sea-lantern reflection channels, concentric copper rings, and a cantilevered crystal spiral staircase.',
      'Nether-forged blackstone and crying-obsidian geode citadel housing a blazing crimson shrine, upper crystal catwalk, and glowing enchanted spire.',
      'Ancient fractured amethyst geode reclaimed by flowering azalea vines and hanging shroomlights, blending natural crystal clusters with warm timber living decks.',
    ],
    paramGen: (v) => ({
      variant: v,
      radius: [10, 12, 11, 12, 10, 13][v],
      spires: [4, 6, 5, 6, 5, 7][v],
      mezzH: [5, 6, 5, 6, 5, 7][v],
      coreStyle: ['octahedron', 'spire', 'rings', 'conduit', 'beacon', 'lotus'][v],
      theme: ['royal', 'obsidian', 'astral', 'prismarine', 'nether', 'lush'][v],
    }),
  },

  // =========================================================================
  // 3. DEEPSLATE VAULT BUNKER (6 builds, #655-#660)
  // =========================================================================
  {
    archetype: 'deepslate_vault_bunker',
    styleLabel: 'Vault Bunker',
    category: 'underground',
    names: [
      'Aegis Deepslate & Copper Command Bunker',
      'Vault-99 Reinforced Piston Fallout Shelter',
      'Obsidian Core Subterranean Reactor Bunker',
      'Arctic Cryo-Lab Armored Deepslate Vault',
      'Steampunk Copper-Coil Hydroponic Bunker',
      'Netherite Citadel Deep-Earth War Bunker',
    ],
    biomes: ['Mountains', 'Plains', 'Mountains', 'Snowy', 'Taiga', 'Nether'],
    palettes: ['spruce_deepslate', 'original', 'crimson_blackstone', 'original', 'bamboo_copper', 'crimson_blackstone'],
    sizes: ['Monumental', 'Large', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Hard', 'Hard', 'Master', 'Master', 'Hard', 'Master'],
    primaryMaterials: ['Deepslate & Copper', 'Gray Concrete & Iron', 'Basalt & Lava', 'Quartz & Deepslate', 'Copper & Tuff', 'Blackstone & Gold'],
    recommendedEnvs: ['highland_crags', 'alpine_peaks', 'volcanic_caldera', 'frozen_glacier', 'taiga_pines', 'nether_wastes'],
    descriptions: [
      'Brutalist reinforced deepslate and oxidized-copper underground command bunker with heavy piston blast-door entry, glowing central reactor tower, and dual hydroponic bays.',
      'Armored concrete survival vault featuring exposed redstone-lamp piston airlock, split-level living quarters, stacked storage wall, and illuminated wheat grow-pods.',
      'Deep-earth basalt reactor fortress centered on a caged magma-and-iron turbine column, ringed by catwalk bridges, blast alcoves, and fortified smelter vaults.',
      'Sub-glacial cryo research bunker clad in ribbed deepslate and white quartz with cyan-glazed hydroponics, double airlock bulkhead, and glowing sea-lantern core.',
      'Industrial waxed-copper and tuff subterranean shelter linking vaulted pipework conduits, terraced carrot-and-wheat grow bays, and a brass-trimmed operations bridge.',
      'Monumental blackstone-and-gold armored war bunker with massive piston blast doors, twin redstone repeater banks, central soul-flame reactor, and armory wing.',
    ],
    paramGen: (v) => ({
      variant: v,
      halfW: [10, 9, 11, 10, 9, 12][v],
      halfD: [8, 7, 9, 8, 8, 9][v],
      hallH: [8, 7, 10, 9, 8, 10][v],
      coreFluid: ['sea_lantern', 'redstone_lamp', 'lava', 'cyan_glass', 'glowstone', 'amethyst_block'][v],
      wings: [2, 2, 3, 2, 2, 3][v],
      theme: ['aegis', 'fallout', 'magma', 'cryo', 'steampunk', 'citadel'][v],
    }),
  },

  // =========================================================================
  // 4. SUBTERRANEAN DWARF FORGE HALL (6 builds, #661-#666)
  // =========================================================================
  {
    archetype: 'subterranean_dwarf_forge_hall',
    styleLabel: 'Dwarf Forge',
    category: 'underground',
    names: [
      'Khazad-Deep Pillared Lava Forge Hall',
      'Ironcrown Dwarven Grand Smelter Basilica',
      'Blackstone Abyssal Anvil & Throne Hall',
      'Copper-Vein Mountain King Forge Vault',
      'Granite & Gold Mithril Great Foundry',
      'Crimson Magma-Falls Dwarf Citadel Hall',
    ],
    biomes: ['Mountains', 'Mountains', 'Nether', 'Mountains', 'Badlands', 'Nether'],
    palettes: ['spruce_deepslate', 'darkoak_bricks', 'crimson_blackstone', 'bamboo_copper', 'birch_sandstone', 'crimson_blackstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Hard', 'Master', 'Master'],
    primaryMaterials: ['Deepslate & Gold', 'Stone Bricks & Lava', 'Blackstone & Basalt', 'Tuff & Copper', 'Granite & Gold', 'Nether Brick & Gold'],
    recommendedEnvs: ['volcanic_caldera', 'alpine_peaks', 'nether_wastes', 'highland_crags', 'badlands_mesas', 'volcanic_caldera'],
    descriptions: [
      'Colossal pillared dwarven hall spanned by ribbed deepslate vault arches over twin glowing lava troughs, flanked by hooded smelter alcoves and a raised kingly throne dais.',
      'Monumental subterranean stone-brick smithy featuring 4 vaulted pillar bays, hanging iron-chain cauldrons, dual blast-furnace batteries, and a central bridge aisle.',
      'Brooding blackstone-and-basalt forge hall illuminated by molten magma channels, soaring Gothic stone ribs, golden treasure mounds, and an obsidian anvil altar.',
      'Warm tuff-and-copper dwarven mountain hall pairing stepped hammered-copper capitals, recessed furnace bays, and cascading lava troughs around a gilded forge dais.',
      'Polished granite and sandstone-trimmed subterranean mithril vault with towering carved columns, treasure chests, twin smelting hoods, and blazing chandelier chains.',
      'Vaulted crimson-and-blackstone citadel hall crowned by rear magma waterfalls pouring into flanking forge trenches beneath a tiered dwarven war-throne.',
    ],
    paramGen: (v) => ({
      variant: v,
      bays: [4, 3, 5, 3, 4, 5][v],
      halfW: [8, 8, 9, 7, 9, 10][v],
      archH: [14, 12, 16, 12, 15, 17][v],
      lavaFalls: [false, false, true, false, true, true][v],
      theme: ['khazad', 'ironcrown', 'abyssal', 'coppervein', 'mithril', 'crimson'][v],
    }),
  },

  // =========================================================================
  // 5. UNDERWATER ATLANTIS DOME COMPLEX (6 builds, #667-#672)
  // =========================================================================
  {
    archetype: 'underwater_atlantis_dome_complex',
    styleLabel: 'Atlantis Dome',
    category: 'contiguous',
    names: [
      'Atlantis Triple-Dome Conduit Complex',
      'Coral-Reef Tri-Sphere Ocean Megabase',
      'Abyssal Tinted-Glass Deep-Sea Station',
      'Verdigris Copper Rapture Dome Triad',
      'Sunken Sandstone Temple Tri-Dome Base',
      'Amethyst-Core Oceanic Biosphere Complex',
    ],
    biomes: ['Ocean', 'Ocean', 'Ocean', 'Ocean', 'Ocean', 'Ocean'],
    palettes: ['bamboo_copper', 'original', 'spruce_deepslate', 'bamboo_copper', 'birch_sandstone', 'cherry_quartz'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Master', 'Hard', 'Master'],
    primaryMaterials: ['Prismarine & Cyan Glass', 'Quartz & Glass', 'Deepslate & Tinted Glass', 'Copper & Prismarine', 'Sandstone & Cyan Glass', 'Quartz & Amethyst'],
    recommendedEnvs: ['coral_lagoon', 'coral_lagoon', 'ocean_cliffs', 'ocean_cliffs', 'coral_lagoon', 'coral_lagoon'],
    descriptions: [
      'Contiguous 3-dome underwater Atlantis complex uniting a grand prismarine conduit dome with flanking botanical and living domes via glowing sea-lantern glass transit tubes.',
      'Tri-sphere white-quartz ocean megabase arranged in a sweeping triangular reef layout, linked by arched glass tunnels and surrounded by luminous coral beacons.',
      'Deep-ocean research dome station clad in deepslate ribs and tinted glass with pressurized tunnel airlocks, glowing central reactor column, and hydroponic satellite wing.',
      'Art-deco oxidized-copper and prismarine 3-dome seabed complex connected by ribbed viewing corridors, featuring a gilded central fountain pavilion and kelp gardens.',
      'Ancient sunken sandstone-and-prismarine tri-dome sanctuary blending classical temple columns inside crystal glass domes joined by underwater colonnade tunnels.',
      'Crystalline ocean biosphere pairing an amethyst-and-quartz conduit spire in the central dome with blossom-filled garden and observatory satellite domes.',
    ],
    paramGen: (v) => ({
      variant: v,
      mainR: [9, 8, 10, 9, 8, 10][v],
      satR: [5, 6, 5, 6, 5, 6][v],
      layout: ['linear', 'triad', 'linear', 'angled', 'triad', 'angled'][v],
      tunnelLen: [6, 5, 7, 6, 5, 7][v],
      theme: ['atlantis', 'coral', 'abyssal', 'rapture', 'temple', 'biosphere'][v],
    }),
  },

  // =========================================================================
  // 6. CIRCULAR MEGA STORAGE ROTUNDA (6 builds, #673-#678)
  // =========================================================================
  {
    archetype: 'circular_mega_storage_rotunda',
    styleLabel: 'Storage Rotunda',
    category: 'farms',
    names: [
      'Grand Radial Deepslate Storage Rotunda',
      'Imperial Quartz & Copper Sorter Rotunda',
      'Timber-Vaulted Survival Chest Pantheon',
      'Double-Tier Industrial Barrel Rotunda',
      'Bamboo & Tuff Zen Radial Storage Hall',
      'Blackstone Vault Auto-Sorter Rotunda',
    ],
    biomes: ['Plains', 'Plains', 'Taiga', 'Mountains', 'Jungle', 'Nether'],
    palettes: ['spruce_deepslate', 'bamboo_copper', 'original', 'darkoak_bricks', 'bamboo_copper', 'crimson_blackstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Hard', 'Master', 'Hard', 'Master', 'Hard', 'Master'],
    primaryMaterials: ['Deepslate & Spruce', 'Quartz & Copper', 'Oak & Stone Bricks', 'Brick & Dark Oak', 'Bamboo & Tuff', 'Blackstone & Gold'],
    recommendedEnvs: ['village_lane', 'royal_gardens', 'taiga_pines', 'highland_crags', 'emerald_terraces', 'nether_wastes'],
    descriptions: [
      'Two-tier circular survival mega-storage rotunda with 12 radial double-chest alcoves, rear hopper-sorter conduits, curved staircases, central beacon spire, and vaulted skylight dome.',
      'Monumental quartz-and-copper pantheon storage hub housing double-height barrel & chest bays around a luminous central crafting pillar beneath a ribbed glass cupola.',
      'Classic oak-and-stone-brick circular survival vault organizing 100+ accessible chests and barrels across two ringed balconies topped by a conical lantern dome.',
      'Heavy brick-and-dark-oak industrial sorting rotunda featuring exposed rear redstone repeater rings, stacked barrel columns, and a stepped skylight oculus.',
      'Harmonious bamboo-and-tuff circular storage pavilion wrapping an octagonal radial chest hall around a tranquil indoor lantern spire and glass atrium.',
      'Endgame blackstone-and-gold Nether-ready storage rotunda fortified with iron-bar galleries, glowing soul lanterns, and a double-tier hopper-fed treasury spire.',
    ],
    paramGen: (v) => ({
      variant: v,
      outerR: [13, 14, 12, 14, 11, 15][v],
      alcoves: [12, 12, 8, 12, 8, 12][v],
      tierH: [5, 6, 5, 6, 5, 6][v],
      domeType: ['glass_ribbed', 'copper_oculus', 'conical_lantern', 'stepped_glass', 'low_dome', 'spire_dome'][v],
      theme: ['deepslate', 'imperial', 'timber', 'industrial', 'zen', 'blackstone'][v],
    }),
  },

  // =========================================================================
  // 7. CATHEDRAL VILLAGER TRADING HALL (6 builds, #679-#684)
  // =========================================================================
  {
    archetype: 'cathedral_villager_trading_hall',
    styleLabel: 'Trading Cathedral',
    category: 'farms',
    names: [
      'Grand Timber & Quartz Trading Basilica',
      'Gothic Stone-Brick Villager Cathedral',
      'Desert Sandstone Grand Bazaar Basilica',
      'Sakura Blossom Guild Trading Cathedral',
      'Deepslate & Copper Imperial Exchange Hall',
      'Warm Brick & Oak Market Abbey Hall',
    ],
    biomes: ['Plains', 'Mountains', 'Desert', 'Cherry Grove', 'Taiga', 'Forest'],
    palettes: ['original', 'darkoak_bricks', 'birch_sandstone', 'cherry_quartz', 'spruce_deepslate', 'darkoak_bricks'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large'],
    difficulties: ['Hard', 'Master', 'Hard', 'Hard', 'Master', 'Hard'],
    primaryMaterials: ['Quartz & Spruce', 'Stone Bricks & Slate', 'Sandstone & Copper', 'Cherry & Quartz', 'Deepslate & Copper', 'Bricks & Oak'],
    recommendedEnvs: ['village_lane', 'alpine_peaks', 'sahara_dunes', 'sakura_grove', 'taiga_pines', 'orchard_grove'],
    descriptions: [
      'Soaring arched timber-and-quartz trading cathedral housing 20 recessed villager workstation stalls, central marble fountain aisle, stained-glass rose window, and balcony loft.',
      'Monumental Gothic stone-brick basilica with flying-rib arches, 24 librarian-and-armorer bays, twin upper storage galleries, and hanging wrought-iron chandeliers.',
      'Sunlit sandstone-and-copper market basilica featuring scalloped trade arches, 18 shaded merchant booths, a cooling water-trough nave, and domed apse sanctuary.',
      'Pastel cherry-and-calcite blossom guild cathedral uniting 16 cozy recessed villager stalls, petal-framed rose window, and a warm wooden mezzanine library.',
      'Fortified deepslate-and-copper exchange hall built for Hard survival with 22 zombie-safe iron-trimmed villager stalls, loft curing deck, and vaulted skylight nave.',
      'Picturesque medieval brick-and-oak market abbey pairing 16 ground-floor trade booths with exposed hammerbeam rafters, clerestory windows, and central emerald carpet.',
    ],
    paramGen: (v) => ({
      variant: v,
      stallsPerSide: [10, 12, 9, 8, 11, 8][v],
      halfW: [8, 9, 8, 7, 9, 7][v],
      naveH: [11, 13, 11, 10, 12, 10][v],
      centerFeature: ['fountain', 'carpet_nave', 'water_trough', 'garden_aisle', 'emerald_plaza', 'fountain'][v],
      theme: ['quartz_timber', 'gothic', 'bazaar', 'sakura', 'imperial', 'abbey'][v],
    }),
  },

  // =========================================================================
  // 8. TIERED WATERWHEEL CROP TOWER (6 builds, #685-#690)
  // =========================================================================
  {
    archetype: 'tiered_waterwheel_crop_tower',
    styleLabel: 'Waterwheel Tower',
    category: 'farms',
    names: [
      'Four-Tier Medieval Waterwheel Crop Tower',
      'Nordic Deepslate Hydro-Windmill Keep',
      'Sunlit Sandstone Oasis Irrigation Tower',
      'Brick & Oak Double-Wheel Harvest Tower',
      'Sakura Terraced Stream-Wheel Crop Spire',
      'Highland Mossy Millrace & Windmill Tower',
    ],
    biomes: ['Plains', 'Taiga', 'Desert', 'Forest', 'Cherry Grove', 'Mountains'],
    palettes: ['oak_cobble', 'spruce_deepslate', 'birch_sandstone', 'darkoak_bricks', 'cherry_quartz', 'original'],
    sizes: ['Monumental', 'Monumental', 'Large', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Hard', 'Master', 'Hard', 'Master', 'Hard', 'Hard'],
    primaryMaterials: ['Cobblestone & Oak', 'Deepslate & Spruce', 'Sandstone & Birch', 'Bricks & Dark Oak', 'Cherry & Stone', 'Mossy Cobble & Oak'],
    recommendedEnvs: ['wheat_farmstead', 'river_bend', 'desert_oasis', 'wheat_farmstead', 'sakura_grove', 'waterfall_gorge'],
    descriptions: [
      'Four-level terraced medieval stone agricultural tower powered by a giant external spoked timber waterwheel, cascading crop irrigation troughs, and a 4-blade windmill crown.',
      'Alpine deepslate-and-spruce agricultural keep pairing a towering overshot waterwheel flume, 4 terraced wheat-and-carrot rings, grain hopper cellar, and steep slate windmill cap.',
      'Arid sandstone terraced crop spire lifting oasis water via an arched stone aqueduct wheel into shaded step-farms beneath sweeping birch windmill sails.',
      'Broad brick-and-dark-oak harvest tower featuring twin flanking timber waterwheels, triple terraced farmland ledges, hay-bale loading deck, and grand gabled millhouse.',
      'Blossom-accented terraced hillside crop tower with a spinning cherry-wood waterwheel, flowing stream waterfalls, flowering planters, and a delicate lattice windmill.',
      'Mossy highland stone mill-tower hugging a raised millrace waterfall that feeds 4 spiral crop ledges and an automated bottom chest-hopper collection cellar.',
    ],
    paramGen: (v) => ({
      variant: v,
      tiers: [4, 4, 3, 4, 3, 4][v],
      baseR: [8, 9, 7, 9, 8, 8][v],
      wheelR: [5, 6, 4, 5, 4, 6][v],
      sailLen: [7, 8, 6, 8, 6, 7][v],
      dualWheel: [false, false, false, true, false, false][v],
      theme: ['medieval', 'nordic', 'oasis', 'brick', 'sakura', 'highland'][v],
    }),
  },

  // =========================================================================
  // 9. BOTANICAL BEEHIVE GREENHOUSE DOME (6 builds, #691-#696)
  // =========================================================================
  {
    archetype: 'botanical_beehive_greenhouse_dome',
    styleLabel: 'Greenhouse Dome',
    category: 'farms',
    names: [
      'Kew Royal Iron & Glass Conservatory Dome',
      'Golden Apiary Beehive Botanical Pavilion',
      'Sakura Crystal-Palace Blossom Conservatory',
      'Verdigris Copper Cruciform Glasshouse',
      'Deepslate & Iron Night-Bloom Arboretum',
      'Sandstone & Amber Sun-Dome Conservatory',
    ],
    biomes: ['Plains', 'Forest', 'Cherry Grove', 'Plains', 'Dark Forest', 'Desert'],
    palettes: ['original', 'birch_sandstone', 'cherry_quartz', 'bamboo_copper', 'spruce_deepslate', 'birch_sandstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Large'],
    difficulties: ['Hard', 'Hard', 'Master', 'Master', 'Hard', 'Hard'],
    primaryMaterials: ['Quartz & Glass', 'Copper & Amber Glass', 'Quartz & Cherry', 'Copper & Glass', 'Deepslate & Tinted Glass', 'Sandstone & Amber Glass'],
    recommendedEnvs: ['royal_gardens', 'wildflower_valley', 'sakura_grove', 'orchard_grove', 'dark_oak_glade', 'desert_oasis'],
    descriptions: [
      'Multi-bay Victorian iron-and-glass conservatory crowned by a soaring ribbed central dome, housing terraced crops, flowering azalea trees, wrought-iron arches, and a lily-pad pond.',
      'Honey-gold botanical apiary greenhouse combining amber-stained skylights, suspended golden hive lanterns, terraced flower-and-wheat beds, and vaulted glass side wings.',
      'Monumental white-quartz Crystal Palace conservatory framing indoor sakura trees, twin barrel-vaulted flower galleries, ornate iron fretwork, and a central reflecting fountain.',
      'Cruciform oxidized-copper Victorian glasshouse extending four symmetrical arched glass bays around a tall octagonal dome filled with lush crops and sugar-cane pools.',
      'Atmospheric deepslate-and-iron night conservatory glowing with cyan soul lanterns and amethyst accents over terraced mushroom, fern, and azalea gardens.',
      'Sun-drenched sandstone-and-amber botanical dome sheltering terraced oasis crops, central palm-leaf canopy, and vaulted desert-glass arcade wings.',
    ],
    paramGen: (v) => ({
      variant: v,
      domeR: [7, 6, 8, 7, 6, 7][v],
      wingLen: [6, 5, 7, 7, 5, 6][v],
      cruciform: [true, false, true, true, false, false][v],
      glassId: ['glass_block', 'amber_glass', 'glass_block', 'cyan_glass', 'tinted_glass', 'amber_glass'][v],
      theme: ['kew', 'apiary', 'sakura', 'verdigris', 'nightbloom', 'sundome'][v],
    }),
  },

  // =========================================================================
  // 10. FORTIFIED IRON GOLEM FOUNDRY (6 builds, #697-#702)
  // =========================================================================
  {
    archetype: 'fortified_iron_golem_foundry',
    styleLabel: 'Iron Foundry',
    category: 'farms',
    names: [
      'Red-Brick & Deepslate Iron Golem Foundry',
      'Twin-Stack Industrial Steelworks Iron Farm',
      'Copper Steampunk Automaton Iron Foundry',
      'Blackstone Citadel Heavy Iron Smelter Rig',
      'Alpine Stone-Keep Fortified Iron Foundry',
      'Concrete Brutalist High-Output Iron Plant',
    ],
    biomes: ['Plains', 'Mountains', 'Taiga', 'Nether', 'Mountains', 'Plains'],
    palettes: ['darkoak_bricks', 'spruce_deepslate', 'bamboo_copper', 'crimson_blackstone', 'oak_cobble', 'original'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Master', 'Master', 'Hard', 'Master', 'Hard', 'Hard'],
    primaryMaterials: ['Bricks & Deepslate', 'Deepslate & Iron', 'Copper & Tuff', 'Blackstone & Lava', 'Stone Bricks & Spruce', 'Concrete & Iron'],
    recommendedEnvs: ['village_lane', 'highland_crags', 'taiga_pines', 'volcanic_caldera', 'alpine_peaks', 'plains_meadow'],
    descriptions: [
      'Industrial brick-and-deepslate survival foundry disguising an elevated water-flushed iron golem spawn deck, glowing lava-blade kill chute, sorting cellar, and smoking chimney stack.',
      'High-output twin-smokestack Victorian steelworks housing an elevated glass villager pod, dual water push-flumes, central molten drop shaft, and hopper-chest warehouse.',
      'Steampunk waxed-copper and tuff foundry tower wrapped in iron catwalks, glowing redstone-lamp gauges, elevated golem deck, and brass-banded furnace stacks.',
      'Fortified blackstone-and-iron Nether-style foundry pairing an obsidian-rimmed lava kill pit with a buttressed spawning bastion and towering cinder smokestack.',
      'Medieval stone-keep iron farm blending crenelated battlements around a raised spawn pool, timber crane hoist, ground-level blast-furnace room, and sorting chests.',
      'Clean architectural gray-concrete and iron industrial facility with sawtooth glass clerestories, exposed redstone indicator tower, and high-capacity chest bay.',
    ],
    paramGen: (v) => ({
      variant: v,
      halfW: [8, 9, 8, 9, 7, 8][v],
      deckY: [10, 12, 11, 12, 9, 11][v],
      stacks: [1, 2, 1, 2, 1, 2][v],
      stackH: [24, 28, 25, 29, 22, 26][v],
      theme: ['brick_foundry', 'steelworks', 'steampunk', 'blackstone', 'stonekeep', 'concrete'][v],
    }),
  },

  // =========================================================================
  // 11. ENCHANTING LIBRARY ORRERY TOWER (6 builds, #703-#708)
  // =========================================================================
  {
    archetype: 'enchanting_library_orrery_tower',
    styleLabel: 'Arcane Orrery',
    category: 'decor',
    names: [
      'Celestial Double-Helix Orrery Library',
      'Obsidian Void Star-Ring Arcane Tower',
      'Imperial Quartz & Gold Planetarium Spire',
      'Copper Chronometer Library Observatory',
      'Sakura Moon-Ring Enchanting Rotunda',
      'Deepslate & Amethyst Archmage Sanctuary',
    ],
    biomes: ['Mountains', 'Dark Forest', 'Plains', 'Taiga', 'Cherry Grove', 'Mountains'],
    palettes: ['original', 'crimson_blackstone', 'birch_sandstone', 'bamboo_copper', 'cherry_quartz', 'spruce_deepslate'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Large', 'Large', 'Monumental'],
    difficulties: ['Master', 'Master', 'Master', 'Hard', 'Hard', 'Master'],
    primaryMaterials: ['Quartz & Amethyst', 'Obsidian & Gold', 'Quartz & Gold', 'Copper & Spruce', 'Cherry & Quartz', 'Deepslate & Amethyst'],
    recommendedEnvs: ['amethyst_hollow', 'dark_oak_glade', 'royal_gardens', 'alpine_peaks', 'sakura_grove', 'amethyst_hollow'],
    descriptions: [
      'Circular grand arcane library rising in double-helix spiral bookshelves around a level-30 enchanting sanctuary, crowned by tilted celestial orrery rings beneath an open dome.',
      'Tall obsidian-and-blackstone archmage tower housing glowing soul-lantern helix stacks, three nested golden planetary orbits, and a suspended crying-obsidian sun core.',
      'Monumental white-quartz planetarium library combining colonnaded study balconies, a gilded enchanting dais, and sweeping concentric brass-and-sea-lantern star rings.',
      'Warm oxidized-copper and spruce clockwork observatory tower blending tiered spiral book galleries with an interlocking tilted astrolabe beneath a ribbed skylight.',
      'Serene cherry-wood and calcite moon-observatory library featuring pastel archways, spiral blossom-lit bookshelves, and luminous cyan-and-gold celestial rings.',
      'Deep-carved deepslate-and-amethyst arcane rotunda uniting towering crystal columns, full enchantment ring, alchemy alcoves, and an open-ribbed dome framing floating planets.',
    ],
    paramGen: (v) => ({
      variant: v,
      radius: [9, 10, 10, 8, 9, 11][v],
      towerH: [18, 21, 20, 17, 18, 22][v],
      rings: [3, 3, 2, 3, 2, 3][v],
      domeOpen: [true, true, false, false, true, true][v],
      theme: ['celestial', 'void', 'imperial', 'chronometer', 'sakura', 'archmage'][v],
    }),
  },

  // =========================================================================
  // 12. MONUMENTAL DRAGON GATE BRIDGE (6 builds, #709-#714)
  // =========================================================================
  {
    archetype: 'monumental_dragon_gate_bridge',
    styleLabel: 'Dragon Bridge',
    category: 'decor',
    names: [
      'Twin-Dragon Imperial Stone Gate Bridge',
      'Obsidian Wyvern Abyssal Chasm Bridge',
      'Golden Sandstone Sphinx-Gate Causeway',
      'Nordic Deepslate Valkyrie Arch Bridge',
      'Crimson Pagoda-Gate Guardian Bridge',
      'Mossy Ancient Sentinel Twin-Arch Bridge',
    ],
    biomes: ['Mountains', 'Nether', 'Desert', 'Snowy', 'Cherry Grove', 'Forest'],
    palettes: ['darkoak_bricks', 'crimson_blackstone', 'birch_sandstone', 'spruce_deepslate', 'cherry_quartz', 'oak_cobble'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Hard', 'Master', 'Master', 'Hard'],
    primaryMaterials: ['Stone Bricks & Gold', 'Blackstone & Obsidian', 'Sandstone & Gold', 'Deepslate & Spruce', 'Crimson & Deepslate', 'Mossy Cobble & Stone'],
    recommendedEnvs: ['waterfall_gorge', 'volcanic_caldera', 'badlands_mesas', 'snowy_matterhorn', 'sakura_grove', 'river_bend'],
    descriptions: [
      'Sculpted twin-arch imperial stone bridge spanning a wide gorge, crowned by flanking winged stone dragon guardian statues, carved parapets, and hanging gold banners.',
      'Monumental blackstone-and-obsidian chasm bridge over a lava channel featuring towering roaring wyvern silhouettes, glowing soul-flame eyes, and chain-hung braziers.',
      'Sun-bleached sandstone ceremonial bridge anchored by twin desert guardian gatehouses, gilded obelisk finials, carved parapet alcoves, and warm amber lantern banners.',
      'Fortified alpine deepslate viaduct framed by twin steep-spired Nordic gate towers, sculpted stone sentinel crests, and suspended iron-chain street lanterns.',
      'Sweeping arched stone-and-crimson sanctuary bridge crowned by twin flared pagoda gatehouses, guardian dragon eaves, and hanging scarlet banners.',
      'Weathered mossy-cobble ancient ruin bridge arching gracefully over a misty river with vine-draped stone guardian statues, weathered archways, and flickering campfires.',
    ],
    paramGen: (v) => ({
      variant: v,
      halfSpan: [15, 16, 14, 15, 15, 14][v],
      archRise: [7, 8, 6, 7, 7, 6][v],
      halfWidth: [4, 4, 4, 4, 4, 3][v],
      statueType: ['dragon', 'wyvern', 'sphinx', 'sentinel', 'pagoda_dragon', 'ruin_dragon'][v],
      theme: ['imperial', 'obsidian', 'desert', 'nordic', 'crimson', 'ancient'][v],
    }),
  },

  // =========================================================================
  // 13. GRAND ROYAL BANQUET THRONE HALL (6 builds, #715-#720)
  // =========================================================================
  {
    archetype: 'grand_royal_banquet_throne_hall',
    styleLabel: 'Royal Throne Hall',
    category: 'decor',
    names: [
      'Sovereign Hammerbeam Royal Throne Hall',
      'Imperial Quartz & Gold Coronation Hall',
      'Nordic Jarl Great Mead-Banquet Hall',
      'Obsidian Emperor Crimson Throne Chamber',
      'Pharaoh Sun-Pillar Royal Feast Hall',
      'Sakura Shogun Ceremonial Audience Hall',
    ],
    biomes: ['Plains', 'Plains', 'Snowy', 'Nether', 'Desert', 'Cherry Grove'],
    palettes: ['darkoak_bricks', 'original', 'spruce_deepslate', 'crimson_blackstone', 'birch_sandstone', 'cherry_quartz'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Hard', 'Master', 'Hard', 'Master', 'Hard', 'Master'],
    primaryMaterials: ['Stone Bricks & Dark Oak', 'Quartz & Gold', 'Spruce & Deepslate', 'Blackstone & Crimson', 'Sandstone & Gold', 'Cherry & Quartz'],
    recommendedEnvs: ['royal_gardens', 'royal_gardens', 'snowy_matterhorn', 'nether_wastes', 'sahara_dunes', 'sakura_grove'],
    descriptions: [
      'Cutaway-ready monumental royal banquet & throne hall featuring soaring hammerbeam timber trusses, triple hanging chain chandeliers, long feast table, roaring hearth, and carpeted dais.',
      'Luminous white-quartz and gold coronation gallery framed by fluted colonnades, crimson ceremonial runner, elevated gilded canopy throne, and grand banquet tables.',
      'Vaulted Nordic jarl mead hall with heavy spruce roof beams, blazing central stone hearth, carved oak feast benches, shield banners, and a raised timber high-seat.',
      'Dramatic blackstone-and-crimson imperial throne room lit by suspended soul-lantern rings, glowing lava wall sconces, obsidian dais steps, and tall scarlet banners.',
      'Monumental sandstone-and-gold royal audience hall pairing colonnaded obelisk piers, amber-lit ceiling coffers, sunken reflecting strips, and a tiered golden throne.',
      'Refined cherry-wood and plaster shogun audience hall combining tatami-carpet aisles, hanging warm lanterns, carved screen bays, feast tables, and raised ceremonial dais.',
    ],
    paramGen: (v) => ({
      variant: v,
      halfL: [11, 12, 11, 13, 10, 11][v],
      halfW: [7, 8, 7, 8, 7, 7][v],
      wallH: [11, 12, 10, 13, 10, 11][v],
      chandeliers: [3, 3, 2, 4, 2, 3][v],
      theme: ['sovereign', 'imperial', 'nordic', 'obsidian', 'pharaoh', 'shogun'][v],
    }),
  },
];

export function buildPack4Blueprints(startIndex = 643): BlueprintMeta[] {
  const list: BlueprintMeta[] = [];
  let idx = startIndex;

  for (const spec of PACK4_SPECS) {
    const slugBase = spec.archetype.replace(/_/g, '-');
    // Strict 1-of-1 invariant: emit only flagship variant 0 per unique archetype
    for (let i = 0; i < 1; i++) {
      const name = spec.names[i];
      const biome = spec.biomes[i];
      const difficulty = spec.difficulties[i];
      const size = spec.sizes[i];
      const defaultPaletteId = spec.palettes[i];
      const primaryMaterial = spec.primaryMaterials[i];
      const recommendedEnv = spec.recommendedEnvs[i];
      const description = spec.descriptions[i];
      const params: Record<string, number | string | boolean> = {
        ...spec.paramGen(i),
        recommendedEnv,
      };

      list.push({
        id: `tut4-${slugBase}-${String(i + 1).padStart(2, '0')}`,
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
          'Hard Tutorial',
        ],
        seed: idx * 131071 + 6431,
        params,
        toolTip:
          difficulty === 'Master'
            ? 'Netherite Efficiency V, Silk Touch, Feather Falling IV, Water Breathing & Scaffolding'
            : 'Diamond Efficiency IV Pickaxe & Axe, Silk Touch for glass/amethyst & Scaffolding',
        placementTip:
          spec.category === 'underground'
            ? `Excavate the full subterranean volume in ${biome} terrain first, light perimeter ledges against Hard-mode spawns, then build Phases 1–6.`
            : spec.category === 'contiguous'
            ? `Recommended underwater/coastal ${biome} site (env: ${recommendedEnv}); activate Conduit Power before draining the linked dome shells.`
            : spec.category === 'farms'
            ? `Align redstone/hopper bays cleanly on flat ${biome} terrain, mob-proof upper slabs, and verify villager/water flow in Phases 5–6.`
            : `Showcase centerpiece best framed in ${biome} (${recommendedEnv}); toggle X-Ray cutaway in the 3D Studio to study interior trusses and details.`,
      });
      idx++;
    }
  }

  return list;
}
