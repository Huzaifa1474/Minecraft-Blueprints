import { BiomeType, CategoryId } from './types';
import { createRng } from './builder';

export type EnvGroup =
  | 'Meadows'
  | 'Mountains'
  | 'Forests'
  | 'Water'
  | 'Caves & Deserts'
  | 'Fantasy & Estate';

export interface EnvironmentPreset {
  id: string;
  name: string;
  group: EnvGroup;
  subtitle: string;
  skyColor: string;
  fogColor: string;
  sunColor: string;
  swatches: [string, string, string];
  terrain: {
    ground: string;
    subGround: string;
    rock: string;
    rockAlt: string;
    water?: string;
    path?: string;
    leaf: string;
    trunk: string;
    flower?: string;
    light?: string;
    mode:
      | 'meadow'
      | 'mountains'
      | 'forest'
      | 'water_shore'
      | 'canal'
      | 'cavern'
      | 'desert'
      | 'badlands'
      | 'estate'
      | 'sky_islands'
      | 'swamp'
      | 'glacier'
      | 'nether'
      | 'farm'
      | 'village';
    mountainHeight?: number;
    treeCount?: number;
    waterfall?: boolean;
    snowCap?: boolean;
    mushrooms?: boolean;
    crystals?: boolean;
  };
}

export interface EnvVoxel {
  x: number;
  y: number;
  z: number;
  blockId: string;
}

