import { BlueprintMeta, CategoryInfo, Difficulty, BuildSize, BiomeType, CategoryId } from './types';
import { buildExpansionBlueprints } from './expansionCatalog';
import { buildCuratedBlueprints } from './curatedCatalog';
import { buildPack1Blueprints } from './packs/pack1Catalog';
import { buildPack2Blueprints } from './packs/pack2Catalog';
import { buildPack3Blueprints } from './packs/pack3Catalog';
import { buildPack4Blueprints } from './packs/pack4Catalog';
import { buildBrictora1Blueprints } from './packs/brictora1Catalog';
import { buildBrictora2Blueprints } from './packs/brictora2Catalog';
import { buildBrictora3Blueprints } from './packs/brictora3Catalog';

const BASE_CATEGORIES: Omit<CategoryInfo, 'count'>[] = [
  { id: 'all', label: 'All Blueprints', shortLabel: 'All', description: 'Full architectural archive', accent: '#E5A95E' },
  { id: 'contiguous', label: 'Contiguous & Connected', shortLabel: 'Contiguous', description: 'Linked canal rows, bridges & compounds', accent: '#34B368', icon: 'Building2' },
  { id: 'modern', label: '2-Color Mansions & Villas', shortLabel: 'Mansions', description: 'Two-tone 2-floor estates', accent: '#E5A95E' },
  { id: 'underground', label: 'Cave Houses & Bunkers', shortLabel: 'Cave Houses', description: 'Mountain arch & cliff homes', accent: '#E5A95E' },
  { id: 'cottages', label: 'Fantasy, Treehouses & Isles', shortLabel: 'Fantasy', description: 'Treehouses, sky isles & domes', accent: '#E5A95E' },
  { id: 'medieval', label: 'Medieval, Japanese & Rustic', shortLabel: 'Medieval', description: 'Ryokans, mills & castles', accent: '#E5A95E' },
  { id: 'starter', label: 'Starter & Ocean Domes', shortLabel: 'Starter', description: 'Day-one bases & sea domes', accent: '#E5A95E' },
  { id: 'farms', label: 'Farms, Mills & Redstone', shortLabel: 'Farms', description: 'Windmills, barns & halls', accent: '#E5A95E' },
  { id: 'decor', label: 'Exterior & Interior Decor', shortLabel: 'Decor', description: 'Fountains, bridges & rooms', accent: '#E5A95E' },
];

type RawEntry = [
  name: string,
  archetype: string,
  style: string,
  biome: BiomeType,
  difficulty: Difficulty,
  size: BuildSize,
  primaryMaterial: string,
  defaultPaletteId: string,
  params: Record<string, number | string | boolean>,
  description: string,
];

function expand(category: CategoryId, entries: RawEntry[], startIdx: number): BlueprintMeta[] {
  return entries.map((e, i) => {
    const idx = startIdx + i;
    const [name, archetype, style, biome, difficulty, size, primaryMaterial, defaultPaletteId, params, description] = e;
    const slug = `${category}-${String(i + 1).padStart(2, '0')}`;
    const toolTip =
      difficulty === 'Easy'
        ? 'Stone or Iron Axe & Pickaxe (Unbreaking II helpful)'
        : difficulty === 'Medium'
        ? 'Iron/Diamond Pickaxe & Axe, Scaffolding recommended'
        : difficulty === 'Hard'
        ? 'Diamond Tools w/ Efficiency III, Silk Touch for glass'
        : 'Netherite/Diamond w/ Efficiency V, Silk Touch & Feather Falling IV';
    const placementTip =
      category === 'underground'
        ? 'Carve out the bounding box volume first, then light up perimeter before decorating.'
        : category === 'farms'
        ? 'Keep chunk borders aligned and light spawn-proof roofs with slabs or torches.'
        : `Best sited on flat ${biome} terrain; clear a 2-block margin around the foundation pad.`;

    return {
      id: slug,
      index: idx,
      name,
      category,
      archetype,
      style,
      biome,
      difficulty,
      size,
      primaryMaterial,
      defaultPaletteId,
      description,
      tags: [style, biome, primaryMaterial, size, difficulty],
      seed: idx * 7919 + 1337,
      params,
      toolTip,
      placementTip,
    };
  });
}

