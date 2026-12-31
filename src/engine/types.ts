export type CategoryId =
  | 'contiguous'
  | 'starter'
  | 'cottages'
  | 'modern'
  | 'medieval'
  | 'underground'
  | 'farms'
  | 'decor';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Master';

export type BuildSize = 'Compact' | 'Medium' | 'Large' | 'Monumental';

export type BiomeType =
  | 'Plains'
  | 'Taiga'
  | 'Forest'
  | 'Desert'
  | 'Cherry Grove'
  | 'Swamp'
  | 'Mountains'
  | 'Dark Forest'
  | 'Lush Caves'
  | 'Ocean'
  | 'Savanna'
  | 'Snowy'
  | 'Badlands'
  | 'Jungle'
  | 'Nether';

export type BuildPhase = 1 | 2 | 3 | 4 | 5 | 6;

export type BlockFacing = 'north' | 'south' | 'east' | 'west';
export type BlockHalf = 'bottom' | 'top';
export type LogAxis = 'x' | 'y' | 'z';

export type BlockShape =
  | 'full'
  | 'slab'
  | 'stair'
  | 'fence'
  | 'pane'
  | 'log'
  | 'door'
  | 'trapdoor'
  | 'carpet'
  | 'lantern'
  | 'torch'
  | 'flower'
  | 'crop'
  | 'water'
  | 'lava'
  | 'leaf'
  | 'bed'
  | 'chest'
  | 'furnace'
  | 'crafting'
  | 'bookshelf'
  | 'barrel'
  | 'enchanting'
  | 'anvil'
  | 'cauldron'
  | 'table'
  | 'chair'
  | 'painting'
  | 'campfire'
  | 'chain'
  | 'redstone'
  | 'piston'
  | 'repeater'
  | 'hopper'
  | 'ladder'
  | 'pillar'
  | 'glass_block'
  | 'mushroom'
  | 'banner'
  | 'grass_tuft'
  | 'scaffolding'
  | 'lilypad';

export type SemanticRole =
  | 'foundation'
  | 'wall'
  | 'wallAlt'
  | 'trim'
  | 'pillar'
  | 'roof'
  | 'roofTrim'
  | 'floor'
  | 'accent'
  | 'glass'
  | 'fence'
  | 'path'
  | 'foliage'
  | 'light';

export interface BlockDef {
  id: string;
  name: string;
  shortCode: string;
  category:
    | 'Wood'
    | 'Stone'
    | 'Roofing'
    | 'Glass'
    | 'Decor'
    | 'Nature'
    | 'Functional'
    | 'Redstone'
    | 'Fluid';
  shape: BlockShape;
  color: string;
  topColor?: string;
  sideColor?: string;
  accentColor?: string;
  transparent?: boolean;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
  stackSize: 64 | 16 | 1;
  tool: 'Pickaxe' | 'Axe' | 'Shovel' | 'Shears' | 'Hand';
  isExterior?: boolean;
  textureKind: string;
}

export interface VoxelBlock {
  x: number;
  y: number;
  z: number;
  blockId: string;
  phase: BuildPhase;
  role?: SemanticRole;
  facing?: BlockFacing;
  half?: BlockHalf;
  axis?: LogAxis;
  exteriorWall?: boolean; // tagged for X-Ray cutaway toggle
  tip?: string; // exact placement orientation instruction
}

export interface PaletteTheme {
  id: string;
  name: string;
  subtitle: string;
  swatches: [string, string, string, string];
  map: Record<SemanticRole, { block: string; stair?: string; slab?: string; fence?: string; log?: string; wall?: string }>;
}

export interface StepSummary {
  phase: BuildPhase;
  title: string;
  subtitle: string;
  blockCount: number;
  materials: { blockId: string; count: number }[];
}

export interface BlueprintMeta {
  id: string;
  index: number; // 1..150
  name: string;
  category: CategoryId;
  archetype: string;
  style: string;
  biome: BiomeType;
  difficulty: Difficulty;
  size: BuildSize;
  primaryMaterial: string;
  defaultPaletteId: string;
  description: string;
  tags: string[];
  seed: number;
  params: Record<string, number | string | boolean>;
  toolTip: string;
  placementTip: string;
}

export interface GeneratedBuild {
  meta: BlueprintMeta;
  blocks: VoxelBlock[];
  width: number;  // X span
  height: number; // Y span
  depth: number;  // Z span
  totalBlocks: number;
  steps: StepSummary[];
  materials: { blockId: string; count: number; phases: BuildPhase[] }[];
  signature: string; // deterministic hash verifying uniqueness
}

export interface CategoryInfo {
  id: CategoryId | 'all';
  label: string;
  shortLabel: string;
  count: number;
  description: string;
  accent: string;
  icon?: string;
}

export const PHASE_META: Record<BuildPhase, { title: string; short: string; description: string }> = {
  1: {
    title: 'Foundation & Base Grid',
    short: 'Foundation',
    description: 'Exact X/Z footprint, terrain pads, stilts, and footing markers.',
  },
  2: {
    title: 'Second Base & Floor Framing',
    short: 'Floor Frame',
    description: 'Main floor slabs, beams, staircases, pools, and interior deck framing.',
  },
  3: {
    title: 'Exterior Walls, Pillars & Windows',
    short: 'Walls & Frames',
    description: 'Corner logs, load-bearing walls, door openings, and window mullions.',
  },
  4: {
    title: 'Roof Structure & Stair Orientations',
    short: 'Roofing',
    description: 'Rafters, overhangs, gables, domes, pagoda eaves, and ridge caps.',
  },
  5: {
    title: 'Exterior Details & Landscaping',
    short: 'Exterior',
    description: 'Fences, porches, chimneys, lanterns, trees, paths, and foliage.',
  },
  6: {
    title: 'Full Interior Decoration',
    short: 'Interior',
    description: 'Beds, chests, furnaces, crafting stations, bookshelves, carpets, and lighting.',
  },
};