export const ENVIRONMENT_PRESETS: EnvironmentPreset[] = [
  // === MEADOWS & GRASSLANDS (6) ===
  {
    id: 'plains_meadow',
    name: 'Rolling Plains Meadow',
    group: 'Meadows',
    subtitle: 'Gentle green hills, oak trees & poppies',
    skyColor: '#090B0E',
    fogColor: '#090B0E',
    sunColor: '#FFFBEB',
    swatches: ['#5D9B3F', '#6A5335', '#D63E3E'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'stone', rockAlt: 'cobblestone', path: 'gravel', leaf: 'oak_leaves', trunk: 'oak_log', flower: 'flower_red', light: 'lantern', mode: 'meadow', mountainHeight: 4, treeCount: 7 },
  },
  {
    id: 'wildflower_valley',
    name: 'Wildflower Birch Valley',
    group: 'Meadows',
    subtitle: 'Blooming meadow hills & white birch groves',
    skyColor: '#0A0B0F',
    fogColor: '#0A0B0F',
    sunColor: '#FFFBEB',
    swatches: ['#649E3E', '#DCD8CE', '#3B82F6'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'andesite', rockAlt: 'stone', path: 'gravel', leaf: 'azalea_leaves', trunk: 'birch_log', flower: 'flower_blue', light: 'lantern', mode: 'meadow', mountainHeight: 5, treeCount: 9 },
  },
  {
    id: 'sunflower_hills',
    name: 'Golden Sunflower Hills',
    group: 'Meadows',
    subtitle: 'Sunlit golden blooms & rustic fence lines',
    skyColor: '#0C0A08',
    fogColor: '#0C0A08',
    sunColor: '#FEF3C7',
    swatches: ['#6E9A48', '#EAB308', '#B08955'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'cobblestone', rockAlt: 'stone', path: 'gravel', leaf: 'oak_leaves', trunk: 'oak_log', flower: 'flower_gold', light: 'lantern', mode: 'meadow', mountainHeight: 6, treeCount: 6 },
  },
  {
    id: 'village_lane',
    name: 'Cobblestone Village Lane',
    group: 'Meadows',
    subtitle: 'Stone avenue, street lanterns & hedges',
    skyColor: '#0A0A0D',
    fogColor: '#0A0A0D',
    sunColor: '#FFFBEB',
    swatches: ['#7A7A7A', '#5D9B3F', '#F59E0B'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'stone_bricks', rockAlt: 'cobblestone', path: 'cobblestone', leaf: 'oak_leaves', trunk: 'oak_log', flower: 'flower_gold', light: 'lantern', mode: 'village', treeCount: 5 },
  },
  {
    id: 'wheat_farmstead',
    name: 'Pastoral Wheat Fields',
    group: 'Meadows',
    subtitle: 'Irrigated golden crops & hay bale stacks',
    skyColor: '#0B0A08',
    fogColor: '#0B0A08',
    sunColor: '#FEF3C7',
    swatches: ['#C8A534', '#533822', '#6E9A48'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'cobblestone', rockAlt: 'stone', water: 'water', path: 'gravel', leaf: 'oak_leaves', trunk: 'oak_log', light: 'lantern', mode: 'farm', treeCount: 4 },
  },
  {
    id: 'orchard_grove',
    name: 'Sunlit Orchard Grove',
    group: 'Meadows',
    subtitle: 'Neat orchard trees & mossy stone borders',
    skyColor: '#090B09',
    fogColor: '#090B09',
    sunColor: '#FFFBEB',
    swatches: ['#4B7F2C', '#6E7B63', '#D63E3E'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'mossy_cobblestone', rockAlt: 'stone_bricks', path: 'gravel', leaf: 'oak_leaves', trunk: 'oak_log', flower: 'flower_red', light: 'lantern', mode: 'forest', treeCount: 12 },
  },

  // === MOUNTAINS & CLIFFS (6) ===
  {
    id: 'alpine_peaks',
    name: 'Jagged Alpine Peaks',
    group: 'Mountains',
    subtitle: 'Towering stone & snow peaks framing the back',
    skyColor: '#080A0E',
    fogColor: '#080A0E',
    sunColor: '#F8FAFC',
    swatches: ['#828282', '#E8F0F4', '#395A3A'],
    terrain: { ground: 'grass_block', subGround: 'stone', rock: 'stone', rockAlt: 'andesite', leaf: 'spruce_leaves', trunk: 'spruce_log', mode: 'mountains', mountainHeight: 15, treeCount: 8, snowCap: true },
  },
  {
    id: 'snowy_matterhorn',
    name: 'Snowcap Winter Ridge',
    group: 'Mountains',
    subtitle: 'Deep snowdrifts, frosted pines & crags',
    skyColor: '#090C12',
    fogColor: '#090C12',
    sunColor: '#E0F2FE',
    swatches: ['#E8F0F4', '#395A3A', '#646A63'],
    terrain: { ground: 'snow_block', subGround: 'stone', rock: 'stone', rockAlt: 'cobbled_deepslate', leaf: 'spruce_leaves', trunk: 'spruce_log', light: 'lantern', mode: 'mountains', mountainHeight: 14, treeCount: 10, snowCap: true },
  },
  {
    id: 'waterfall_gorge',
    name: 'Waterfall Cliff Gorge',
    group: 'Mountains',
    subtitle: 'Cascading twin waterfalls & mossy rock walls',
    skyColor: '#070B0E',
    fogColor: '#070B0E',
    sunColor: '#FFFBEB',
    swatches: ['#2E78D4', '#6E7B63', '#828282'],
    terrain: { ground: 'grass_block', subGround: 'stone', rock: 'stone', rockAlt: 'mossy_cobblestone', water: 'water', leaf: 'azalea_leaves', trunk: 'oak_log', mode: 'mountains', mountainHeight: 13, treeCount: 7, waterfall: true },
  },
  {
    id: 'highland_crags',
    name: 'Highland Mossy Crags',
    group: 'Mountains',
    subtitle: 'Tuff & cobble ridges with evergreen pines',
    skyColor: '#090B0A',
    fogColor: '#090B0A',
    sunColor: '#FFFBEB',
    swatches: ['#646A63', '#5A7B35', '#395A3A'],
    terrain: { ground: 'moss_block', subGround: 'stone', rock: 'tuff_bricks', rockAlt: 'cobblestone', leaf: 'spruce_leaves', trunk: 'spruce_log', mode: 'mountains', mountainHeight: 11, treeCount: 9 },
  },
  {
    id: 'emerald_terraces',
    name: 'Misty Jade Terraces',
    group: 'Mountains',
    subtitle: 'Stepped green hillsides & bamboo clusters',
    skyColor: '#070C0A',
    fogColor: '#070C0A',
    sunColor: '#ECFDF5',
    swatches: ['#5A7B35', '#808E3A', '#78AD52'],
    terrain: { ground: 'moss_block', subGround: 'dirt', rock: 'mossy_cobblestone', rockAlt: 'stone', leaf: 'azalea_leaves', trunk: 'bamboo_block', mode: 'mountains', mountainHeight: 10, treeCount: 11 },
  },
  {
    id: 'volcanic_caldera',
    name: 'Obsidian Basalt Caldera',
    group: 'Mountains',
    subtitle: 'Dark volcanic spires & glowing magma veins',
    skyColor: '#0D0808',
    fogColor: '#0D0808',
    sunColor: '#FDBA74',
    swatches: ['#302B33', '#F97316', '#525257'],
    terrain: { ground: 'cobbled_deepslate', subGround: 'blackstone_bricks', rock: 'basalt_pillar', rockAlt: 'blackstone_bricks', water: 'lava', leaf: 'spruce_leaves', trunk: 'basalt_pillar', mode: 'mountains', mountainHeight: 14, treeCount: 0, waterfall: true },
  },

  // === FORESTS & GROVES (5) ===
  {
    id: 'oak_woodland',
    name: 'Ancient Oak Woodland',
    group: 'Forests',
    subtitle: 'Dense oak canopy, mossy rocks & ferns',
    skyColor: '#080B08',
    fogColor: '#080B08',
    sunColor: '#FFFBEB',
    swatches: ['#4B7F2C', '#6A5335', '#5D9B3F'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'mossy_cobblestone', rockAlt: 'cobblestone', leaf: 'oak_leaves', trunk: 'oak_log', flower: 'flower_red', mode: 'forest', treeCount: 16 },
  },
  {
    id: 'taiga_pines',
    name: 'Deep Taiga Spruce Forest',
    group: 'Forests',
    subtitle: 'Towering Nordic pines & lantern trail',
    skyColor: '#070A0B',
    fogColor: '#070A0B',
    sunColor: '#F1F5F9',
    swatches: ['#395A3A', '#3E2B19', '#4D4D52'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'cobbled_deepslate', rockAlt: 'stone', leaf: 'spruce_leaves', trunk: 'spruce_log', light: 'lantern', mode: 'forest', treeCount: 18 },
  },
  {
    id: 'sakura_grove',
    name: 'Sakura Cherry Blossom Grove',
    group: 'Forests',
    subtitle: 'Pink blossom canopy & serene stone lanterns',
    skyColor: '#0D090C',
    fogColor: '#0D090C',
    sunColor: '#FFF1F2',
    swatches: ['#E8A7BE', '#3C272E', '#6E9A48'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'diorite', rockAlt: 'stone_bricks', path: 'diorite', leaf: 'cherry_leaves', trunk: 'cherry_log', flower: 'flower_red', light: 'lantern', mode: 'forest', treeCount: 14 },
  },
  {
    id: 'autumn_woods',
    name: 'Birch & Amber Woods',
    group: 'Forests',
    subtitle: 'Bright birch trunks & warm golden undergrowth',
    skyColor: '#0B0A08',
    fogColor: '#0B0A08',
    sunColor: '#FEF3C7',
    swatches: ['#DCD8CE', '#EAB308', '#A95C34'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'granite', rockAlt: 'cobblestone', leaf: 'oak_leaves', trunk: 'birch_log', flower: 'flower_gold', mode: 'forest', treeCount: 15 },
  },
  {
    id: 'dark_oak_glade',
    name: 'Enchanted Mushroom Glade',
    group: 'Forests',
    subtitle: 'Dark forest oaks & giant red/brown mushrooms',
    skyColor: '#09080C',
    fogColor: '#09080C',
    sunColor: '#EDE9FE',
    swatches: ['#382B1B', '#C62B2B', '#5A7B35'],
    terrain: { ground: 'moss_block', subGround: 'dirt', rock: 'mossy_cobblestone', rockAlt: 'stone', leaf: 'spruce_leaves', trunk: 'dark_oak_log', light: 'soul_lantern', mode: 'forest', treeCount: 11, mushrooms: true },
  },

  // === WATER, RIVERS & COASTS (5) ===
  {
    id: 'coral_lagoon',
    name: 'Turquoise Coral Lagoon',
    group: 'Water',
    subtitle: 'Warm sand atoll surrounded by glowing blue bay',
    skyColor: '#070B0F',
    fogColor: '#070B0F',
    sunColor: '#FFFBEB',
    swatches: ['#2E78D4', '#DCD29E', '#5DA699'],
    terrain: { ground: 'sand', subGround: 'sandstone', rock: 'prismarine_bricks', rockAlt: 'sandstone', water: 'water', leaf: 'azalea_leaves', trunk: 'oak_log', light: 'sea_lantern', mode: 'water_shore', treeCount: 5 },
  },
  {
    id: 'lakeside_shore',
    name: 'Lakeside Birch Shore',
    group: 'Water',
    subtitle: 'Calm lily-pad lake, reeds & lakeside trees',
    skyColor: '#070A0D',
    fogColor: '#070A0D',
    sunColor: '#FFFBEB',
    swatches: ['#2E78D4', '#6E9A48', '#DCD8CE'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'cobblestone', rockAlt: 'gravel', water: 'water', leaf: 'oak_leaves', trunk: 'birch_log', mode: 'water_shore', treeCount: 7 },
  },
  {
    id: 'river_bend',
    name: 'Winding River Valley',
    group: 'Water',
    subtitle: 'Stone riverbank & mossy stepping stones',
    skyColor: '#080B0D',
    fogColor: '#080B0D',
    sunColor: '#FFFBEB',
    swatches: ['#2E78D4', '#7D7D7D', '#5D9B3F'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'mossy_cobblestone', rockAlt: 'cobblestone', water: 'water', leaf: 'oak_leaves', trunk: 'oak_log', mode: 'water_shore', treeCount: 8 },
  },
  {
    id: 'ocean_cliffs',
    name: 'Dramatic Sea Cliffs',
    group: 'Water',
    subtitle: 'Craggy stone bluffs over deep coastal waters',
    skyColor: '#07090D',
    fogColor: '#07090D',
    sunColor: '#E0F2FE',
    swatches: ['#2E78D4', '#7A7A7A', '#395A3A'],
    terrain: { ground: 'stone', subGround: 'cobbled_deepslate', rock: 'stone_bricks', rockAlt: 'stone', water: 'water', leaf: 'spruce_leaves', trunk: 'spruce_log', mode: 'water_shore', treeCount: 4 },
  },
  {
    id: 'canal_waterways',
    name: 'Venetian Stone Canals',
    group: 'Water',
    subtitle: 'Stone-brick quays, lantern posts & waterways',
    skyColor: '#090A0D',
    fogColor: '#090A0D',
    sunColor: '#FFFBEB',
    swatches: ['#7A7A7A', '#2E78D4', '#F59E0B'],
    terrain: { ground: 'stone_bricks', subGround: 'stone', rock: 'quartz_block', rockAlt: 'stone_bricks', water: 'water', leaf: 'azalea_leaves', trunk: 'oak_log', light: 'lantern', mode: 'canal', treeCount: 4 },
  },

  // === CAVES, CANYONS & DESERTS (5) ===
  {
    id: 'lush_cavern',
    name: 'Lush Azalea Cave Hollow',
    group: 'Caves & Deserts',
    subtitle: 'Mossy cave walls, glowing shroomlights & pool',
    skyColor: '#060A08',
    fogColor: '#060A08',
    sunColor: '#D1FAE5',
    swatches: ['#5A7B35', '#646A63', '#F29A49'],
    terrain: { ground: 'moss_block', subGround: 'tuff_bricks', rock: 'tuff_bricks', rockAlt: 'mossy_cobblestone', water: 'water', leaf: 'azalea_leaves', trunk: 'oak_log', light: 'glowstone', mode: 'cavern', mountainHeight: 13 },
  },
  {
    id: 'amethyst_hollow',
    name: 'Amethyst Crystal Cavern',
    group: 'Caves & Deserts',
    subtitle: 'Obsidian cavern walls & glowing purple crystals',
    skyColor: '#0A070F',
    fogColor: '#0A070F',
    sunColor: '#E9D5FF',
    swatches: ['#8A5DC4', '#241838', '#38BDF8'],
    terrain: { ground: 'deepslate_tiles', subGround: 'obsidian', rock: 'cobbled_deepslate', rockAlt: 'obsidian', water: 'water', leaf: 'azalea_leaves', trunk: 'basalt_pillar', light: 'soul_lantern', mode: 'cavern', mountainHeight: 12, crystals: true },
  },
  {
    id: 'badlands_mesas',
    name: 'Red Badlands Canyon Mesas',
    group: 'Caves & Deserts',
    subtitle: 'Striped terracotta & red sandstone cliffs',
    skyColor: '#0E0907',
    fogColor: '#0E0907',
    sunColor: '#FED7AA',
    swatches: ['#B46121', '#9A6046', '#DECFA0'],
    terrain: { ground: 'red_sandstone', subGround: 'terracotta', rock: 'terracotta', rockAlt: 'red_terracotta', leaf: 'oak_leaves', trunk: 'oak_log', mode: 'badlands', mountainHeight: 12 },
  },
  {
    id: 'sahara_dunes',
    name: 'Golden Sahara Sand Dunes',
    group: 'Caves & Deserts',
    subtitle: 'Sweeping sandstone ridges & desert monoliths',
    skyColor: '#0D0B08',
    fogColor: '#0D0B08',
    sunColor: '#FEF3C7',
    swatches: ['#DCD29E', '#DECFA0', '#B46121'],
    terrain: { ground: 'sand', subGround: 'sandstone', rock: 'sandstone', rockAlt: 'cut_sandstone', leaf: 'azalea_leaves', trunk: 'oak_log', mode: 'desert', mountainHeight: 7 },
  },
  {
    id: 'desert_oasis',
    name: 'Desert Palm Oasis Pool',
    group: 'Caves & Deserts',
    subtitle: 'Shimmering oasis lagoon ringed by palm palms',
    skyColor: '#0C0B08',
    fogColor: '#0C0B08',
    sunColor: '#FEF3C7',
    swatches: ['#2E78D4', '#DCD29E', '#5D9B3F'],
    terrain: { ground: 'sand', subGround: 'sandstone', rock: 'cut_sandstone', rockAlt: 'sandstone', water: 'water', leaf: 'azalea_leaves', trunk: 'oak_log', light: 'lantern', mode: 'water_shore', treeCount: 8 },
  },

  // === FANTASY & ESTATE GROUNDS (5) ===
  {
    id: 'royal_gardens',
    name: 'Royal Mansion Estate Grounds',
    group: 'Fantasy & Estate',
    subtitle: 'Symmetrical hedges, quartz drive & pools',
    skyColor: '#09090B',
    fogColor: '#09090B',
    sunColor: '#FFFBEB',
    swatches: ['#EDE9E2', '#4B7F2C', '#2E78D4'],
    terrain: { ground: 'grass_block', subGround: 'dirt', rock: 'quartz_block', rockAlt: 'deepslate_tiles', water: 'water', path: 'quartz_block', leaf: 'oak_leaves', trunk: 'oak_log', light: 'lantern', mode: 'estate', treeCount: 6 },
  },
  {
    id: 'sky_islands',
    name: 'Floating Sky Archipelago',
    group: 'Fantasy & Estate',
    subtitle: 'Drifting rocky mini-islands & soft voxel clouds',
    skyColor: '#080B10',
    fogColor: '#080B10',
    sunColor: '#F0F9FF',
    swatches: ['#E8F0F4', '#6E9A48', '#828282'],
    terrain: { ground: 'grass_block', subGround: 'stone', rock: 'stone', rockAlt: 'cobblestone', leaf: 'oak_leaves', trunk: 'oak_log', mode: 'sky_islands' },
  },
  {
    id: 'swamp_bayou',
    name: 'Misty Cypress Bayou',
    group: 'Fantasy & Estate',
    subtitle: 'Shallow lily-pad waters & glowing soul posts',
    skyColor: '#070A09',
    fogColor: '#070A09',
    sunColor: '#CCFBF1',
    swatches: ['#3D7D35', '#2E78D4', '#38BDF8'],
    terrain: { ground: 'moss_block', subGround: 'dirt', rock: 'mossy_cobblestone', rockAlt: 'tuff_bricks', water: 'water', leaf: 'spruce_leaves', trunk: 'dark_oak_log', light: 'soul_lantern', mode: 'swamp', treeCount: 10 },
  },
  {
    id: 'frozen_glacier',
    name: 'Frozen Ice-Spike Tundra',
    group: 'Fantasy & Estate',
    subtitle: 'Sculpted cyan ice spires & arctic snowdrifts',
    skyColor: '#070B11',
    fogColor: '#070B11',
    sunColor: '#E0F2FE',
    swatches: ['#38BDF8', '#E8F0F4', '#9BD5E8'],
    terrain: { ground: 'snow_block', subGround: 'stone', rock: 'cyan_glass', rockAlt: 'snow_block', leaf: 'spruce_leaves', trunk: 'spruce_log', light: 'soul_lantern', mode: 'glacier', mountainHeight: 14 },
  },
  {
    id: 'nether_wastes',
    name: 'Crimson Blackstone Wastes',
    group: 'Fantasy & Estate',
    subtitle: 'Polished blackstone crags, lava moat & crimson',
    skyColor: '#100709',
    fogColor: '#100709',
    sunColor: '#FECACA',
    swatches: ['#302B33', '#6F3648', '#F97316'],
    terrain: { ground: 'blackstone_bricks', subGround: 'obsidian', rock: 'basalt_pillar', rockAlt: 'nether_bricks', water: 'lava', leaf: 'crimson_planks', trunk: 'crimson_stem', light: 'soul_lantern', mode: 'nether', mountainHeight: 12 },
  },
];