// === 1. STARTER & SURVIVAL HOUSES (7 strict 1-of-1 archetypes) ===
const STARTER_ENTRIES: RawEntry[] = [
  ['Oakwood Homestead Cabin', 'cabin', 'Cabin', 'Plains', 'Easy', 'Compact', 'Oak', 'original', { styleKey: 'oak', w: 7, d: 6, h: 4, porch: true, chimney: true }, 'Classic timber starter cabin with front porch, chimney, and warm loft space.'],
  ['Dirt-to-Diamond Dugout', 'dirt_dugout', 'Dugout', 'Plains', 'Easy', 'Compact', 'Dirt & Oak', 'oak_cobble', { styleKey: 'dirt_upgrade', w: 7, d: 6, h: 4 }, 'Night-one hillside shelter upgraded with glass facade and rooftop wheat plot.'],
  ['Pinecrest A-Frame Hideout', 'a_frame', 'A-Frame', 'Taiga', 'Easy', 'Compact', 'Spruce', 'spruce_deepslate', { styleKey: 'spruce', w: 6, d: 6, h: 4 }, 'Steep Nordic A-frame cabin maximizing head height behind a triangular window wall.'],
  ['Riverside Stilted Shack', 'stilted_riverside', 'Stilted', 'Swamp', 'Easy', 'Compact', 'Oak', 'original', { styleKey: 'oak', w: 7, d: 6, h: 4 }, 'Elevated fishing shack supported by oak pilings above calm river currents.'],
  ['Cliffside Overhang Starter', 'cliffside_starter', 'Cliffside', 'Mountains', 'Medium', 'Compact', 'Spruce', 'spruce_deepslate', { styleKey: 'spruce', w: 8, d: 6, h: 4 }, 'Compact stone-anchored outpost clinging to a windswept mountain cliff.'],
  ['L-Plan Beginner Homestead', 'l_shaped', 'L-Shaped', 'Plains', 'Medium', 'Medium', 'Oak', 'original', { styleKey: 'oak', w: 8, d: 6, h: 4 }, 'Spacious two-wing starter home framing a fenced herb courtyard.'],
  ['Timber Lookout Watchtower', 'watchtower', 'Tower', 'Forest', 'Medium', 'Medium', 'Spruce', 'spruce_deepslate', { styleKey: 'spruce', w: 5, d: 5, h: 4 }, 'Vertical starter tower with sleeping loft, ladder shaft, and wrap-around balcony.'],
];

// === 2. COZY COTTAGES & FANTASY HOMES (6 strict 1-of-1 archetypes) ===
const COTTAGE_ENTRIES: RawEntry[] = [
  ['Scarlet Mushroom Cottage', 'mushroom_house', 'Mushroom', 'Dark Forest', 'Medium', 'Medium', 'Mushroom', 'original', { styleKey: 'fairy', r: 4, capColor: 'red' }, 'Whimsical red-capped toadstool home with carved stem doorway and baby shroom.'],
  ['Bag-End Hobbit Hole', 'hobbit_hole', 'Hobbit', 'Plains', 'Medium', 'Medium', 'Oak', 'original', { styleKey: 'warm', w: 9, d: 7, h: 4 }, 'Turf-roofed hillside burrow with round framed door and smoking brick chimney.'],
  ['Mistwood Witch Hut', 'witch_hut', 'Witch Hut', 'Swamp', 'Medium', 'Medium', 'Dark Oak', 'spruce_deepslate', { styleKey: 'swamp', w: 6, d: 6, h: 4 }, 'Stilted swamp apothecary crowned with a crooked conical witch-hat spire.'],
  ['Blossom Botanical Cottage', 'greenhouse_cottage', 'Greenhouse', 'Cherry Grove', 'Medium', 'Large', 'Cherry', 'cherry_quartz', { styleKey: 'cherry', w: 8, d: 7, h: 4 }, 'Pastel cherry cottage joined to a sunlit glass flower conservatory wing.'],
  ['Alchemist Spire Residence', 'apothecary_tower', 'Tower Cottage', 'Forest', 'Hard', 'Large', 'Spruce', 'darkoak_bricks', { styleKey: 'fairy', w: 8, d: 7, h: 4 }, 'Fairy-tale cottage flanked by a circular potion turret and wrap porch.'],
  ['Rosebay Wrap-Porch Cottage', 'cottage', 'Cottage', 'Forest', 'Medium', 'Medium', 'Oak', 'original', { styleKey: 'warm', w: 9, d: 7, h: 4, wrapPorch: true }, 'Inviting country cottage wrapped in lantern-lit timber porch railings.'],
];

