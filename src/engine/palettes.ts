import { PaletteTheme, SemanticRole, VoxelBlock } from './types';
import { getBlockDef } from './blocks';

export const PALETTES: PaletteTheme[] = [
  {
    id: 'original',
    name: 'Original Design',
    subtitle: 'Hand-picked architect blocks',
    swatches: ['#10B981', '#F59E0B', '#64748B', '#1E293B'],
    map: {
      foundation: { block: 'stone_bricks', stair: 'stone_brick_stairs', slab: 'stone_brick_slab', fence: 'stone_wall' },
      wall: { block: 'oak_planks', stair: 'oak_stairs', slab: 'oak_slab', fence: 'oak_fence' },
      wallAlt: { block: 'white_terracotta', stair: 'quartz_stairs', slab: 'quartz_slab', fence: 'oak_fence' },
      trim: { block: 'spruce_planks', stair: 'spruce_stairs', slab: 'spruce_slab', fence: 'spruce_fence' },
      pillar: { block: 'oak_log', log: 'oak_log' },
      roof: { block: 'spruce_planks', stair: 'spruce_stairs', slab: 'spruce_slab' },
      roofTrim: { block: 'dark_oak_planks', stair: 'dark_oak_stairs', slab: 'dark_oak_slab' },
      floor: { block: 'oak_planks', stair: 'oak_stairs', slab: 'oak_slab' },
      accent: { block: 'cobblestone', stair: 'cobble_stairs', slab: 'cobble_slab' },
      glass: { block: 'glass_pane' },
      fence: { block: 'oak_fence', fence: 'oak_fence' },
      path: { block: 'gravel', slab: 'cobble_slab' },
      foliage: { block: 'oak_leaves' },
      light: { block: 'lantern' },
    },
  },
  {
    id: 'oak_cobble',
    name: 'Oak & Cobblestone',
    subtitle: 'Classic Plains survival',
    swatches: ['#B08955', '#7D7D7D', '#6A5335', '#4B7F2C'],
    map: {
      foundation: { block: 'cobblestone', stair: 'cobble_stairs', slab: 'cobble_slab', fence: 'stone_wall' },
      wall: { block: 'oak_planks', stair: 'oak_stairs', slab: 'oak_slab', fence: 'oak_fence' },
      wallAlt: { block: 'stripped_oak_log', stair: 'oak_stairs', slab: 'oak_slab', fence: 'oak_fence' },
      trim: { block: 'oak_log', stair: 'oak_stairs', slab: 'oak_slab', fence: 'oak_fence' },
      pillar: { block: 'oak_log', log: 'oak_log' },
      roof: { block: 'cobblestone', stair: 'cobble_stairs', slab: 'cobble_slab' },
      roofTrim: { block: 'oak_planks', stair: 'oak_stairs', slab: 'oak_slab' },
      floor: { block: 'oak_planks', stair: 'oak_stairs', slab: 'oak_slab' },
      accent: { block: 'mossy_cobblestone', stair: 'cobble_stairs', slab: 'cobble_slab' },
      glass: { block: 'glass_pane' },
      fence: { block: 'oak_fence', fence: 'oak_fence' },
      path: { block: 'gravel', slab: 'cobble_slab' },
      foliage: { block: 'oak_leaves' },
      light: { block: 'lantern' },
    },
  },
  {
    id: 'spruce_deepslate',
    name: 'Spruce & Deepslate',
    subtitle: 'Alpine Nordic Taiga',
    swatches: ['#6E4E2E', '#37373B', '#3E2B19', '#395A3A'],
    map: {
      foundation: { block: 'deepslate_bricks', stair: 'deepslate_stairs', slab: 'deepslate_slab', fence: 'stone_wall' },
      wall: { block: 'spruce_planks', stair: 'spruce_stairs', slab: 'spruce_slab', fence: 'spruce_fence' },
      wallAlt: { block: 'stripped_spruce_log', stair: 'spruce_stairs', slab: 'spruce_slab', fence: 'spruce_fence' },
      trim: { block: 'cobbled_deepslate', stair: 'deepslate_stairs', slab: 'deepslate_slab', fence: 'stone_wall' },
      pillar: { block: 'spruce_log', log: 'spruce_log' },
      roof: { block: 'deepslate_tiles', stair: 'deepslate_stairs', slab: 'deepslate_slab' },
      roofTrim: { block: 'spruce_planks', stair: 'spruce_stairs', slab: 'spruce_slab' },
      floor: { block: 'stripped_spruce_log', stair: 'spruce_stairs', slab: 'spruce_slab' },
      accent: { block: 'copper_block', stair: 'copper_stairs', slab: 'copper_slab' },
      glass: { block: 'tinted_glass' },
      fence: { block: 'spruce_fence', fence: 'spruce_fence' },
      path: { block: 'cobbled_deepslate', slab: 'deepslate_slab' },
      foliage: { block: 'spruce_leaves' },
      light: { block: 'lantern' },
    },
  },
  {
    id: 'birch_sandstone',
    name: 'Birch & Sandstone',
    subtitle: 'Sunlit Desert Oasis',
    swatches: ['#DECFA0', '#CBB882', '#A95C34', '#4F9E84'],
    map: {
      foundation: { block: 'cut_sandstone', stair: 'sandstone_stairs', slab: 'sandstone_slab', fence: 'stone_wall' },
      wall: { block: 'sandstone', stair: 'sandstone_stairs', slab: 'sandstone_slab', fence: 'birch_fence' },
      wallAlt: { block: 'birch_planks', stair: 'birch_stairs', slab: 'birch_slab', fence: 'birch_fence' },
      trim: { block: 'mud_bricks', stair: 'mud_brick_stairs', slab: 'sandstone_slab', fence: 'birch_fence' },
      pillar: { block: 'birch_log', log: 'birch_log' },
      roof: { block: 'acacia_planks', stair: 'brick_stairs', slab: 'sandstone_slab' },
      roofTrim: { block: 'sandstone', stair: 'sandstone_stairs', slab: 'sandstone_slab' },
      floor: { block: 'birch_planks', stair: 'birch_stairs', slab: 'birch_slab' },
      accent: { block: 'terracotta', stair: 'brick_stairs', slab: 'sandstone_slab' },
      glass: { block: 'amber_glass' },
      fence: { block: 'birch_fence', fence: 'birch_fence' },
      path: { block: 'sand', slab: 'sandstone_slab' },
      foliage: { block: 'azalea_leaves' },
      light: { block: 'lantern' },
    },
  },
  {
    id: 'cherry_quartz',
    name: 'Cherry & Quartz',
    subtitle: 'Spring Blossom Sanctuary',
    swatches: ['#D8A2AD', '#EDE9E2', '#3C272E', '#E8A7BE'],
    map: {
      foundation: { block: 'quartz_block', stair: 'quartz_stairs', slab: 'quartz_slab', fence: 'cherry_fence' },
      wall: { block: 'cherry_planks', stair: 'cherry_stairs', slab: 'cherry_slab', fence: 'cherry_fence' },
      wallAlt: { block: 'quartz_block', stair: 'quartz_stairs', slab: 'quartz_slab', fence: 'cherry_fence' },
      trim: { block: 'quartz_pillar', stair: 'quartz_stairs', slab: 'quartz_slab', fence: 'cherry_fence' },
      pillar: { block: 'cherry_log', log: 'cherry_log' },
      roof: { block: 'cherry_planks', stair: 'cherry_stairs', slab: 'cherry_slab' },
      roofTrim: { block: 'quartz_block', stair: 'quartz_stairs', slab: 'quartz_slab' },
      floor: { block: 'cherry_planks', stair: 'cherry_stairs', slab: 'cherry_slab' },
      accent: { block: 'diorite', stair: 'quartz_stairs', slab: 'quartz_slab' },
      glass: { block: 'glass_pane' },
      fence: { block: 'cherry_fence', fence: 'cherry_fence' },
      path: { block: 'diorite', slab: 'quartz_slab' },
      foliage: { block: 'cherry_leaves' },
      light: { block: 'lantern' },
    },
  },
  {
    id: 'darkoak_bricks',
    name: 'Dark Oak & Stone Bricks',
    subtitle: 'Tudor Castle Heritage',
    swatches: ['#452C18', '#7A7A7A', '#965A48', '#5A7B35'],
    map: {
      foundation: { block: 'stone_bricks', stair: 'stone_brick_stairs', slab: 'stone_brick_slab', fence: 'stone_wall' },
      wall: { block: 'white_terracotta', stair: 'stone_brick_stairs', slab: 'stone_brick_slab', fence: 'dark_oak_fence' },
      wallAlt: { block: 'stone_bricks', stair: 'stone_brick_stairs', slab: 'stone_brick_slab', fence: 'stone_wall' },
      trim: { block: 'dark_oak_planks', stair: 'dark_oak_stairs', slab: 'dark_oak_slab', fence: 'dark_oak_fence' },
      pillar: { block: 'dark_oak_log', log: 'dark_oak_log' },
      roof: { block: 'dark_oak_planks', stair: 'dark_oak_stairs', slab: 'dark_oak_slab' },
      roofTrim: { block: 'bricks', stair: 'brick_stairs', slab: 'stone_brick_slab' },
      floor: { block: 'dark_oak_planks', stair: 'dark_oak_stairs', slab: 'dark_oak_slab' },
      accent: { block: 'bricks', stair: 'brick_stairs', slab: 'stone_brick_slab' },
      glass: { block: 'glass_pane' },
      fence: { block: 'dark_oak_fence', fence: 'dark_oak_fence' },
      path: { block: 'mossy_cobblestone', slab: 'cobble_slab' },
      foliage: { block: 'oak_leaves' },
      light: { block: 'lantern' },
    },
  },
  {
    id: 'bamboo_copper',
    name: 'Bamboo & Copper',
    subtitle: 'Coastal Zen Workshop',
    swatches: ['#C4A74E', '#4F9E84', '#808E3A', '#BE6B4C'],
    map: {
      foundation: { block: 'tuff_bricks', stair: 'stone_brick_stairs', slab: 'stone_brick_slab', fence: 'stone_wall' },
      wall: { block: 'bamboo_planks', stair: 'bamboo_stairs', slab: 'bamboo_slab', fence: 'bamboo_fence' },
      wallAlt: { block: 'white_concrete', stair: 'quartz_stairs', slab: 'quartz_slab', fence: 'bamboo_fence' },
      trim: { block: 'copper_warm', stair: 'copper_stairs', slab: 'copper_slab', fence: 'bamboo_fence' },
      pillar: { block: 'bamboo_block', log: 'bamboo_block' },
      roof: { block: 'copper_block', stair: 'copper_stairs', slab: 'copper_slab' },
      roofTrim: { block: 'bamboo_planks', stair: 'bamboo_stairs', slab: 'bamboo_slab' },
      floor: { block: 'bamboo_planks', stair: 'bamboo_stairs', slab: 'bamboo_slab' },
      accent: { block: 'prismarine_bricks', stair: 'copper_stairs', slab: 'copper_slab' },
      glass: { block: 'cyan_glass' },
      fence: { block: 'bamboo_fence', fence: 'bamboo_fence' },
      path: { block: 'mud_bricks', slab: 'sandstone_slab' },
      foliage: { block: 'azalea_leaves' },
      light: { block: 'sea_lantern' },
    },
  },
  {
    id: 'crimson_blackstone',
    name: 'Crimson & Blackstone',
    subtitle: 'Nether Citadel Noir',
    swatches: ['#6F3648', '#302B33', '#38BDF8', '#2F6E6D'],
    map: {
      foundation: { block: 'blackstone_bricks', stair: 'blackstone_stairs', slab: 'blackstone_slab', fence: 'stone_wall' },
      wall: { block: 'crimson_planks', stair: 'crimson_stairs', slab: 'crimson_slab', fence: 'crimson_fence' },
      wallAlt: { block: 'nether_bricks', stair: 'red_nether_stairs', slab: 'blackstone_slab', fence: 'crimson_fence' },
      trim: { block: 'blackstone_bricks', stair: 'blackstone_stairs', slab: 'blackstone_slab', fence: 'iron_bars' },
      pillar: { block: 'crimson_stem', log: 'crimson_stem' },
      roof: { block: 'warped_planks', stair: 'warped_stairs', slab: 'blackstone_slab' },
      roofTrim: { block: 'gold_block', stair: 'blackstone_stairs', slab: 'blackstone_slab' },
      floor: { block: 'basalt_pillar', stair: 'blackstone_stairs', slab: 'blackstone_slab' },
      accent: { block: 'obsidian', stair: 'blackstone_stairs', slab: 'blackstone_slab' },
      glass: { block: 'tinted_glass' },
      fence: { block: 'crimson_fence', fence: 'crimson_fence' },
      path: { block: 'blackstone_bricks', slab: 'blackstone_slab' },
      foliage: { block: 'azalea_leaves' },
      light: { block: 'soul_lantern' },
    },
  },
];

export function getPaletteById(id: string): PaletteTheme {
  return PALETTES.find((p) => p.id === id) || PALETTES[0];
}

/**
 * Remaps a voxel block to the selected palette theme while preserving shape
 * (stair stays stair, slab stays slab, log stays log, fence stays fence).
 */
export function resolveBlockWithPalette(block: VoxelBlock, paletteId: string): string {
  if (paletteId === 'original' || !block.role) return block.blockId;
  const palette = getPaletteById(paletteId);
  const entry = palette.map[block.role as SemanticRole];
  if (!entry) return block.blockId;
  const origDef = getBlockDef(block.blockId);

  if (origDef.shape === 'stair' && entry.stair) return entry.stair;
  if (origDef.shape === 'slab' && entry.slab) return entry.slab;
  if (origDef.shape === 'fence' && entry.fence) return entry.fence;
  if (origDef.shape === 'log' && entry.log) return entry.log;
  if (origDef.shape === 'lantern') return entry.block;
  if (origDef.shape === 'pane' || origDef.shape === 'glass_block') return entry.block;
  if (origDef.shape === 'leaf') return entry.block;
  if (origDef.shape === 'full') return entry.block;
  return block.blockId;
}