export const ENV_GROUPS: EnvGroup[] = [
  'Meadows',
  'Mountains',
  'Forests',
  'Water',
  'Caves & Deserts',
  'Fantasy & Estate',
];

export function getEnvironmentPreset(id: string): EnvironmentPreset | undefined {
  return ENVIRONMENT_PRESETS.find((e) => e.id === id);
}

/**
 * Automatically selects the richest matching 3D surrounding environment for any build!
 */
export function pickAutoEnvironment(biome: BiomeType, category: CategoryId, style: string): string {
  const s = style.toLowerCase();
  if (s.includes('mansion') || s.includes('villa') || s.includes('manor')) {
    if (biome === 'Desert' || biome === 'Savanna') return 'desert_oasis';
    if (biome === 'Snowy' || biome === 'Taiga') return 'snowy_matterhorn';
    if (biome === 'Cherry Grove') return 'sakura_grove';
    if (biome === 'Ocean') return 'coral_lagoon';
    return 'royal_gardens';
  }
  if (s.includes('floating') || s.includes('sky')) return 'sky_islands';
  if (s.includes('canal') || s.includes('venice')) return 'canal_waterways';
  if (s.includes('underwater') || s.includes('atlantean')) return 'coral_lagoon';
  if (s.includes('ice')) return 'frozen_glacier';
  if (s.includes('windmill') || s.includes('barn') || category === 'farms') return 'wheat_farmstead';
  if (s.includes('waterwheel')) return 'river_bend';
  if (s.includes('geode')) return 'amethyst_hollow';
  if (s.includes('cave')) {
    if (biome === 'Lush Caves' || biome === 'Jungle') return 'lush_cavern';
    if (biome === 'Badlands' || biome === 'Desert') return 'badlands_mesas';
    if (biome === 'Snowy') return 'snowy_matterhorn';
    if (biome === 'Cherry Grove') return 'sakura_grove';
    return 'waterfall_gorge';
  }

  switch (biome) {
    case 'Cherry Grove': return 'sakura_grove';
    case 'Mountains': return 'alpine_peaks';
    case 'Snowy': return 'snowy_matterhorn';
    case 'Taiga': return 'taiga_pines';
    case 'Desert': return 'sahara_dunes';
    case 'Badlands': return 'badlands_mesas';
    case 'Swamp': return 'swamp_bayou';
    case 'Ocean': return 'coral_lagoon';
    case 'Lush Caves': return 'lush_cavern';
    case 'Dark Forest': return 'dark_oak_glade';
    case 'Jungle': return 'emerald_terraces';
    case 'Nether': return 'nether_wastes';
    case 'Savanna': return 'sunflower_hills';
    case 'Forest': return 'oak_woodland';
    default: return 'plains_meadow';
  }
}