// === 3. MODERN & LUXURY 2-COLOR BIG MANSIONS (7 strict 1-of-1 archetypes) ===
const MODERN_ENTRIES: RawEntry[] = [
  ['White & Deepslate Grand Estate Mansion', 'grand_estate_mansion', '2-Color Mansion', 'Plains', 'Hard', 'Monumental', 'Quartz & Deepslate', 'original', { styleKey: 'white_slate', w: 18, d: 10, fountain: true }, 'Symmetrical 2-floor snow-white & charcoal mansion with twin wings, columned portico, upper balcony, and courtyard fountain.'],
  ['Nordic White & Spruce 2-Color Mansion', 'two_tone_modern_mansion', '2-Color Mansion', 'Taiga', 'Hard', 'Monumental', 'White & Spruce', 'original', { styleKey: 'white_spruce', w: 16, d: 9 }, 'Sleek two-tone white concrete and warm spruce 2-story mansion wrapping an illuminated front infinity pool.'],
  ['Cream & Dark Oak Beverly Manor', 'grand_gable_manor', '2-Color Mansion', 'Plains', 'Hard', 'Large', 'Sandstone & Dark Oak', 'original', { styleKey: 'cream_darkoak', w: 16, d: 9 }, 'Picturesque 2-floor cream and espresso dark-oak manor with grand front gable, columned veranda, and upper balcony.'],
  ['Azure Infinity Pool Mansion', 'pool_mansion', 'Pool Villa', 'Plains', 'Hard', 'Large', 'Quartz', 'original', { styleKey: 'quartz', w: 12, d: 9 }, 'L-shaped white concrete estate cantilevered over an illuminated infinity pool.'],
  ['Skyline Glass Cliff House', 'cliff_glass_house', 'Cliff Glass', 'Mountains', 'Hard', 'Large', 'Concrete', 'original', { styleKey: 'quartz', w: 11, d: 8 }, 'Dramatic architectural cliff villa featuring vertical louvers and waterfall drop.'],
  ['Twin-Cube Skybridge Villa', 'twin_cube_bridge', 'Skybridge', 'Plains', 'Master', 'Monumental', 'Concrete', 'original', { styleKey: 'dark_villa', w: 12, d: 9 }, 'Dual brutalist cubes linked across a koi channel by a glass corridor.'],
  ['Nordic Timber Modern Villa', 'modern_villa', 'Minimalist', 'Taiga', 'Medium', 'Medium', 'Concrete', 'spruce_deepslate', { styleKey: 'dark_villa', w: 10, d: 8, floors: 2 }, 'Two-story concrete and spruce architectural home with sunken lap pool.'],
];

// === 4. MEDIEVAL, JAPANESE & RUSTIC BUILDS (5 strict 1-of-1 archetypes) ===
const MEDIEVAL_ENTRIES: RawEntry[] = [
  ['Imperial Three-Tier Pagoda', 'japanese_pagoda', 'Pagoda', 'Cherry Grove', 'Hard', 'Large', 'Dark Oak', 'crimson_blackstone', { styleKey: 'japanese', w: 8, tiers: 3 }, 'Traditional flared-eave pagoda topped with a golden spire finial and koi pool.'],
  ['Frostbite Viking Longhouse', 'viking_longhouse', 'Longhouse', 'Snowy', 'Hard', 'Large', 'Spruce', 'spruce_deepslate', { styleKey: 'viking', w: 14, d: 8 }, 'Timber-ribbed Nordic feast hall with dragon prows and central campfire hearth.'],
  ['Jettied Tudor Townhouse', 'townhouse', 'Townhouse', 'Plains', 'Medium', 'Medium', 'Dark Oak', 'darkoak_bricks', { styleKey: 'tudor', w: 8, d: 7, jettied: true }, 'Classic overhanging medieval townhouse with stone base and upper timber frame.'],
  ['Sunlit Desert Courtyard Riad', 'desert_courtyard', 'Sandstone', 'Desert', 'Hard', 'Large', 'Sandstone', 'birch_sandstone', { styleKey: 'desert', w: 11 }, 'Enclosed Moorish sandstone villa centered on a cooling oasis fountain.'],
  ['Ironhold Four-Turret Keep', 'castle_keep', 'Castle', 'Mountains', 'Master', 'Monumental', 'Stone Bricks', 'darkoak_bricks', { styleKey: 'tudor', w: 10 }, 'Fortified medieval keep flanked by four cylindrical corner turrets and spires.'],
];

// === 5. CAVE HOUSES & SECRET BUNKERS (6 strict 1-of-1 archetypes) ===
const UNDERGROUND_ENTRIES: RawEntry[] = [
  ['Mountain Arch Oak Cave House', 'cave_arch_house', 'Cave House', 'Mountains', 'Medium', 'Large', 'Stone & Oak', 'original', { styleKey: 'oak_cave', w: 13, d: 9, waterfall: true }, 'Iconic arched timber-and-glass cave house carved into a mossy mountain cliff with cascading side waterfall.'],
  ['Two-Story Lush Cliff Cave House', 'lush_cliff_cave_house', 'Cave House', 'Lush Caves', 'Hard', 'Large', 'Moss & Oak', 'original', { styleKey: 'lush_cave', w: 13, d: 9 }, 'Two-floor cliffside cave dwelling with ground cave porch, upper panoramic rock-eye window, and lookout balcony.'],
  ['Ravine Hanging Twin-Bay Cave House', 'canyon_cave_house', 'Cave House', 'Mountains', 'Hard', 'Large', 'Deepslate & Spruce', 'spruce_deepslate', { styleKey: 'spruce_cave', w: 15, d: 9 }, 'Twin arched deepslate cave bays joined across a flooded ravine by a chain-hung timber cliffwalk.'],
  ['Amethyst Geode Sanctum', 'geode_sanctum', 'Geode', 'Lush Caves', 'Hard', 'Large', 'Amethyst', 'original', { styleKey: 'geode', w: 10, r: 5 }, 'Glowing subterranean crystal cutaway built around a calm sea-lantern pool.'],
  ['Redstone Piston Blast Bunker', 'piston_bunker', 'Bunker', 'Mountains', 'Hard', 'Medium', 'Deepslate', 'spruce_deepslate', { styleKey: 'bunker', w: 10, d: 8 }, 'Secret bunker featuring an exposed 2x2 sticky-piston door and repeater line.'],
  ['Vault-7 Fallout Shelter', 'vault_bunker', 'Vault', 'Plains', 'Medium', 'Medium', 'Concrete', 'spruce_deepslate', { styleKey: 'bunker', w: 9, d: 8 }, 'Subterranean survival vault with hydroponic wheat strip and airlock door.'],
];