/**
 * Procedurally generates a crisp, lightweight surrounding 3D voxel landscape
 * wrapped cleanly outside the house's bounding footprint (`bw x bd`).
 * Centered around `(0, 0, 0)` to align seamlessly with `Viewport3D`'s centered build!
 */
export function generateEnvironmentVoxels(
  preset: EnvironmentPreset,
  bw: number,
  bd: number,
  seed: number,
): EnvVoxel[] {
  const rng = createRng(seed * 31 + preset.id.length * 997);
  const map = new Map<string, EnvVoxel>();
  const set = (x: number, y: number, z: number, blockId: string) => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    map.set(`${rx},${ry},${rz}`, { x: rx, y: ry, z: rz, blockId });
  };

  const halfW = Math.ceil(bw / 2);
  const halfD = Math.ceil(bd / 2);
  const margin = 11;
  const maxX = Math.min(24, halfW + margin);
  const maxZ = Math.min(24, halfD + margin);

  // Exclusion zone strictly around the build so environment never clips the house!
  const isInsideLot = (x: number, z: number, pad = 0) =>
    x >= -halfW - pad && x <= halfW + pad && z >= -halfD - pad && z <= halfD + pad;

  const { terrain } = preset;

  const addTree = (tx: number, ty: number, tz: number, style: 'oak' | 'spruce' | 'palm' | 'mushroom' = 'oak') => {
    if (isInsideLot(tx, tz, 2)) return;
    if (style === 'mushroom') {
      for (let i = 1; i <= 4; i++) set(tx, ty + i, tz, 'mushroom_stem');
      const cap = rng.chance(0.55) ? 'mushroom_red' : 'mushroom_brown';
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) + Math.abs(dz) <= 3) set(tx + dx, ty + 5, tz + dz, cap);
          if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) set(tx + dx, ty + 6, tz + dz, cap);
        }
      }
      return;
    }
    const h = rng.int(4, 6);
    for (let i = 1; i <= h; i++) set(tx, ty + i, tz, terrain.trunk);
    if (style === 'spruce') {
      for (let tier = 0; tier < 3; tier++) {
        const r = 2 - tier * 0.6;
        const y = ty + h - 2 + tier * 2;
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            if (dx * dx + dz * dz <= r * r + 0.3) set(tx + dx, y, tz + dz, terrain.leaf);
          }
        }
      }
      set(tx, ty + h + 2, tz, terrain.leaf);
    } else if (style === 'palm') {
      for (const [dx, dz] of [[1, 0], [2, 0], [-1, 0], [-2, 0], [0, 1], [0, 2], [0, -1], [0, -2]]) {
        set(tx + dx, ty + h + (Math.abs(dx) + Math.abs(dz) === 1 ? 1 : 0), tz + dz, terrain.leaf);
      }
      set(tx, ty + h + 1, tz, terrain.leaf);
    } else {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          set(tx + dx, ty + h, tz + dz, terrain.leaf);
          if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) set(tx + dx, ty + h + 1, tz + dz, terrain.leaf);
        }
      }
    }
  };

  // === SPECIAL MODE: FLOATING SKY ISLANDS ARCHIPELAGO ===
  if (terrain.mode === 'sky_islands') {
    // Tapered stone island underside beneath the build
    for (let y = -1; y >= -5; y--) {
      const shrink = Math.abs(y);
      for (let x = -halfW + shrink; x <= halfW - shrink; x++) {
        for (let z = -halfD + shrink; z <= halfD - shrink; z++) {
          if (Math.abs(x) === halfW - shrink || Math.abs(z) === halfD - shrink || y === -5) {
            set(x, y, z, (x + y + z) % 3 === 0 ? 'cobblestone' : 'stone');
          }
        }
      }
    }
    // 5 drifting miniature floating islands + soft voxel clouds around the build!
    const miniIslands: [number, number, number, number][] = [
      [-halfW - 6, 3, -halfD - 4, 3],
      [halfW + 6, 5, -halfD - 3, 3],
      [-halfW - 7, 1, halfD + 2, 2],
      [halfW + 7, 2, halfD + 3, 2],
      [0, 7, -halfD - 8, 3],
    ];
    for (const [ix, iy, iz, r] of miniIslands) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          const d2 = dx * dx + dz * dz;
          if (d2 <= r * r) {
            set(ix + dx, iy, iz + dz, 'grass_block');
            if (d2 <= (r - 1) * (r - 1)) set(ix + dx, iy - 1, iz + dz, 'stone');
            if (d2 <= 1) set(ix + dx, iy - 2, iz + dz, 'cobblestone');
          }
        }
      }
      addTree(ix, iy, iz, 'oak');
    }
    // Floating crisp white voxel cloud wisps
    for (const [cx, cy, cz] of [[-halfW - 5, 9, 4], [halfW + 6, 10, -2], [-2, 11, -halfD - 6]]) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          set(cx + dx, cy, cz + dz, 'snow_block');
        }
      }
    }
    return Array.from(map.values());
  }

  // === BASE SURROUNDING TERRAIN SHELL ===
  for (let x = -maxX; x <= maxX; x++) {
    for (let z = -maxZ; z <= maxZ; z++) {
      if (isInsideLot(x, z, 0)) continue;

      // Soft circular organic outer vignette so the world feels like a curated diorama island!
      const nx = x / maxX;
      const nz = z / maxZ;
      const radial = Math.sqrt(nx * nx + nz * nz);
      if (radial > 1.04) continue;

      const edgeDist = Math.max(Math.abs(x) - halfW, Math.abs(z) - halfD);
      const wave =
        Math.sin(x * 0.24 + seed) * Math.cos(z * 0.24 - seed * 0.5) +
        0.5 * Math.sin((x + z) * 0.16);

      // Compute elevation for mountains / canyons / caverns / gentle hills
      let h = 0;

      if (terrain.mode === 'mountains' || terrain.mode === 'badlands' || terrain.mode === 'cavern' || terrain.mode === 'glacier' || terrain.mode === 'nether') {
        // Dramatic peaks rise behind (-Z) and along flanks (-X / +X), staying low in front (+Z) so camera view is unobstructed!
        const backBias = Math.max(0, (-z - halfD * 0.3) / maxZ);
        const sideBias = Math.max(0, (Math.abs(x) - halfW - 2) / (margin + 2)) * (z < halfD ? 0.85 : 0.25);
        const peakMask = Math.max(backBias, sideBias);
        const maxH = terrain.mountainHeight || 12;
        if (edgeDist >= 2 && peakMask > 0.08) {
          h = Math.max(0, Math.round(peakMask * maxH * (0.65 + (wave + 1.2) * 0.28)));
        }
      } else if (terrain.mode === 'meadow' || terrain.mode === 'forest' || terrain.mode === 'desert') {
        const backBias = z < halfD ? 1 : 0.35;
        if (edgeDist >= 3) {
          h = Math.max(0, Math.round(Math.max(0, wave + 0.3) * 2.2 * backBias));
        }
      }

      // Water / Canal / Swamp / Lava channels
      if (terrain.mode === 'water_shore') {
        const isWater = z > halfD + 1 || x > halfW + 2 || radial > 0.88;
        if (isWater) {
          set(x, -1, z, terrain.subGround);
          set(x, 0, z, terrain.water || 'water');
          if (rng.chance(0.03) && terrain.ground === 'grass_block') set(x, 1, z, 'lily_pad');
          continue;
        }
      } else if (terrain.mode === 'canal') {
        const isCanal = Math.abs(x) === halfW + 4 || Math.abs(x) === halfW + 5 || z === halfD + 4 || z === halfD + 5;
        if (isCanal) {
          set(x, -1, z, 'stone');
          set(x, 0, z, 'water');
          continue;
        }
      } else if (terrain.mode === 'swamp') {
        if (wave < -0.15 && edgeDist >= 2) {
          set(x, -1, z, 'dirt');
          set(x, 0, z, 'water');
          if (rng.chance(0.08)) set(x, 1, z, 'lily_pad');
          continue;
        }
      } else if (terrain.mode === 'nether' && edgeDist >= 3 && edgeDist <= 5 && z > halfD) {
        set(x, -1, z, 'obsidian');
        set(x, 0, z, 'lava');
        continue;
      }

      // Fill surface voxel + visible cliff vertical column (hollow underneath to stay ultra-lightweight!)
      const topBlock =
        terrain.mode === 'badlands'
          ? h % 3 === 0
            ? 'terracotta'
            : h % 3 === 1
            ? 'red_sandstone'
            : 'red_terracotta'
          : terrain.snowCap && h >= (terrain.mountainHeight || 12) * 0.58
          ? 'snow_block'
          : h >= 4 && terrain.mode === 'mountains'
          ? (x + h + z) % 3 === 0
            ? terrain.rockAlt
            : terrain.rock
          : terrain.ground;

      set(x, h, z, topBlock);
      for (let y = Math.max(0, h - 3); y < h; y++) {
        set(x, y, z, (x + y + z) % 4 === 0 ? terrain.rockAlt : terrain.rock);
      }

      // Front avenue path straight out from +Z entrance
      if (terrain.path && Math.abs(x) <= 1 && z > halfD && z <= maxZ - 1 && h === 0) {
        set(x, 0, z, terrain.path);
      }

      // Farmstead wheat strips
      if (terrain.mode === 'farm' && h === 0 && edgeDist >= 2 && edgeDist <= 7 && Math.abs(x) > 3 && z <= halfD + 4) {
        if (Math.abs(x) % 5 === 0) {
          set(x, 0, z, 'water');
        } else {
          set(x, 0, z, 'farmland');
          set(x, 1, z, 'wheat');
        }
      }

      // Royal estate formal hedges & front reflecting pools
      if (terrain.mode === 'estate' && h === 0) {
        if (z === halfD + 3 && Math.abs(x) >= 3 && Math.abs(x) <= halfW + 4) {
          set(x, 1, z, 'oak_leaves');
          if (Math.abs(x) === 3 || Math.abs(x) === halfW + 4) {
            set(x, 2, z, 'lantern');
          }
        }
        if (z >= halfD + 5 && z <= halfD + 7 && Math.abs(x) >= 3 && Math.abs(x) <= 6) {
          set(x, 0, z, 'water');
        }
      }

      // Village street lamps & perimeter fences
      if (terrain.mode === 'village' && h === 0 && z === halfD + 2 && Math.abs(x) >= 3 && Math.abs(x) <= halfW + 3) {
        if (Math.abs(x) % 4 === 0) {
          set(x, 1, z, 'oak_fence');
          set(x, 2, z, 'oak_fence');
          set(x, 3, z, 'lantern');
        } else {
          set(x, 1, z, 'oak_fence');
        }
      }

      // Scatter subtle wildflowers & tall grass on flat grass
      if (terrain.flower && h === 0 && topBlock === 'grass_block' && Math.abs(x) > 2 && rng.chance(0.035)) {
        set(x, 1, z, rng.chance(0.6) ? terrain.flower : 'grass_tuft');
      }

      // Amethyst crystals on cavern slopes
      if (terrain.crystals && h >= 3 && rng.chance(0.08)) {
        set(x, h + 1, z, 'amethyst_block');
      }
    }
  }

  // Waterfall stream pouring down backdrop cliff
  if (terrain.waterfall) {
    const wfX = Math.min(maxX - 3, halfW + 3);
    const wfZ = -halfD - 3;
    const fluid = terrain.water || 'water';
    for (let y = 0; y <= (terrain.mountainHeight || 12) - 2; y++) {
      set(wfX, y, wfZ, fluid);
    }
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = 0; dz <= 2; dz++) {
        set(wfX + dx, 0, wfZ + dz, fluid);
      }
    }
  }

  // Frozen glacier jagged cyan ice spikes
  if (terrain.mode === 'glacier') {
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 1.4 - Math.PI * 1.2;
      const dist = Math.max(halfW, halfD) + rng.int(4, 8);
      const sx = Math.round(Math.cos(ang) * dist);
      const sz = Math.round(Math.sin(ang) * dist);
      const sh = rng.int(6, 12);
      for (let y = 1; y <= sh; y++) {
        set(sx, y, sz, 'cyan_glass');
        if (y < sh * 0.6) {
          set(sx + 1, y, sz, 'cyan_glass');
          set(sx, y, sz + 1, 'cyan_glass');
        }
      }
    }
  }

  // Scatter custom sculpted voxel trees around the perimeter
  const treeCount = terrain.treeCount ?? 8;
  const treeKind: 'oak' | 'spruce' | 'palm' | 'mushroom' = terrain.mushrooms
    ? 'mushroom'
    : terrain.ground === 'sand'
    ? 'palm'
    : terrain.trunk === 'spruce_log'
    ? 'spruce'
    : 'oak';

  for (let i = 0; i < treeCount; i++) {
    const ang = (i / Math.max(1, treeCount)) * Math.PI * 2 + rng.next() * 0.4;
    // Keep front-center camera corridor clear so viewer has an unobstructed hero view of the house!
    const distX = halfW + rng.int(4, Math.max(5, margin - 2));
    const distZ = halfD + rng.int(4, Math.max(5, margin - 2));
    const tx = Math.round(Math.cos(ang) * distX);
    const tz = Math.round(Math.sin(ang) * distZ);
    if (tz > halfD + 1 && Math.abs(tx) < halfW * 0.85) continue;
    // Find surface elevation at (tx, tz)
    let groundY = 0;
    for (let y = 14; y >= 0; y--) {
      if (map.has(`${tx},${y},${tz}`)) {
        groundY = y;
        break;
      }
    }
    addTree(tx, groundY, tz, terrain.mushrooms && i % 2 === 0 ? 'mushroom' : treeKind);
  }

  return Array.from(map.values());
}