// === 6. FARMS & FUNCTIONAL REDSTONE BUILDS (5 strict 1-of-1 archetypes) ===
const FARM_ENTRIES: RawEntry[] = [
  ['Automated Glass Crop Tower', 'crop_tower', 'Auto Farm', 'Plains', 'Medium', 'Large', 'Glass', 'original', { styleKey: 'rustic_farm', w: 8, d: 8, tiers: 3 }, 'Three-tier vertical greenhouse farm with central irrigation and hopper chest bay.'],
  ['Classic Red Gambrel Barn', 'animal_barn', 'Barn', 'Plains', 'Medium', 'Large', 'Terracotta', 'darkoak_bricks', { styleKey: 'rustic_farm', w: 9, d: 8 }, 'Iconic red-walled animal barn with hay loft, gambrel roof, and fenced paddock.'],
  ['Villager Trading Hall Arcade', 'trading_hall', 'Trading Hall', 'Plains', 'Medium', 'Large', 'Oak', 'original', { styleKey: 'rustic_farm', w: 10, d: 6 }, 'Organized multi-stall market hall with dedicated beds, barrels, and workstations.'],
  ['Elevated Iron Golem Farm', 'iron_farm', 'Iron Farm', 'Plains', 'Hard', 'Large', 'Stone Bricks', 'spruce_deepslate', { styleKey: 'redstone_lab', w: 9, d: 9 }, 'High-efficiency spawning platform with lava kill corner and hopper chest stack.'],
  ['Grand Enchanting Spire', 'enchanting_tower', 'Enchanting', 'Forest', 'Medium', 'Medium', 'Stone Bricks', 'spruce_deepslate', { styleKey: 'rustic_farm', r: 4, towerH: 7, wallMat: 'stone_bricks', lightMat: 'soul_lantern', carpetMat: 'carpet_blue' }, 'Round wizard tower containing the exact 15-bookshelf level-30 enchanting ring.'],
];

// === 7. EXTERIOR & INTERIOR DECORATIONS (6 strict 1-of-1 archetypes) ===
const DECOR_ENTRIES: RawEntry[] = [
  ['Grand Tiered Plaza Fountain', 'fountain', 'Fountain', 'Plains', 'Easy', 'Medium', 'Quartz', 'original', { styleKey: 'plaza', r: 4 }, 'Symmetric quartz town-square fountain crowned by glowing sea lanterns and posts.'],
  ['Arched Covered Timber Bridge', 'covered_bridge', 'Bridge', 'Forest', 'Medium', 'Large', 'Oak', 'original', { styleKey: 'plaza', len: 13 }, 'Scenic arched river bridge framed by roofed timber trusses and lantern hangs.'],
  ['Hexagonal Medieval Gazebo', 'gazebo', 'Gazebo', 'Cherry Grove', 'Easy', 'Medium', 'Spruce', 'cherry_quartz', { styleKey: 'plaza', r: 4 }, 'Open-air garden gazebo with conical roof, hanging chain lantern, and seating.'],
  ['Woodland Campfire Circle', 'campfire_circle', 'Campfire', 'Taiga', 'Easy', 'Compact', 'Spruce', 'spruce_deepslate', { styleKey: 'plaza' }, 'Cozy log-bench campsite surrounded by evergreens, barrels, and camp lantern.'],
  ['Cozy Hearth Living Room', 'interior_diorama', 'Living Room', 'Plains', 'Easy', 'Compact', 'Oak', 'original', { styleKey: 'interior', roomType: 'living' }, 'Cutaway living room layout with brick fireplace, plush rug, chairs, and shelves.'],
  ['Harbor Pier & Lighthouse', 'lighthouse', 'Lighthouse', 'Ocean', 'Hard', 'Large', 'Terracotta', 'original', { styleKey: 'plaza', towerColor: 'red_terracotta', towerTrim: 'white_concrete', pierLen: 6, segH: 4 }, 'Classic red-and-white coastal beacon paired with an extended wooden boat pier.'],
];

const RAW_BLUEPRINTS: BlueprintMeta[] = [
  ...expand('starter', STARTER_ENTRIES, 1),
  ...expand('cottages', COTTAGE_ENTRIES, 8),
  ...expand('modern', MODERN_ENTRIES, 14),
  ...expand('medieval', MEDIEVAL_ENTRIES, 21),
  ...expand('underground', UNDERGROUND_ENTRIES, 26),
  ...expand('farms', FARM_ENTRIES, 32),
  ...expand('decor', DECOR_ENTRIES, 37),
  ...buildExpansionBlueprints(43),
  ...buildCuratedBlueprints(59),
  ...buildPack1Blueprints(75),
  ...buildPack2Blueprints(88),
  ...buildPack3Blueprints(101),
  ...buildPack4Blueprints(114),
  ...buildBrictora1Blueprints(127),
  ...buildBrictora2Blueprints(142),
  ...buildBrictora3Blueprints(157),
];

// Guarantee clean sequential 1..N indexing across the strict 1-of-1 catalog
export const ALL_BLUEPRINTS: BlueprintMeta[] = RAW_BLUEPRINTS.map((bp, i) => ({
  ...bp,
  index: i + 1,
}));

export const CATEGORIES: CategoryInfo[] = BASE_CATEGORIES.map((cat) => ({
  ...cat,
  count:
    cat.id === 'all'
      ? ALL_BLUEPRINTS.length
      : ALL_BLUEPRINTS.filter((b) => b.category === cat.id).length,
}));

const BASE_FILTER_STYLES = [
  'All',
  'Canal Row',
  'Terraced Row',
  'Bridge Villas',
  'Courtyard Compound',
  'Canopy Village',
  'Japanese Compound',
  'Skybridge Duplex',
  'Survival Cloister',
  'Survival Mansion',
  'Cantilever Villa',
  'Botanical Manor',
  'Nordic A-Frame',
  'Shogun Villa',
  'Cliff Villa',
  'Copper Manor',
  'French Château',
  'Victorian Gothic',
  'Cantilever Palace',
  'Samurai Castle',
  'Oasis Palace',
  'Alpine Ski Lodge',
  'Neoclassical Villa',
  'Brutalist Atrium',
  'Tudor Estate',
  'Amalfi Cliff Estate',
  'Nordic Fortress',
  'Baroque Palace',
  'Cloud Citadel',
  'Gothic Cathedral',
  'Clocktower Plaza',
  'Coastal Lighthouse',
  'Harbor Wharf',
  'Galleon Ship',
  'Arcane Academy',
  'Dwarven Gatehouse',
  'Pagoda Complex',
  'Aqueduct Town',
  'Colosseum Arena',
  'Steampunk Airship',
  'Desert Bazaar',
  'Cliff Monastery',
  'Witch Cottage',
  'Glasshouse Cottage',
  'Hobbit Burrow',
  'Mushroom Manor',
  'Stilt Boathouse',
  'Elven Spire',
  'Artisan Bakery',
  'Cliff Hermitage',
  'Windmill Cottage',
  'Overgrown Manor',
  'Nordic Longhouse',
  'Cherry Teahouse',
  'River Twin-Cottage',
  'Lush Sinkhole',
  'Amethyst Geode',
  'Vault Bunker',
  'Dwarf Forge',
  'Atlantis Dome',
  'Storage Rotunda',
  'Trading Cathedral',
  'Waterwheel Tower',
  'Greenhouse Dome',
  'Iron Foundry',
  'Arcane Orrery',
  'Dragon Bridge',
  'Royal Throne Hall',
  '2-Color Mansion',
  'Cave House',
  'Waterfall Cave',
  'Cave Fortress',
  'Ice Cave',
  'Treehouse',
  'Sky Island',
  'Alpine Chalet',
  'Mediterranean',
  'Ryokan Onsen',
  'Waterwheel Mill',
  'Windmill',
  'Underwater Dome',
  'Observatory',
  'Cliff Shrine',
  'Canal House',
  'Cabin',
  'A-Frame',
  'Mushroom',
  'Hobbit',
  'Witch Hut',
  'Pagoda',
  'Longhouse',
  'Castle',
  'Bunker',
  'Geode',
  'Auto Farm',
  'Bridge',
];

export const FILTER_STYLES: string[] = Array.from(
  new Set([...BASE_FILTER_STYLES, ...ALL_BLUEPRINTS.map((b) => b.style)]),
);

export const FILTER_BIOMES: (BiomeType | 'All')[] = [
  'All',
  'Plains',
  'Taiga',
  'Forest',
  'Cherry Grove',
  'Desert',
  'Mountains',
  'Swamp',
  'Lush Caves',
  'Ocean',
  'Snowy',
];

export const FILTER_SIZES: (BuildSize | 'All')[] = ['All', 'Compact', 'Medium', 'Large', 'Monumental'];
export const FILTER_DIFFICULTIES: (Difficulty | 'All')[] = ['All', 'Easy', 'Medium', 'Hard', 'Master'];
