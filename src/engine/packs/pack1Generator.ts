import { BlockFacing, BlueprintMeta, SemanticRole } from '../types';
import { StyleSpec, VoxelBuilder, createRng } from '../builder';

// ============================================================================
// CURATED STYLE PRESETS (100% VALID BLOCK_CATALOG IDS)
// ============================================================================
const PACK1_STYLES: Record<string, Partial<StyleSpec>> = {
  // 1. Witch Cottages
  witch_swamp: {
    foundation: 'mossy_cobblestone',
    foundationStair: 'cobble_stairs',
    foundationSlab: 'cobble_slab',
    wall: 'diorite',
    wallAlt: 'spruce_planks',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    accent: 'cobblestone',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  witch_amethyst: {
    foundation: 'cobbled_deepslate',
    foundationStair: 'deepslate_stairs',
    foundationSlab: 'deepslate_slab',
    wall: 'white_terracotta',
    wallAlt: 'spruce_planks',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'spruce_log',
    roof: 'deepslate_bricks',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'amethyst_block',
    roofTrimStair: 'blackstone_stairs',
    roofTrimSlab: 'blackstone_slab',
    floor: 'dark_oak_planks',
    accent: 'stone_bricks',
    glass: 'tinted_glass',
    fence: 'spruce_fence',
    path: 'cobbled_deepslate',
    foliage: 'azalea_leaves',
    light: 'soul_lantern',
    carpet: 'carpet_blue',
    bed: 'bed_red',
    ground: 'moss_block',
  },
  witch_copper: {
    foundation: 'mud_bricks',
    foundationStair: 'mud_brick_stairs',
    foundationSlab: 'cobble_slab',
    wall: 'white_terracotta',
    wallAlt: 'oak_planks',
    trim: 'stripped_spruce_log',
    trimSlab: 'spruce_slab',
    pillar: 'dark_oak_log',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'copper_warm',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks',
    accent: 'mossy_cobblestone',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'dirt',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  witch_crimson: {
    foundation: 'blackstone_bricks',
    foundationStair: 'blackstone_stairs',
    foundationSlab: 'blackstone_slab',
    wall: 'diorite',
    wallAlt: 'crimson_planks',
    trim: 'crimson_planks',
    trimSlab: 'crimson_slab',
    pillar: 'crimson_stem',
    roof: 'nether_bricks',
    roofStair: 'red_nether_stairs',
    roofSlab: 'blackstone_slab',
    roofTrim: 'crimson_planks',
    roofTrimStair: 'crimson_stairs',
    roofTrimSlab: 'crimson_slab',
    floor: 'dark_oak_planks',
    accent: 'blackstone_bricks',
    glass: 'amber_glass',
    fence: 'crimson_fence',
    path: 'blackstone_bricks',
    foliage: 'spruce_leaves',
    light: 'soul_lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'moss_block',
  },
  witch_tuff: {
    foundation: 'tuff_bricks',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'spruce_planks',
    wallAlt: 'diorite',
    trim: 'stripped_spruce_log',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'dark_oak_planks',
    roofStair: 'dark_oak_stairs',
    roofSlab: 'dark_oak_slab',
    roofTrim: 'bricks',
    roofTrimStair: 'brick_stairs',
    roofTrimSlab: 'stone_brick_slab',
    floor: 'spruce_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'gravel',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  witch_warped: {
    foundation: 'deepslate_bricks',
    foundationStair: 'deepslate_stairs',
    foundationSlab: 'deepslate_slab',
    wall: 'diorite',
    wallAlt: 'warped_planks',
    trim: 'warped_planks',
    trimSlab: 'deepslate_slab',
    pillar: 'dark_oak_log',
    roof: 'warped_planks',
    roofStair: 'warped_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'deepslate_tiles',
    roofTrimStair: 'deepslate_stairs',
    roofTrimSlab: 'deepslate_slab',
    floor: 'spruce_planks',
    accent: 'tuff_bricks',
    glass: 'cyan_glass',
    fence: 'dark_oak_fence',
    path: 'mossy_cobblestone',
    foliage: 'azalea_leaves',
    light: 'soul_lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'moss_block',
  },

  // 2. Botanical Glasshouse Cottages
  glass_fern: {
    foundation: 'mossy_cobblestone',
    wall: 'diorite',
    wallAlt: 'oak_planks',
    trim: 'stripped_oak_log',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks',
    accent: 'bricks',
    glass: 'glass_block',
    fence: 'oak_fence',
    path: 'gravel',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  glass_sakura: {
    foundation: 'stone_bricks',
    wall: 'quartz_block',
    wallAlt: 'cherry_planks',
    trim: 'cherry_planks',
    trimSlab: 'cherry_slab',
    pillar: 'cherry_log',
    roof: 'cherry_planks',
    roofStair: 'cherry_stairs',
    roofSlab: 'cherry_slab',
    roofTrim: 'quartz_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'birch_planks',
    accent: 'diorite',
    glass: 'glass_block',
    fence: 'cherry_fence',
    path: 'diorite',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  glass_copper: {
    foundation: 'cut_sandstone',
    wall: 'sandstone',
    wallAlt: 'white_terracotta',
    trim: 'copper_warm',
    trimSlab: 'copper_slab',
    pillar: 'stripped_oak_log',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'copper_warm',
    roofTrimStair: 'sandstone_stairs',
    roofTrimSlab: 'sandstone_slab',
    floor: 'birch_planks',
    accent: 'terracotta',
    glass: 'cyan_glass',
    fence: 'oak_fence',
    path: 'sandstone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  glass_azalea: {
    foundation: 'tuff_bricks',
    wall: 'bamboo_planks',
    wallAlt: 'white_concrete',
    trim: 'bamboo_block',
    trimSlab: 'bamboo_slab',
    pillar: 'oak_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'bamboo_planks',
    roofTrimStair: 'bamboo_stairs',
    roofTrimSlab: 'bamboo_slab',
    floor: 'bamboo_planks',
    accent: 'moss_block',
    glass: 'glass_block',
    fence: 'bamboo_fence',
    path: 'mossy_cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'moss_block',
  },
  glass_birch: {
    foundation: 'stone_bricks',
    wall: 'birch_planks',
    wallAlt: 'sandstone',
    trim: 'stripped_oak_log',
    trimSlab: 'birch_slab',
    pillar: 'birch_log',
    roof: 'oak_planks',
    roofStair: 'oak_stairs',
    roofSlab: 'oak_slab',
    roofTrim: 'birch_planks',
    roofTrimStair: 'birch_stairs',
    roofTrimSlab: 'birch_slab',
    floor: 'birch_planks',
    accent: 'bricks',
    glass: 'amber_glass',
    fence: 'birch_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  glass_rotunda: {
    foundation: 'stone_bricks',
    wall: 'diorite',
    wallAlt: 'white_terracotta',
    trim: 'copper_block',
    trimSlab: 'copper_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'copper_block',
    roofTrimStair: 'copper_stairs',
    roofTrimSlab: 'copper_slab',
    floor: 'oak_planks',
    accent: 'bricks',
    glass: 'glass_block',
    fence: 'iron_bars',
    path: 'stone_bricks',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },

  // 3. Hobbit Clover Burrows
  hobbit_green: {
    foundation: 'cobblestone',
    wall: 'oak_planks',
    wallAlt: 'white_terracotta',
    trim: 'stripped_oak_log',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'grass_block',
    roofStair: 'oak_stairs',
    roofSlab: 'oak_slab',
    roofTrim: 'oak_log',
    floor: 'oak_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  hobbit_brook: {
    foundation: 'mossy_cobblestone',
    wall: 'spruce_planks',
    wallAlt: 'diorite',
    trim: 'stripped_spruce_log',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'moss_block',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'spruce_log',
    floor: 'oak_planks',
    accent: 'stone_bricks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  hobbit_sakura: {
    foundation: 'stone_bricks',
    wall: 'birch_planks',
    wallAlt: 'white_concrete',
    trim: 'cherry_planks',
    trimSlab: 'cherry_slab',
    pillar: 'cherry_log',
    roof: 'moss_block',
    roofStair: 'cherry_stairs',
    roofSlab: 'cherry_slab',
    roofTrim: 'cherry_log',
    floor: 'birch_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'cherry_fence',
    path: 'diorite',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  hobbit_twintier: {
    foundation: 'mossy_cobblestone',
    wall: 'dark_oak_planks',
    wallAlt: 'white_terracotta',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'grass_block',
    roofStair: 'dark_oak_stairs',
    roofSlab: 'dark_oak_slab',
    roofTrim: 'dark_oak_log',
    floor: 'spruce_planks',
    accent: 'stone_bricks',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'cobblestone',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  hobbit_wheat: {
    foundation: 'cut_sandstone',
    wall: 'birch_planks',
    wallAlt: 'sandstone',
    trim: 'oak_planks',
    trimSlab: 'birch_slab',
    pillar: 'birch_log',
    roof: 'grass_block',
    roofStair: 'birch_stairs',
    roofSlab: 'birch_slab',
    roofTrim: 'oak_log',
    floor: 'birch_planks',
    accent: 'mud_bricks',
    glass: 'amber_glass',
    fence: 'birch_fence',
    path: 'sand',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  hobbit_frost: {
    foundation: 'cobbled_deepslate',
    wall: 'spruce_planks',
    wallAlt: 'diorite',
    trim: 'stripped_spruce_log',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'snow_block',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_log',
    floor: 'spruce_planks',
    accent: 'deepslate_bricks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'gravel',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_blue',
    bed: 'bed_red',
    ground: 'snow_block',
  },

  // 4. Mushroom Canopy Cottages
  shroom_red: {
    foundation: 'moss_block',
    wall: 'mushroom_stem',
    wallAlt: 'bone_block',
    trim: 'oak_planks',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'mushroom_red',
    roofStair: 'oak_stairs',
    roofSlab: 'oak_slab',
    roofTrim: 'white_concrete',
    floor: 'oak_planks',
    accent: 'glowstone',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  shroom_brown: {
    foundation: 'mossy_cobblestone',
    wall: 'mushroom_stem',
    wallAlt: 'birch_planks',
    trim: 'spruce_planks',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'mushroom_brown',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'diorite',
    floor: 'spruce_planks',
    accent: 'glowstone',
    glass: 'amber_glass',
    fence: 'oak_fence',
    path: 'dirt',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  shroom_spire: {
    foundation: 'moss_block',
    wall: 'bone_block',
    wallAlt: 'mushroom_stem',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'mushroom_red',
    roofStair: 'dark_oak_stairs',
    roofSlab: 'dark_oak_slab',
    roofTrim: 'glowstone',
    floor: 'spruce_planks',
    accent: 'glowstone',
    glass: 'amber_glass',
    fence: 'dark_oak_fence',
    path: 'mossy_cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'moss_block',
  },
  shroom_sakura: {
    foundation: 'stone_bricks',
    wall: 'mushroom_stem',
    wallAlt: 'diorite',
    trim: 'cherry_planks',
    trimSlab: 'cherry_slab',
    pillar: 'cherry_log',
    roof: 'mushroom_red',
    roofStair: 'cherry_stairs',
    roofSlab: 'cherry_slab',
    roofTrim: 'cherry_planks',
    floor: 'cherry_planks',
    accent: 'glowstone',
    glass: 'glass_pane',
    fence: 'cherry_fence',
    path: 'diorite',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  shroom_amethyst: {
    foundation: 'cobbled_deepslate',
    wall: 'diorite',
    wallAlt: 'mushroom_stem',
    trim: 'crimson_planks',
    trimSlab: 'crimson_slab',
    pillar: 'crimson_stem',
    roof: 'crimson_planks',
    roofStair: 'crimson_stairs',
    roofSlab: 'crimson_slab',
    roofTrim: 'amethyst_block',
    floor: 'dark_oak_planks',
    accent: 'amethyst_block',
    glass: 'cyan_glass',
    fence: 'crimson_fence',
    path: 'deepslate_bricks',
    foliage: 'azalea_leaves',
    light: 'soul_lantern',
    carpet: 'carpet_blue',
    bed: 'bed_emerald',
    ground: 'moss_block',
  },
  shroom_harvest: {
    foundation: 'cobblestone',
    wall: 'mushroom_stem',
    wallAlt: 'stripped_oak_log',
    trim: 'spruce_planks',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'mushroom_brown',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'oak_planks',
    floor: 'oak_planks',
    accent: 'hay_block',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'gravel',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_red',
    ground: 'grass_block',
  },

  // 5. Lakeside Stilt Boathouses
  boat_pine: {
    foundation: 'stone_bricks',
    wall: 'spruce_planks',
    wallAlt: 'stripped_spruce_log',
    trim: 'dark_oak_planks',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'oak_planks',
    accent: 'cobblestone',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'oak_planks',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_blue',
    bed: 'bed_red',
    ground: 'water',
  },
  boat_willow: {
    foundation: 'mossy_cobblestone',
    wall: 'dark_oak_planks',
    wallAlt: 'spruce_planks',
    trim: 'stripped_spruce_log',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'spruce_planks',
    accent: 'mossy_cobblestone',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'spruce_planks',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'water',
  },
  boat_copper: {
    foundation: 'tuff_bricks',
    wall: 'oak_planks',
    wallAlt: 'white_terracotta',
    trim: 'stripped_oak_log',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'copper_warm',
    roofTrimStair: 'oak_stairs',
    roofTrimSlab: 'oak_slab',
    floor: 'oak_planks',
    accent: 'prismarine_bricks',
    glass: 'cyan_glass',
    fence: 'oak_fence',
    path: 'oak_planks',
    foliage: 'azalea_leaves',
    light: 'sea_lantern',
    carpet: 'carpet_blue',
    bed: 'bed_emerald',
    ground: 'water',
  },
  boat_sakura: {
    foundation: 'stone_bricks',
    wall: 'white_concrete',
    wallAlt: 'cherry_planks',
    trim: 'cherry_planks',
    trimSlab: 'cherry_slab',
    pillar: 'cherry_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'cherry_planks',
    roofTrimStair: 'cherry_stairs',
    roofTrimSlab: 'cherry_slab',
    floor: 'cherry_planks',
    accent: 'diorite',
    glass: 'glass_pane',
    fence: 'cherry_fence',
    path: 'cherry_planks',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    bed: 'bed_red',
    ground: 'water',
  },
  boat_birch: {
    foundation: 'cobblestone',
    wall: 'birch_planks',
    wallAlt: 'oak_planks',
    trim: 'oak_planks',
    trimSlab: 'birch_slab',
    pillar: 'birch_log',
    roof: 'oak_planks',
    roofStair: 'oak_stairs',
    roofSlab: 'oak_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'birch_planks',
    accent: 'cobblestone',
    glass: 'glass_pane',
    fence: 'birch_fence',
    path: 'birch_planks',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_red',
    ground: 'water',
  },
  boat_fjord: {
    foundation: 'cobbled_deepslate',
    wall: 'spruce_planks',
    wallAlt: 'diorite',
    trim: 'deepslate_bricks',
    trimSlab: 'deepslate_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'snow_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'spruce_planks',
    accent: 'stone_bricks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'spruce_planks',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'water',
  },

  // 6. Elven Treetop Spires
  elven_silver: {
    foundation: 'quartz_block',
    wall: 'white_concrete',
    wallAlt: 'birch_planks',
    trim: 'quartz_pillar',
    trimSlab: 'quartz_slab',
    pillar: 'birch_log',
    roof: 'quartz_block',
    roofStair: 'quartz_stairs',
    roofSlab: 'quartz_slab',
    roofTrim: 'cyan_glass',
    roofTrimStair: 'birch_stairs',
    roofTrimSlab: 'birch_slab',
    floor: 'birch_planks',
    accent: 'sea_lantern',
    glass: 'cyan_glass',
    fence: 'birch_fence',
    path: 'quartz_block',
    foliage: 'oak_leaves',
    light: 'sea_lantern',
    carpet: 'carpet_cream',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  elven_gold: {
    foundation: 'stone_bricks',
    wall: 'diorite',
    wallAlt: 'oak_planks',
    trim: 'gold_block',
    trimSlab: 'copper_slab',
    pillar: 'stripped_oak_log',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'gold_block',
    roofTrimStair: 'oak_stairs',
    roofTrimSlab: 'oak_slab',
    floor: 'oak_planks',
    accent: 'gold_block',
    glass: 'amber_glass',
    fence: 'oak_fence',
    path: 'diorite',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  elven_star: {
    foundation: 'deepslate_bricks',
    wall: 'diorite',
    wallAlt: 'spruce_planks',
    trim: 'amethyst_block',
    trimSlab: 'deepslate_slab',
    pillar: 'spruce_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'amethyst_block',
    roofTrimStair: 'blackstone_stairs',
    roofTrimSlab: 'blackstone_slab',
    floor: 'dark_oak_planks',
    accent: 'amethyst_block',
    glass: 'cyan_glass',
    fence: 'spruce_fence',
    path: 'deepslate_bricks',
    foliage: 'azalea_leaves',
    light: 'soul_lantern',
    carpet: 'carpet_blue',
    bed: 'bed_red',
    ground: 'moss_block',
  },
  elven_emerald: {
    foundation: 'tuff_bricks',
    wall: 'bamboo_planks',
    wallAlt: 'white_concrete',
    trim: 'prismarine_bricks',
    trimSlab: 'bamboo_slab',
    pillar: 'bamboo_block',
    roof: 'prismarine_bricks',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'bamboo_planks',
    roofTrimStair: 'bamboo_stairs',
    roofTrimSlab: 'bamboo_slab',
    floor: 'bamboo_planks',
    accent: 'sea_lantern',
    glass: 'cyan_glass',
    fence: 'bamboo_fence',
    path: 'moss_block',
    foliage: 'azalea_leaves',
    light: 'sea_lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'moss_block',
  },
  elven_frost: {
    foundation: 'stone_bricks',
    wall: 'white_concrete',
    wallAlt: 'birch_planks',
    trim: 'quartz_pillar',
    trimSlab: 'quartz_slab',
    pillar: 'birch_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'snow_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'birch_planks',
    accent: 'sea_lantern',
    glass: 'glass_pane',
    fence: 'birch_fence',
    path: 'snow_block',
    foliage: 'spruce_leaves',
    light: 'sea_lantern',
    carpet: 'carpet_blue',
    bed: 'bed_emerald',
    ground: 'snow_block',
  },
  elven_sun: {
    foundation: 'cut_sandstone',
    wall: 'quartz_block',
    wallAlt: 'sandstone',
    trim: 'sandstone',
    trimSlab: 'sandstone_slab',
    pillar: 'quartz_pillar',
    roof: 'sandstone',
    roofStair: 'sandstone_stairs',
    roofSlab: 'sandstone_slab',
    roofTrim: 'gold_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'birch_planks',
    accent: 'gold_block',
    glass: 'amber_glass',
    fence: 'birch_fence',
    path: 'sandstone',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_red',
    ground: 'grass_block',
  },

  // 7. Timber Bakery Shopfronts
  bakery_tudor: {
    foundation: 'stone_bricks',
    wall: 'diorite',
    wallAlt: 'white_terracotta',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'dark_oak_planks',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'cobblestone',
  },
  bakery_honey: {
    foundation: 'cobblestone',
    wall: 'sandstone',
    wallAlt: 'oak_planks',
    trim: 'stripped_oak_log',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'oak_planks',
    roofTrimStair: 'oak_stairs',
    roofTrimSlab: 'oak_slab',
    floor: 'oak_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  bakery_alpine: {
    foundation: 'cobbled_deepslate',
    wall: 'diorite',
    wallAlt: 'spruce_planks',
    trim: 'spruce_planks',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'snow_block',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    accent: 'stone_bricks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'cobbled_deepslate',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_blue',
    bed: 'bed_red',
    ground: 'snow_block',
  },
  bakery_blossom: {
    foundation: 'stone_bricks',
    wall: 'white_concrete',
    wallAlt: 'diorite',
    trim: 'cherry_planks',
    trimSlab: 'cherry_slab',
    pillar: 'cherry_log',
    roof: 'cherry_planks',
    roofStair: 'cherry_stairs',
    roofSlab: 'cherry_slab',
    roofTrim: 'quartz_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'birch_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'cherry_fence',
    path: 'diorite',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  bakery_guild: {
    foundation: 'mud_bricks',
    wall: 'white_terracotta',
    wallAlt: 'diorite',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'copper_warm',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_emerald',
    ground: 'cobblestone',
  },
  bakery_bricklane: {
    foundation: 'stone_bricks',
    wall: 'bricks',
    wallAlt: 'terracotta',
    trim: 'dark_oak_planks',
    trimSlab: 'quartz_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'white_concrete',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'spruce_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'stone_bricks',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'cobblestone',
  },

  // 8. Cliffside Lantern Hermitages
  cliff_mist: {
    foundation: 'tuff_bricks',
    wall: 'spruce_planks',
    wallAlt: 'diorite',
    trim: 'dark_oak_planks',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    accent: 'stone_bricks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'cobblestone',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'stone',
  },
  cliff_sakura: {
    foundation: 'stone_bricks',
    wall: 'white_concrete',
    wallAlt: 'cherry_planks',
    trim: 'cherry_planks',
    trimSlab: 'cherry_slab',
    pillar: 'cherry_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'crimson_planks',
    roofTrimStair: 'cherry_stairs',
    roofTrimSlab: 'cherry_slab',
    floor: 'bamboo_planks',
    accent: 'andesite',
    glass: 'glass_pane',
    fence: 'cherry_fence',
    path: 'stone_bricks',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    bed: 'bed_red',
    ground: 'stone',
  },
  cliff_iron: {
    foundation: 'deepslate_bricks',
    wall: 'dark_oak_planks',
    wallAlt: 'diorite',
    trim: 'cobbled_deepslate',
    trimSlab: 'deepslate_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'snow_block',
    roofTrimStair: 'deepslate_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'spruce_planks',
    accent: 'deepslate_bricks',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'cobbled_deepslate',
    foliage: 'spruce_leaves',
    light: 'soul_lantern',
    carpet: 'carpet_blue',
    bed: 'bed_red',
    ground: 'snow_block',
  },
  cliff_redrock: {
    foundation: 'red_sandstone',
    wall: 'acacia_planks',
    wallAlt: 'terracotta',
    trim: 'mud_bricks',
    trimSlab: 'sandstone_slab',
    pillar: 'stripped_oak_log',
    roof: 'red_terracotta',
    roofStair: 'brick_stairs',
    roofSlab: 'sandstone_slab',
    roofTrim: 'sandstone',
    roofTrimStair: 'sandstone_stairs',
    roofTrimSlab: 'sandstone_slab',
    floor: 'oak_planks',
    accent: 'red_sandstone',
    glass: 'amber_glass',
    fence: 'oak_fence',
    path: 'red_sandstone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_red',
    ground: 'red_sandstone',
  },
  cliff_moss: {
    foundation: 'mossy_cobblestone',
    wall: 'oak_planks',
    wallAlt: 'diorite',
    trim: 'stripped_oak_log',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'moss_block',
    roofTrimStair: 'oak_stairs',
    roofTrimSlab: 'oak_slab',
    floor: 'oak_planks',
    accent: 'moss_block',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'mossy_cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'moss_block',
  },
  cliff_pine: {
    foundation: 'cobblestone',
    wall: 'spruce_planks',
    wallAlt: 'oak_planks',
    trim: 'spruce_planks',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'dark_oak_planks',
    roofStair: 'dark_oak_stairs',
    roofSlab: 'dark_oak_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'oak_planks',
    accent: 'cobblestone',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'gravel',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  },

  // 9. Storybook Windmill Cottages
  mill_meadow: {
    foundation: 'stone_bricks',
    wall: 'diorite',
    wallAlt: 'white_terracotta',
    trim: 'oak_planks',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks',
    accent: 'cobblestone',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  mill_wheat: {
    foundation: 'cobblestone',
    wall: 'sandstone',
    wallAlt: 'birch_planks',
    trim: 'oak_planks',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'hay_block',
    roofStair: 'oak_stairs',
    roofSlab: 'oak_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'oak_planks',
    accent: 'hay_block',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'dirt',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  mill_highland: {
    foundation: 'cobbled_deepslate',
    wall: 'deepslate_bricks',
    wallAlt: 'tuff_bricks',
    trim: 'spruce_planks',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'deepslate_tiles',
    roofTrimStair: 'deepslate_stairs',
    roofTrimSlab: 'deepslate_slab',
    floor: 'spruce_planks',
    accent: 'stone_bricks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'cobbled_deepslate',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_blue',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  mill_sakura: {
    foundation: 'stone_bricks',
    wall: 'diorite',
    wallAlt: 'white_concrete',
    trim: 'cherry_planks',
    trimSlab: 'cherry_slab',
    pillar: 'cherry_log',
    roof: 'cherry_planks',
    roofStair: 'cherry_stairs',
    roofSlab: 'cherry_slab',
    roofTrim: 'quartz_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'birch_planks',
    accent: 'diorite',
    glass: 'glass_pane',
    fence: 'cherry_fence',
    path: 'diorite',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  mill_dutch: {
    foundation: 'stone_bricks',
    wall: 'bricks',
    wallAlt: 'white_terracotta',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'white_concrete',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'oak_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'cobblestone',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  mill_sun: {
    foundation: 'cut_sandstone',
    wall: 'sandstone',
    wallAlt: 'white_terracotta',
    trim: 'acacia_planks',
    trimSlab: 'sandstone_slab',
    pillar: 'stripped_oak_log',
    roof: 'terracotta',
    roofStair: 'brick_stairs',
    roofSlab: 'sandstone_slab',
    roofTrim: 'sandstone',
    roofTrimStair: 'sandstone_stairs',
    roofTrimSlab: 'sandstone_slab',
    floor: 'birch_planks',
    accent: 'terracotta',
    glass: 'amber_glass',
    fence: 'oak_fence',
    path: 'sand',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },

  // 10. Moss Ruin Overgrown Manors
  ruin_briar: {
    foundation: 'mossy_cobblestone',
    wall: 'stone_bricks',
    wallAlt: 'cracked_stone_bricks',
    trim: 'oak_planks',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks',
    accent: 'moss_block',
    glass: 'glass_block',
    fence: 'oak_fence',
    path: 'mossy_cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  ruin_abbey: {
    foundation: 'stone_bricks',
    wall: 'stone_bricks',
    wallAlt: 'mossy_cobblestone',
    trim: 'copper_block',
    trimSlab: 'copper_slab',
    pillar: 'stone_bricks',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'copper_warm',
    roofTrimStair: 'stone_brick_stairs',
    roofTrimSlab: 'stone_brick_slab',
    floor: 'spruce_planks',
    accent: 'moss_block',
    glass: 'cyan_glass',
    fence: 'stone_wall',
    path: 'cobblestone',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'moss_block',
  },
  ruin_jungle: {
    foundation: 'tuff_bricks',
    wall: 'tuff_bricks',
    wallAlt: 'mossy_cobblestone',
    trim: 'bamboo_planks',
    trimSlab: 'bamboo_slab',
    pillar: 'bamboo_block',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'bamboo_planks',
    roofTrimStair: 'bamboo_stairs',
    roofTrimSlab: 'bamboo_slab',
    floor: 'bamboo_planks',
    accent: 'moss_block',
    glass: 'glass_block',
    fence: 'bamboo_fence',
    path: 'moss_block',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'moss_block',
  },
  ruin_frost: {
    foundation: 'cobbled_deepslate',
    wall: 'deepslate_bricks',
    wallAlt: 'cracked_stone_bricks',
    trim: 'spruce_planks',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'deepslate_tiles',
    roofTrimStair: 'deepslate_stairs',
    roofTrimSlab: 'deepslate_slab',
    floor: 'spruce_planks',
    accent: 'snow_block',
    glass: 'glass_block',
    fence: 'spruce_fence',
    path: 'cobbled_deepslate',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_blue',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  ruin_sun: {
    foundation: 'cut_sandstone',
    wall: 'sandstone',
    wallAlt: 'mud_bricks',
    trim: 'acacia_planks',
    trimSlab: 'sandstone_slab',
    pillar: 'cut_sandstone',
    roof: 'acacia_planks',
    roofStair: 'brick_stairs',
    roofSlab: 'sandstone_slab',
    roofTrim: 'sandstone',
    roofTrimStair: 'sandstone_stairs',
    roofTrimSlab: 'sandstone_slab',
    floor: 'birch_planks',
    accent: 'terracotta',
    glass: 'amber_glass',
    fence: 'oak_fence',
    path: 'sand',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  ruin_blossom: {
    foundation: 'mossy_cobblestone',
    wall: 'stone_bricks',
    wallAlt: 'diorite',
    trim: 'cherry_planks',
    trimSlab: 'cherry_slab',
    pillar: 'cherry_log',
    roof: 'cherry_planks',
    roofStair: 'cherry_stairs',
    roofSlab: 'cherry_slab',
    roofTrim: 'stone_bricks',
    roofTrimStair: 'stone_brick_stairs',
    roofTrimSlab: 'stone_brick_slab',
    floor: 'birch_planks',
    accent: 'moss_block',
    glass: 'glass_block',
    fence: 'cherry_fence',
    path: 'diorite',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    bed: 'bed_red',
    ground: 'grass_block',
  },

  // 11. Nordic Turf Longhouse Cottages
  nordic_fjord: {
    foundation: 'cobbled_deepslate',
    wall: 'spruce_planks',
    wallAlt: 'stripped_spruce_log',
    trim: 'dark_oak_planks',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'grass_block',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'spruce_planks',
    accent: 'stone_bricks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'gravel',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  nordic_frost: {
    foundation: 'deepslate_bricks',
    wall: 'dark_oak_planks',
    wallAlt: 'spruce_planks',
    trim: 'spruce_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'snow_block',
    roofStair: 'dark_oak_stairs',
    roofSlab: 'dark_oak_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    accent: 'cobbled_deepslate',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'cobbled_deepslate',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_blue',
    bed: 'bed_red',
    ground: 'snow_block',
  },
  nordic_skald: {
    foundation: 'cobblestone',
    wall: 'oak_planks',
    wallAlt: 'stripped_oak_log',
    trim: 'spruce_planks',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'moss_block',
    roofStair: 'oak_stairs',
    roofSlab: 'oak_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'oak_planks',
    accent: 'cobblestone',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'dirt',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  nordic_iron: {
    foundation: 'deepslate_bricks',
    wall: 'spruce_planks',
    wallAlt: 'tuff_bricks',
    trim: 'cobbled_deepslate',
    trimSlab: 'deepslate_slab',
    pillar: 'dark_oak_log',
    roof: 'grass_block',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'deepslate_tiles',
    roofTrimStair: 'deepslate_stairs',
    roofTrimSlab: 'deepslate_slab',
    floor: 'dark_oak_planks',
    accent: 'iron_bars',
    glass: 'iron_bars',
    fence: 'spruce_fence',
    path: 'cobbled_deepslate',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  nordic_birch: {
    foundation: 'stone_bricks',
    wall: 'birch_planks',
    wallAlt: 'oak_planks',
    trim: 'oak_planks',
    trimSlab: 'birch_slab',
    pillar: 'birch_log',
    roof: 'grass_block',
    roofStair: 'birch_stairs',
    roofSlab: 'birch_slab',
    roofTrim: 'oak_planks',
    roofTrimStair: 'oak_stairs',
    roofTrimSlab: 'oak_slab',
    floor: 'birch_planks',
    accent: 'cobblestone',
    glass: 'glass_pane',
    fence: 'birch_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  nordic_rune: {
    foundation: 'tuff_bricks',
    wall: 'spruce_planks',
    wallAlt: 'dark_oak_planks',
    trim: 'stripped_spruce_log',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'moss_block',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'spruce_planks',
    accent: 'tuff_bricks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'cobblestone',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_red',
    ground: 'grass_block',
  },

  // 12. Cherry Teahouse Cottages
  tea_hanami: {
    foundation: 'stone_bricks',
    wall: 'white_concrete',
    wallAlt: 'diorite',
    trim: 'crimson_planks',
    trimSlab: 'crimson_slab',
    pillar: 'cherry_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'cherry_planks',
    roofTrimStair: 'cherry_stairs',
    roofTrimSlab: 'cherry_slab',
    floor: 'bamboo_planks',
    accent: 'crimson_planks',
    glass: 'glass_pane',
    fence: 'cherry_fence',
    path: 'stone_bricks',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  tea_kyoto: {
    foundation: 'stone_bricks',
    wall: 'white_concrete',
    wallAlt: 'quartz_block',
    trim: 'crimson_planks',
    trimSlab: 'crimson_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'crimson_planks',
    roofTrimStair: 'crimson_stairs',
    roofTrimSlab: 'crimson_slab',
    floor: 'bamboo_planks',
    accent: 'crimson_stem',
    glass: 'glass_pane',
    fence: 'crimson_fence',
    path: 'diorite',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  tea_bamboo: {
    foundation: 'tuff_bricks',
    wall: 'bamboo_planks',
    wallAlt: 'white_concrete',
    trim: 'bamboo_block',
    trimSlab: 'bamboo_slab',
    pillar: 'bamboo_block',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'bamboo_planks',
    roofTrimStair: 'bamboo_stairs',
    roofTrimSlab: 'bamboo_slab',
    floor: 'bamboo_planks',
    accent: 'prismarine_bricks',
    glass: 'glass_pane',
    fence: 'bamboo_fence',
    path: 'stone_bricks',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  tea_moonlit: {
    foundation: 'cobbled_deepslate',
    wall: 'diorite',
    wallAlt: 'dark_oak_planks',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'warped_planks',
    roofTrimStair: 'warped_stairs',
    roofTrimSlab: 'deepslate_slab',
    floor: 'spruce_planks',
    accent: 'deepslate_bricks',
    glass: 'cyan_glass',
    fence: 'dark_oak_fence',
    path: 'deepslate_bricks',
    foliage: 'cherry_leaves',
    light: 'soul_lantern',
    carpet: 'carpet_blue',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  tea_spring: {
    foundation: 'stone_bricks',
    wall: 'birch_planks',
    wallAlt: 'white_concrete',
    trim: 'cherry_planks',
    trimSlab: 'cherry_slab',
    pillar: 'cherry_log',
    roof: 'cherry_planks',
    roofStair: 'cherry_stairs',
    roofSlab: 'cherry_slab',
    roofTrim: 'quartz_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'birch_planks',
    accent: 'cherry_planks',
    glass: 'glass_pane',
    fence: 'cherry_fence',
    path: 'diorite',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  tea_onsen: {
    foundation: 'stone_bricks',
    wall: 'quartz_block',
    wallAlt: 'cherry_planks',
    trim: 'crimson_planks',
    trimSlab: 'crimson_slab',
    pillar: 'cherry_log',
    roof: 'snow_block',
    roofStair: 'quartz_stairs',
    roofSlab: 'quartz_slab',
    roofTrim: 'crimson_planks',
    roofTrimStair: 'crimson_stairs',
    roofTrimSlab: 'crimson_slab',
    floor: 'cherry_planks',
    accent: 'crimson_planks',
    glass: 'glass_pane',
    fence: 'crimson_fence',
    path: 'quartz_block',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'snow_block',
  },

  // 13. Twin Gable River Cottages (Contiguous)
  river_brook: {
    foundation: 'stone_bricks',
    wall: 'diorite',
    wallAlt: 'oak_planks',
    trim: 'stripped_oak_log',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'cobblestone',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  river_alpine: {
    foundation: 'cobbled_deepslate',
    wall: 'spruce_planks',
    wallAlt: 'diorite',
    trim: 'stripped_spruce_log',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'snow_block',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    accent: 'stone_bricks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'cobbled_deepslate',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_blue',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  river_sakura: {
    foundation: 'stone_bricks',
    wall: 'white_concrete',
    wallAlt: 'diorite',
    trim: 'cherry_planks',
    trimSlab: 'cherry_slab',
    pillar: 'cherry_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'cherry_planks',
    roofTrimStair: 'cherry_stairs',
    roofTrimSlab: 'cherry_slab',
    floor: 'cherry_planks',
    accent: 'crimson_planks',
    glass: 'glass_pane',
    fence: 'cherry_fence',
    path: 'diorite',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  river_tudor: {
    foundation: 'stone_bricks',
    wall: 'bricks',
    wallAlt: 'white_terracotta',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'white_concrete',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'oak_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  },
  river_copper: {
    foundation: 'mud_bricks',
    wall: 'white_terracotta',
    wallAlt: 'sandstone',
    trim: 'copper_warm',
    trimSlab: 'copper_slab',
    pillar: 'oak_log',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'copper_warm',
    roofTrimStair: 'copper_stairs',
    roofTrimSlab: 'copper_slab',
    floor: 'birch_planks',
    accent: 'mud_bricks',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    bed: 'bed_emerald',
    ground: 'grass_block',
  },
  river_willow: {
    foundation: 'mossy_cobblestone',
    wall: 'diorite',
    wallAlt: 'spruce_planks',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'dark_oak_planks',
    roofStair: 'dark_oak_stairs',
    roofSlab: 'dark_oak_slab',
    roofTrim: 'moss_block',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    accent: 'mossy_cobblestone',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'mossy_cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'moss_block',
  },
};

// ============================================================================
// ARCHITECTURAL HELPERS FOR PACK 1
// ============================================================================

/**
 * Steep curved witch-gable swoop roof: flares gently outward at the eave,
 * curves sharply upward toward a dramatic overhanging pointed ridge.
 */
function curvedWitchRoof(
  b: VoxelBuilder,
  x1: number,
  yEave: number,
  z1: number,
  x2: number,
  z2: number,
  ridgeAxis: 'x' | 'z',
  extraLift = 4,
) {
  b.phase(4);
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minZ = Math.min(z1, z2);
  const maxZ = Math.max(z1, z2);

  const span = ridgeAxis === 'x' ? maxZ - minZ : maxX - minX;
  const half = Math.ceil(span / 2);
  const rStart = (ridgeAxis === 'x' ? minX : minZ) - 1;
  const rEnd = (ridgeAxis === 'x' ? maxX : maxZ) + 1;

  for (let s = -1; s <= half; s++) {
    const tNorm = Math.max(0, s) / Math.max(1, half);
    // Concave swoop curve: low flared eave, accelerating steeply at the crown
    const y = yEave + (s < 0 ? 0 : Math.round(tNorm * (half + extraLift * tNorm)));
    const yPrev =
      s <= 0
        ? y
        : yEave + Math.round(((s - 1) / Math.max(1, half)) * (half + extraLift * ((s - 1) / Math.max(1, half))));

    const a = (ridgeAxis === 'x' ? minZ : minX) + s;
    const bCoord = (ridgeAxis === 'x' ? maxZ : maxX) - s;
    if (a > bCoord) break;

    for (let t = rStart; t <= rEnd; t++) {
      const isTrim = t === rStart || t === rEnd;
      // Hook the front & rear ridge ends upward by +1 for authentic witch-gable silhouette
      const hookLift = isTrim && s >= half - 1 ? 1 : 0;
      const mat = isTrim ? b.style.roofTrim : b.style.roof;
      const stair = isTrim ? b.style.roofTrimStair || b.style.roofStair : b.style.roofStair;
      const role: SemanticRole = isTrim ? 'roofTrim' : 'roof';
      const nf: BlockFacing = ridgeAxis === 'x' ? 'south' : 'east';
      const ff: BlockFacing = ridgeAxis === 'x' ? 'north' : 'west';

      if (a === bCoord) {
        for (let yy = yPrev; yy <= y + hookLift; yy++) {
          b.set(ridgeAxis === 'x' ? t : a, yy, ridgeAxis === 'x' ? a : t, b.style.roofTrim, { role: 'roofTrim' });
        }
        b.set(
          ridgeAxis === 'x' ? t : a,
          y + hookLift + 1,
          ridgeAxis === 'x' ? a : t,
          b.style.roofTrimSlab || b.style.roofSlab,
          { role: 'roofTrim', half: 'bottom', tip: 'Curved witch-gable ridge crest' },
        );
      } else {
        for (let yy = Math.min(yPrev, y); yy < y + hookLift; yy++) {
          b.set(ridgeAxis === 'x' ? t : a, yy, ridgeAxis === 'x' ? a : t, mat, { role });
          b.set(ridgeAxis === 'x' ? t : bCoord, yy, ridgeAxis === 'x' ? bCoord : t, mat, { role });
        }
        b.set(ridgeAxis === 'x' ? t : a, y + hookLift, ridgeAxis === 'x' ? a : t, stair, {
          role,
          facing: nf,
          half: 'bottom',
        });
        b.set(ridgeAxis === 'x' ? t : bCoord, y + hookLift, ridgeAxis === 'x' ? bCoord : t, stair, {
          role,
          facing: ff,
          half: 'bottom',
        });

        // Fill recessed timber/plaster gable triangle on actual wall ends
        if (s >= 0 && (t === (ridgeAxis === 'x' ? minX : minZ) || t === (ridgeAxis === 'x' ? maxX : maxZ))) {
          for (let yy = Math.min(yPrev, y); yy <= y; yy++) {
            for (let g = a + 1; g < bCoord; g++) {
              const gx = ridgeAxis === 'x' ? t : g;
              const gz = ridgeAxis === 'x' ? g : t;
              b.setIfEmpty(gx, yy, gz, b.style.wallAlt, { phase: 3, role: 'wallAlt', exteriorWall: true });
            }
          }
        }
      }
    }
  }
}

/**
 * Crooked fairy-tale stone chimney that jogs laterally mid-rise and vents smoke.
 */
function crookedChimney(
  b: VoxelBuilder,
  x: number,
  yStart: number,
  yTop: number,
  z: number,
  jogX: number,
  mat: string,
  altMat: string,
) {
  b.phase(5);
  const midY = Math.floor((yStart + yTop) / 2);
  // Thick 2x2 hearth base
  b.fill(x, yStart, z, x + 1, yStart + 2, z + 1, mat, { role: 'accent' });
  for (let y = yStart + 3; y <= yTop; y++) {
    const dx = y >= midY ? jogX : 0;
    const block = y % 2 === 0 ? mat : altMat;
    b.set(x + dx, y, z, block, { role: 'accent' });
    if (y === midY) {
      b.set(x, y, z, mat, { role: 'accent' });
      b.set(x + dx, y - 1, z, b.style.foundationStair || 'cobble_stairs', {
        half: 'top',
        facing: jogX > 0 ? 'west' : 'east',
        tip: 'Corbelled crooked chimney bend',
      });
    }
  }
  const topX = x + jogX;
  b.set(topX, yTop + 1, z, 'campfire', { tip: 'Smoldering chimney campfire' });
  b.set(topX - 1, yTop + 1, z, 'trapdoor', { half: 'top' });
  b.set(topX + 1, yTop + 1, z, 'trapdoor', { half: 'top' });
  b.set(topX, yTop + 1, z - 1, 'trapdoor', { half: 'top' });
  b.set(topX, yTop + 1, z + 1, 'trapdoor', { half: 'top' });
}

/**
 * Circular timber hobbit portal ring embedded on a Z-facing wall.
 */
function circularPortal(
  b: VoxelBuilder,
  cx: number,
  yBase: number,
  zWall: number,
  radius: number,
  facing: BlockFacing,
  isDoor: boolean,
  ringBlock: string,
  fillBlock: string,
) {
  const cy = yBase + radius;
  for (let dx = -radius; dx <= radius; dx++) {
    for (let dy = -radius; dy <= radius; dy++) {
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= radius + 0.35 && dist >= radius - 0.85) {
        b.set(cx + dx, cy + dy, zWall, ringBlock, {
          phase: 3,
          role: 'pillar',
          exteriorWall: true,
          tip: 'Circular hobbit portal timber ring',
        });
      } else if (dist < radius - 0.85) {
        if (isDoor && dy <= 0 && Math.abs(dx) <= 0) {
          // Leave central doorway opening
          b.del(cx + dx, cy + dy, zWall);
        } else {
          b.set(cx + dx, cy + dy, zWall, fillBlock, {
            phase: 3,
            role: isDoor ? 'wall' : 'glass',
            exteriorWall: true,
          });
        }
      }
    }
  }
  if (isDoor) {
    b.doorway(cx, yBase + 1, zWall, facing, true, true);
  }
}

/**
 * Compact interior spiral staircase around a central log post.
 */
function spiralStair(b: VoxelBuilder, cx: number, yStart: number, yEnd: number, cz: number, slabId: string) {
  b.phase(2);
  const dirs: [number, number][] = [
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
  ];
  for (let y = yStart; y <= yEnd; y++) {
    b.set(cx, y, cz, b.style.pillar, { axis: 'y', role: 'pillar' });
    const [dx, dz] = dirs[(y - yStart) % dirs.length];
    b.set(cx + dx, y, cz + dz, slabId, {
      role: 'floor',
      half: (y - yStart) % 2 === 0 ? 'bottom' : 'top',
      tip: 'Winding spiral stair tread',
    });
  }
}

/**
 * Sculpted timber waterwheel + flowing stone millrace trough along an X-facing flank.
 */
function buildWaterWheel(b: VoxelBuilder, xWheel: number, yCenter: number, zCenter: number, r: number) {
  // Phase 1: Stone-lined water trough directly below the wheel
  b.phase(1);
  b.fill(xWheel - 1, 0, zCenter - r - 2, xWheel + 1, 1, zCenter + r + 2, b.style.foundation, { role: 'foundation' });
  b.clear(xWheel, 1, zCenter - r - 1, xWheel, 1, zCenter + r + 1);
  b.fill(xWheel, 1, zCenter - r - 1, xWheel, 1, zCenter + r + 1, 'water', { phase: 5 });

  // Phase 5: Circular spoked wooden wheel + axle shaft
  b.phase(5);
  for (let dy = -r; dy <= r; dy++) {
    for (let dz = -r; dz <= r; dz++) {
      const d = Math.sqrt(dy * dy + dz * dz);
      if (d <= r + 0.3 && d >= r - 0.85) {
        b.set(xWheel, yCenter + dy, zCenter + dz, b.style.trim, { role: 'trim', tip: 'Waterwheel paddle rim' });
      } else if ((dy === 0 || dz === 0) && Math.abs(dy) <= r && Math.abs(dz) <= r) {
        b.set(xWheel, yCenter + dy, zCenter + dz, b.style.fence, { role: 'fence' });
      }
    }
  }
  b.set(xWheel, yCenter, zCenter, b.style.pillar, { axis: 'x', role: 'pillar' });
  b.set(xWheel - 1, yCenter, zCenter, b.style.pillar, { axis: 'x', role: 'pillar' });
  b.set(xWheel + 1, yCenter, zCenter, b.style.pillar, { axis: 'x', role: 'pillar' });
}

/**
 * 3D Diagonal cross-lattice windmill sails projecting from a mill hub on Z face.
 */
function buildDiagonalWindmillSails(
  b: VoxelBuilder,
  cx: number,
  cy: number,
  zHub: number,
  len: number,
  sailCloth: string,
  sparBlock: string,
  latticeBlock: string,
) {
  b.phase(5);
  // Central projecting oak axle hub
  b.set(cx, cy, zHub, b.style.pillar, { axis: 'z', role: 'pillar' });
  b.set(cx, cy, zHub + 1, b.style.pillar, { axis: 'z', role: 'pillar', tip: 'Windmill rotor hub' });
  const zPlane = zHub + 1;

  // 4 diagonal arms: NE, NW, SE, SW with pitched cloth blades!
  const arms: [number, number, number, number][] = [
    [1, 1, -1, 1],   // up-right arm, sail hangs up-left
    [-1, 1, -1, -1], // up-left arm, sail hangs down-left
    [-1, -1, 1, -1], // down-left arm, sail hangs down-right
    [1, -1, 1, 1],   // down-right arm, sail hangs up-right
  ];

  for (const [dx, dy, sx, sy] of arms) {
    for (let i = 1; i <= len; i++) {
      const rx = cx + dx * i;
      const ry = cy + dy * i;
      // Primary diagonal timber spar
      b.set(rx, ry, zPlane, sparBlock, { role: 'fence', tip: 'Diagonal windmill sail spar' });
      // Cloth sail lattice fanning off one side of the spar (starts at i >= 2)
      if (i >= 2) {
        b.set(rx + sx, ry, zPlane, i % 2 === 0 ? sailCloth : latticeBlock, {
          tip: 'Pitched windmill sail cloth panel',
        });
        b.set(rx + sx, ry + sy, zPlane + (i >= len - 1 ? 0 : 0), sailCloth);
        if (i >= 3 && i <= len - 1) {
          b.set(rx, ry + sy, zPlane, latticeBlock);
        }
      }
    }
  }
}

/**
 * Arched Japanese lacquer moon-bridge spanning along Z across a sunken koi pond.
 */
function buildMoonBridgeZ(
  b: VoxelBuilder,
  cx: number,
  zStart: number,
  zEnd: number,
  yBank: number,
  deckSlab: string,
  railFence: string,
  postBlock: string,
) {
  const minZ = Math.min(zStart, zEnd);
  const maxZ = Math.max(zStart, zEnd);
  const span = Math.max(2, maxZ - minZ);
  const midZ = (minZ + maxZ) / 2;

  for (let z = minZ; z <= maxZ; z++) {
    const u = (z - midZ) / (span / 2); // -1..1
    const lift = Math.round((1 - u * u) * 2.4);
    const y = yBank + lift;
    b.phase(2);
    for (let x = cx - 1; x <= cx + 1; x++) {
      b.set(x, y, z, deckSlab, { role: 'floor', half: lift > 1 ? 'bottom' : 'top', tip: 'Arched moon-bridge tread' });
    }
    b.phase(5);
    const isEnd = z === minZ || z === maxZ || z === Math.round(midZ);
    b.set(cx - 2, y + 1, z, isEnd ? postBlock : railFence, { role: 'fence' });
    b.set(cx + 2, y + 1, z, isEnd ? postBlock : railFence, { role: 'fence' });
    if (z === minZ || z === maxZ) {
      b.set(cx - 2, y + 2, z, b.style.light, { role: 'light', half: 'bottom' });
      b.set(cx + 2, y + 2, z, b.style.light, { role: 'light', half: 'bottom' });
    }
  }
}

// ============================================================================
// MAIN PACK 1 GENERATOR (13 ARCHETYPES × 6 VARIANTS = 78 UNIQUE BUILDS)
// ============================================================================
export function generatePack1(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const p = meta.params;
  const styleKey = String(p.styleKey || 'witch_swamp');
  const style = PACK1_STYLES[styleKey] || PACK1_STYLES.witch_swamp;
  const b = new VoxelBuilder(style);
  const arch = meta.archetype;
  const variant = Number(p.variant ?? 0);
  const m = Number(p.mirror ?? 1); // +1 or -1 structural mirror

  // =========================================================================
  // 1. DIAGONAL WITCH COTTAGE
  // Steep curved witch-gable cottage, crooked chimney, alchemy attic, overhangs
  // =========================================================================
  if (arch === 'diagonal_witch_cottage') {
    const hw = Number(p.hw ?? 5);
    const hd = Number(p.hd ?? 5);
    const hasTurret = Boolean(p.hasTurret);
    const dormers = Number(p.dormers ?? 1);
    const roofLift = Number(p.roofLift ?? 4);
    const wallAlts = [b.style.wallAlt, 'diorite', 'white_terracotta'];

    // Phase 1: Sculpted woodland/bog ground pad, stone plinth & shallow cauldron pond
    b.groundPad(-hw - 5, -hd - 4, hw + 5, hd + 6, 0, b.style.ground);
    b.phase(1);
    b.fill(-hw, 1, -hd, hw, 2, hd, b.style.foundation, { role: 'foundation' });
    b.clear(-hw + 1, 2, -hd + 1, hw - 1, 2, hd - 1);
    // Side alchemy bay foundation
    const bayX1 = m > 0 ? hw : -hw - 4;
    const bayX2 = m > 0 ? hw + 4 : -hw;
    b.fill(bayX1, 1, -2, bayX2, 2, 3, b.style.foundation, { role: 'foundation' });
    b.clear(bayX1 + 1, 2, -1, bayX2 - 1, 2, 2);
    // Bog pond beside porch
    b.fill(-m * (hw + 4), 0, hd + 1, -m * 2, 0, hd + 4, 'water');
    if (hasTurret) {
      b.circleFloor(-m * (hw + 2), 1, -hd + 1, 3.2, b.style.foundation, { role: 'foundation' });
    }

    // Phase 2: Main floor, jettied overhanging 2nd-story alchemy attic deck & timber porch
    b.phase(2);
    b.fill(-hw + 1, 1, -hd + 1, hw - 1, 1, hd - 1, b.style.floor, { role: 'floor' });
    b.fill(bayX1 + 1, 1, -1, bayX2 - 1, 1, 2, b.style.floor, { role: 'floor' });
    // Overhanging 2nd floor (+1 block jetty on all sides!)
    b.fill(-hw - 1, 6, -hd - 1, hw + 1, 6, hd + 1, b.style.trim, { role: 'trim' });
    b.fill(-hw, 6, -hd, hw, 6, hd, b.style.floor, { role: 'floor' });
    // Front porch deck
    b.fill(-2, 1, hd + 1, 2, 1, hd + 3, b.style.floor, { role: 'floor' });
    // Staircase inside connecting ground to alchemy attic
    spiralStair(b, -m * (hw - 2), 2, 6, -hd + 2, b.style.trimSlab || 'spruce_slab');

    // Phase 3: Textured ground walls, stair corbels under jetty, half-timbered upper attic & bay
    b.texturedWallBox(-hw, 2, -hd, hw, 5, hd, b.style.wall, wallAlts, b.style.pillar, rng, {
      gradientBase: [b.style.foundation, b.style.accent],
    });
    // Upside-down stair corbels supporting the jettied alchemy attic
    b.phase(3);
    for (let x = -hw; x <= hw; x += 2) {
      b.set(x, 5, hd + 1, b.style.roofTrimStair || 'spruce_stairs', { facing: 'north', half: 'top', role: 'trim' });
      b.set(x, 5, -hd - 1, b.style.roofTrimStair || 'spruce_stairs', { facing: 'south', half: 'top', role: 'trim' });
    }
    // Jettied upper alchemy attic (+1 overhang!)
    b.texturedWallBox(-hw - 1, 7, -hd - 1, hw + 1, 10, hd + 1, b.style.wallAlt, [b.style.wall], b.style.pillar, rng);
    // Side alchemy bay wing
    b.texturedWallBox(bayX1, 2, -2, bayX2, 5, 3, b.style.wall, wallAlts, b.style.pillar, rng);
    b.clear(m > 0 ? hw : -hw, 2, -1, m > 0 ? hw : -hw, 4, 2);

    b.doorway(0, 2, hd, 'south', true, true);
    b.recessedWindow(-hw + 2, 3, hd, 2, 2, 'x', 'south', { flowerBlock: 'flower_blue' });
    b.recessedWindow(2, 3, hd, 2, 2, 'x', 'south', { flowerBlock: 'flower_red' });
    b.recessedWindow(-2, 8, hd + 1, 4, 2, 'x', 'south', { flowerBlock: 'flower_gold' });
    b.recessedWindow(m > 0 ? bayX2 : bayX1, 3, 0, 2, 2, 'z', m > 0 ? 'east' : 'west', { flowerBlock: 'flower_blue' });

    // Optional crooked witch-hat side turret
    if (hasTurret) {
      const tx = -m * (hw + 2);
      const tz = -hd + 1;
      b.cylinder(tx, 2, tz, 3.0, 10, b.style.wall, true, { phase: 3, role: 'wall', exteriorWall: true });
      b.circleFloor(tx, 6, tz, 2.3, b.style.floor, { phase: 2, role: 'floor' });
      b.conicalSpire(tx, 12, tz, 3.8, 9);
    }

    // Phase 4: Steep Curved Witch-Gable Swoop Roof + Side Bay Roof + Dormers
    curvedWitchRoof(b, -hw - 1, 11, -hd - 1, hw + 1, hd + 1, 'z', roofLift);
    b.gabledRoof(bayX1, 6, -2, bayX2, 3, 'x', 1, false);
    // Projecting attic dormer(s) piercing side slope
    for (let d = 0; d < dormers; d++) {
      const dz = d === 0 ? 1 : -3;
      const dxEdge = m > 0 ? -hw - 1 : hw + 1;
      b.fill(dxEdge - m, 11, dz - 1, dxEdge + m, 13, dz + 1, b.style.wallAlt, { phase: 3, role: 'wallAlt' });
      b.set(dxEdge - m, 12, dz, b.style.glass, { phase: 3, role: 'glass', exteriorWall: true });
      b.gabledRoof(dxEdge - m, 14, dz - 1, dxEdge + m, dz + 1, 'x', 1, false);
    }
    // Porch overhanging awning
    b.fill(-3, 5, hd + 1, 3, 5, hd + 3, b.style.roofSlab, { phase: 4, role: 'roof', half: 'bottom' });

    // Phase 5: Crooked smoking chimney, hanging porch cauldron, crooked lantern posts & swamp trees
    crookedChimney(b, m * (hw - 1), 2, 16 + roofLift, -hd + 1, m, b.style.foundation, b.style.accent);
    b.phase(5);
    b.set(-2, 2, hd + 3, b.style.fence);
    b.set(-2, 3, hd + 3, b.style.fence);
    b.set(-2, 4, hd + 3, b.style.fence);
    b.set(2, 2, hd + 3, b.style.fence);
    b.set(2, 3, hd + 3, b.style.fence);
    b.set(2, 4, hd + 3, b.style.fence);
    b.set(0, 4, hd + 3, 'chain');
    b.set(0, 3, hd + 3, b.style.light, { role: 'light', half: 'top' });
    b.set(2, 2, hd + 2, 'cauldron', { tip: 'Bubbling witch porch cauldron' });
    b.set(-2, 2, hd + 2, 'barrel');
    b.set(-m * (hw + 2), 1, hd + 2, 'lily_pad');
    b.lanternPost(m * (hw + 3), 0, hd + 3, 3);
    b.tree(-m * (hw + 3), 0, -hd - 1, 5, b.style.foliage, variant === 4 ? 'spruce' : 'oak');
    b.bush(m * (hw + 2), 1, 4, 'azalea_leaves');

    // Phase 6: Full ground + alchemy attic interiors
    b.furnishRoom(-hw + 2, 1, -hd + 2, hw - 2, hd - 2, rng, { bed: false });
    b.furnishRoom(-hw + 1, 6, -hd + 1, hw - 1, hd - 1, rng, { kitchen: false });
    b.phase(6);
    b.set(m > 0 ? bayX1 + 2 : bayX2 - 2, 2, 0, 'enchanting_table');
    b.set(m > 0 ? bayX1 + 2 : bayX2 - 2, 2, 1, 'cauldron');
    b.set(0, 7, -hd + 1, 'bookshelf');
    b.set(1, 7, -hd + 1, 'bookshelf');
    return b;
  }

  // =========================================================================
  // 2. BOTANICAL GLASSHOUSE COTTAGE
  // Cottage fused with domed/arched glass conservatory & hanging moss/azalea
  // =========================================================================
  if (arch === 'botanical_glasshouse_cottage') {
    const hw = Number(p.hw ?? 5);
    const hd = Number(p.hd ?? 5);
    const domeMode = Boolean(p.domeMode);
    const greenW = Number(p.greenW ?? 6);
    const greenH = Number(p.greenH ?? 5);

    const gx1 = m > 0 ? hw : -hw - greenW;
    const gx2 = m > 0 ? hw + greenW : -hw;
    const gcx = Math.round((gx1 + gx2) / 2);

    // Phase 1: Cottage stone base + conservatory planter foundation
    b.groundPad(-hw - greenW - 2, -hd - 3, hw + greenW + 2, hd + 5, 0, b.style.ground);
    b.phase(1);
    b.fill(-hw, 1, -hd, hw, 1, hd, b.style.foundation, { role: 'foundation' });
    if (domeMode) {
      b.circleFloor(gcx, 1, 0, greenW / 2 + 1.2, b.style.foundation, { role: 'foundation' });
    } else {
      b.fill(gx1, 1, -hd + 1, gx2, 1, hd - 1, b.style.foundation, { role: 'foundation' });
    }

    // Phase 2: Main cottage floor, upper reading loft & conservatory stone path + water trough
    b.phase(2);
    b.fill(-hw + 1, 1, -hd + 1, hw - 1, 1, hd - 1, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, 6, -hd + 1, hw - 1, 6, hd - 1, b.style.floor, { role: 'floor' });
    b.fill(gx1 + 1, 1, -1, gx2 - 1, 1, 1, b.style.path, { role: 'path' });
    // Interior irrigated planter trenches
    b.fill(gx1 + 1, 1, -hd + 2, gx2 - 1, 1, -2, 'farmland');
    b.fill(gx1 + 1, 1, 2, gx2 - 1, 1, hd - 2, 'moss_block');
    b.set(gcx, 1, 0, 'water');
    spiralStair(b, -m * (hw - 2), 2, 6, -hd + 2, b.style.trimSlab || 'oak_slab');

    // Phase 3: Cottage textured walls + arched/domed glasshouse walls with structural ribs
    b.texturedWallBox(-hw, 2, -hd, hw, 5, hd, b.style.wall, [b.style.wallAlt, 'diorite'], b.style.pillar, rng, {
      gradientBase: [b.style.foundation],
    });
    b.texturedWallBox(-hw, 7, -hd, hw, 9, hd, b.style.wallAlt, [b.style.wall], b.style.pillar, rng);
    b.doorway(0, 2, hd, 'south', true, true);
    b.recessedWindow(-hw + 2, 3, hd, 2, 2, 'x', 'south', { flowerBlock: 'flower_red' });
    b.recessedWindow(-2, 7, hd, 4, 2, 'x', 'south', { flowerBlock: 'flower_gold' });

    // Open arched portal connecting cottage directly into the glasshouse
    b.clear(m > 0 ? hw : -hw, 2, -1, m > 0 ? hw : -hw, 4, 1);

    // Conservatory glass walls
    b.phase(3);
    if (domeMode) {
      const r = Math.floor(greenW / 2) + 1;
      b.cylinder(gcx, 2, 0, r, 1, b.style.foundation, true, { role: 'foundation', exteriorWall: true });
      b.cylinder(gcx, 3, 0, r, greenH - 2, b.style.glass, true, { role: 'glass', exteriorWall: true });
      // Vertical structural mullions at cardinal points
      for (let y = 2; y <= greenH + 1; y++) {
        b.set(gcx, y, -r, b.style.trim, { role: 'trim' });
        b.set(gcx, y, r, b.style.trim, { role: 'trim' });
        b.set(gcx + m * r, y, 0, b.style.trim, { role: 'trim' });
      }
      b.clear(m > 0 ? hw : -hw, 2, -1, m > 0 ? hw : -hw, 4, 1);
    } else {
      b.hollowBox(gx1, 2, -hd + 1, gx2, 2, hd - 1, b.style.foundation, { role: 'foundation', exteriorWall: true });
      b.hollowBox(gx1, 3, -hd + 1, gx2, greenH, hd - 1, b.style.glass, { role: 'glass', exteriorWall: true });
      // Ribbed mullions every 2 blocks
      for (let x = gx1; x <= gx2; x += 2) {
        b.fill(x, 2, -hd + 1, x, greenH, -hd + 1, b.style.trim, { role: 'trim' });
        b.fill(x, 2, hd - 1, x, greenH, hd - 1, b.style.trim, { role: 'trim' });
      }
      b.clear(m > 0 ? hw : -hw, 2, -1, m > 0 ? hw : -hw, 4, 1);
      b.doorway(gcx, 2, hd - 1, 'south', false, true);
    }

    // Phase 4: Pitched cottage roof + Glass Vault / Hemispherical Glass Dome with ribs!
    b.gabledRoof(-hw, 10, -hd, hw, hd, 'x', 1, true);
    b.phase(4);
    if (domeMode) {
      const r = Math.floor(greenW / 2) + 1;
      b.dome(gcx, greenH + 1, 0, r, b.style.glass, true, { role: 'glass' });
      // Ribbed skylight cap & finial
      b.set(gcx, greenH + 1 + r, 0, b.style.roofTrim, { role: 'roofTrim' });
      b.set(gcx, greenH + 2 + r, 0, b.style.light, { role: 'light', half: 'bottom' });
    } else {
      // Curved glass barrel-vault roof across conservatory
      const halfSpan = hd - 1;
      for (let dz = -halfSpan; dz <= halfSpan; dz++) {
        const u = dz / Math.max(1, halfSpan);
        const archY = greenH + 1 + Math.round((1 - u * u) * 3);
        for (let x = gx1; x <= gx2; x++) {
          const isRib = x === gx1 || x === gx2 || (x - gx1) % 2 === 0;
          b.set(x, archY, dz, isRib ? b.style.trim : b.style.glass, {
            role: isRib ? 'trim' : 'glass',
            tip: isRib ? 'Conservatory arched roof rib' : 'Curved glasshouse vault pane',
          });
        }
      }
    }

    // Phase 5: Hanging moss/azalea chandeliers inside conservatory, brick chimney, garden path & flowers
    b.chimney(-m * (hw - 1), 2, 16, -hd + 1);
    b.phase(5);
    // Hanging indoor botanical vines & lanterns
    b.set(gcx, greenH + 2, 0, 'chain');
    b.set(gcx, greenH + 1, 0, b.style.foliage);
    b.set(gcx, greenH, 0, b.style.light, { role: 'light', half: 'top' });
    for (let x = gx1 + 1; x <= gx2 - 1; x++) {
      if ((x + variant) % 2 === 0) {
        b.setIfEmpty(x, 2, -hd + 2, 'wheat');
        b.setIfEmpty(x, 2, hd - 2, 'flower_red');
      } else {
        b.setIfEmpty(x, 2, -hd + 2, 'carrot_crop');
        b.setIfEmpty(x, 2, hd - 2, 'flower_blue');
      }
    }
    // Small indoor blossom sapling inside conservatory
    if (domeMode) {
      b.set(gcx + m, 2, -1, b.style.pillar, { axis: 'y' });
      b.set(gcx + m, 3, -1, b.style.pillar, { axis: 'y' });
      b.fill(gcx + m - 1, 4, -2, gcx + m + 1, 4, 0, b.style.foliage);
    }
    // Outdoor stone garden walkway & potting bench
    b.fill(-1, 0, hd + 1, 1, 0, hd + 4, b.style.path, { role: 'path' });
    b.set(-m * (hw - 1), 2, hd + 1, 'barrel');
    b.set(-m * (hw - 2), 2, hd + 1, 'flower_gold');
    b.lanternPost(-m * (hw + 1), 0, hd + 3, 3);
    b.tree(-m * (hw + 3), 0, -2, 5, b.style.foliage, variant === 1 ? 'cherry' : 'oak');

    // Phase 6: Furnished cottage rooms + conservatory gardener's bench
    b.furnishRoom(-hw + 2, 1, -hd + 2, hw - 2, hd - 2, rng, { bed: false });
    b.furnishRoom(-hw + 2, 6, -hd + 2, hw - 2, hd - 2, rng, { kitchen: false });
    b.phase(6);
    b.set(gcx - m, 2, 0, 'crafting_table');
    b.set(gcx - m, 2, 1, 'chest', { facing: 'south' });
    return b;
  }

  // =========================================================================
  // 3. HOBBIT CLOVER BURROW
  // Multi-chamber hillside hobbit burrow with 3 circular timber portals & turf roof
  // =========================================================================
  if (arch === 'hobbit_clover_burrow') {
    const spanX = Number(p.spanX ?? 10);
    const depthZ = Number(p.depthZ ?? 7);
    const twoTier = Boolean(p.twoTier);
    const hasBrook = Boolean(p.hasBrook);
    const roofCrop = Boolean(p.roofCrop);
    const turfMat = b.style.roof; // grass_block, moss_block, or snow_block

    b.groundPad(-spanX - 3, -depthZ - 3, spanX + 3, depthZ + 6, 0, b.style.ground);

    // Phase 1: Stone retaining walls, terraced garden patio & optional brook
    b.phase(1);
    b.fill(-spanX, 1, -depthZ, spanX, 1, depthZ - 2, b.style.foundation, { role: 'foundation' });
    // Sculpted cobblestone patio curving in front of the 3 clover portals
    b.circleFloor(0, 0, depthZ, 6, b.style.path, { role: 'path' });
    if (hasBrook) {
      b.fill(-spanX - 2, 0, depthZ + 2, spanX + 2, 0, depthZ + 4, 'water');
    }

    // Phase 2: Warm plank floors across all 3 clover chambers + wooden deck
    b.phase(2);
    b.fill(-spanX + 1, 1, -depthZ + 1, spanX - 1, 1, depthZ - 3, b.style.floor, { role: 'floor' });
    b.fill(-3, 1, depthZ - 2, 3, 1, depthZ, b.style.floor, { role: 'floor' });
    if (twoTier) {
      b.fill(-5, 6, -depthZ + 1, 5, 6, 0, b.style.floor, { role: 'floor' });
      spiralStair(b, m * 3, 2, 6, -depthZ + 3, b.style.trimSlab || 'oak_slab');
    }
    if (hasBrook) {
      // Mini arched footbridge across shire brook
      for (let z = depthZ + 1; z <= depthZ + 5; z++) {
        const lift = z === depthZ + 3 ? 2 : 1;
        b.fill(-1, lift, z, 1, lift, z, b.style.trimSlab || 'spruce_slab', { half: 'bottom' });
        b.set(-2, lift + 1, z, b.style.fence, { phase: 5 });
        b.set(2, lift + 1, z, b.style.fence, { phase: 5 });
      }
    }

    // Phase 3: Interconnected clover chambers + 3 DISTINCT CIRCULAR TIMBER PORTALS!
    b.texturedWallBox(-spanX, 2, -depthZ, spanX, 5, depthZ - 2, b.style.wall, [b.style.wallAlt], b.style.pillar, rng, {
      gradientBase: [b.style.foundation],
    });
    // Central projecting clover bay
    b.texturedWallBox(-4, 2, depthZ - 2, 4, 6, depthZ, b.style.wallAlt, [b.style.wall], b.style.pillar, rng);
    b.clear(-3, 2, depthZ - 2, 3, 5, depthZ - 2);

    // 1) Central large circular Hobbit Door portal (radius 2)
    circularPortal(b, 0, 1, depthZ, 2, 'south', true, b.style.pillar, b.style.wall);
    // 2) West flanking circular porthole bay (radius 2)
    circularPortal(b, -spanX + 3, 1, depthZ - 2, 2, 'south', false, b.style.pillar, b.style.glass);
    // 3) East flanking circular porthole bay (radius 2)
    circularPortal(b, spanX - 3, 1, depthZ - 2, 2, 'south', false, b.style.pillar, b.style.glass);

    if (twoTier) {
      // Upper 2nd-tier attic burrow portal!
      b.texturedWallBox(-5, 7, -depthZ + 1, 5, 10, 0, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
      circularPortal(b, 0, 6, 0, 2, 'south', true, b.style.pillar, b.style.wallAlt);
    }

    // Phase 4: Sculpted rolling organic grass/moss turf hill mound covering all 3 clover domes!
    b.phase(4);
    const hillPeakY = twoTier ? 13 : 9;
    for (let x = -spanX - 2; x <= spanX + 2; x++) {
      for (let z = -depthZ - 2; z <= depthZ + 1; z++) {
        // Skip directly over the front circular portal faces
        if (z > depthZ - 2 && Math.abs(x) > 4) continue;
        const nx = x / (spanX + 2.2);
        const nz = (z + 1) / (depthZ + 2.2);
        const r2 = nx * nx + nz * nz;
        if (r2 > 1.08) continue;
        const domeH = Math.round(Math.sqrt(Math.max(0, 1.08 - r2)) * (hillPeakY - 2)) + 3;
        // Fill turf shell cap (keeping interior hollow!)
        const minSurface = Math.max(twoTier && Math.abs(x) <= 5 && z <= 0 ? 11 : 6, domeH - 1);
        for (let y = minSurface; y <= domeH; y++) {
          const isTop = y === domeH;
          b.set(x, y, z, isTop ? turfMat : 'dirt', {
            role: isTop ? 'roof' : 'foundation',
            tip: isTop ? 'Sculpted rolling hobbit turf roof' : 'Sub-turf earth fill',
          });
        }
        // Taper grassy side slopes down to ground around back & flanks
        if (r2 > 0.72 && z < depthZ - 2) {
          for (let y = 1; y <= domeH; y++) {
            b.setIfEmpty(x, y, z, y === domeH ? turfMat : 'dirt', { phase: 4 });
          }
        }
      }
    }

    // Phase 5: Crooked brick chimney piercing hillcrest, hilltop tree/crops, garden fences & wildflowers
    crookedChimney(b, m * 3, 2, hillPeakY + 3, -2, m, b.style.accent, 'cobblestone');
    b.phase(5);
    if (roofCrop) {
      for (let x = -4; x <= 4; x++) {
        b.set(x, hillPeakY, -1, 'farmland');
        b.set(x, hillPeakY + 1, -1, 'wheat');
      }
    } else {
      // Iconic Shire tree rooted right onto the turf hillcrest!
      b.tree(-m * 3, hillPeakY - 1, -2, 4, b.style.foliage, variant === 2 ? 'cherry' : variant === 5 ? 'spruce' : 'oak');
    }
    // Wildflowers & rustic fence framing the curved shire patio
    for (let x = -spanX + 1; x <= spanX - 1; x += 2) {
      b.setIfEmpty(x, 1, depthZ + 1, x % 4 === 0 ? 'flower_gold' : 'flower_red');
      if (Math.abs(x) >= 5) {
        b.setIfEmpty(x, 1, depthZ - 1, b.style.fence, { role: 'fence' });
      }
    }
    b.lanternPost(-4, 0, depthZ + 2, 2);
    b.lanternPost(4, 0, depthZ + 2, 2);
    b.set(-2, 2, depthZ + 1, 'barrel');
    b.set(2, 2, depthZ + 1, 'table');

    // Phase 6: Three interconnected cozy furnished clover chambers!
    b.furnishRoom(-spanX + 2, 1, -depthZ + 2, -4, depthZ - 4, rng, { kitchen: false }); // West bedroom
    b.furnishRoom(-3, 1, -depthZ + 2, 3, depthZ - 2, rng, { bed: false }); // Central hearth & dining
    b.furnishRoom(4, 1, -depthZ + 2, spanX - 2, depthZ - 4, rng, { bed: false, kitchen: false }); // East study
    if (twoTier) {
      b.furnishRoom(-4, 6, -depthZ + 2, 4, -2, rng, { kitchen: false });
    }
    return b;
  }

  // =========================================================================
  // 4. MUSHROOM CANOPY COTTAGE
  // Giant sculpted mushroom manor with tiered cap chambers, spiral stair & fairy bridge
  // =========================================================================
  if (arch === 'mushroom_canopy_cottage') {
    const capR = Number(p.capR ?? 7);
    const stemH = Number(p.stemH ?? 7);
    const tripleTier = Boolean(p.tripleTier);
    const capBlock = String(p.capBlock || 'mushroom_red');
    const spotBlock = String(p.spotBlock || 'white_concrete');
    const stemR = 3.4;
    const satX = m * (capR + 4);
    const satZ = -1;

    b.groundPad(-capR - 6, -capR - 3, capR + 8, capR + 5, 0, b.style.ground);

    // Phase 1: Flaring mossy root buttresses + satellite mushroom base + optional fairy ring
    b.phase(1);
    b.circleFloor(0, 1, 0, stemR + 1.4, b.style.foundation, { role: 'foundation' });
    // 4 Organic flaring root buttresses
    for (const [rx, rz] of [
      [4, 0],
      [-4, 0],
      [0, 4],
      [0, -4],
    ]) {
      b.fill(rx - 1, 1, rz - 1, rx + 1, 2, rz + 1, b.style.wall, { role: 'wall' });
    }
    b.circleFloor(satX, 1, satZ, 2.5, b.style.foundation, { role: 'foundation' });
    if (variant === 3) {
      // Fairy-ring lily pond encircling base
      b.cylinder(0, 0, 0, capR + 1, 1, 'water', true);
    }

    // Phase 2: Ground stem floor, upper vaulted cap chamber deck & elevated fairy bridge!
    b.phase(2);
    b.circleFloor(0, 1, 0, stemR, b.style.floor, { role: 'floor' });
    const capFloorY = stemH + 1;
    b.circleFloor(0, capFloorY, 0, capR - 1.2, b.style.floor, { role: 'floor' });
    // External wrap timber balcony around stem under cap
    b.cylinder(0, capFloorY, 0, capR - 0.2, 1, b.style.trimSlab || 'oak_slab', true, { role: 'trim' });
    // Spiral timber staircase wrapping up the exterior/interior stem
    spiralStair(b, 0, 2, capFloorY, 0, b.style.trimSlab || 'oak_slab');
    // Satellite platform
    b.circleFloor(satX, capFloorY - 2, satZ, 3.0, b.style.floor, { role: 'floor' });
    // Whimsical suspension fairy bridge linking main cap balcony to satellite mushroom!
    b.suspensionBridge(m * (capR - 1), capFloorY, 0, satX - m * 2, capFloorY - 2, satZ, {
      deckSlab: b.style.trimSlab || 'oak_slab',
      postMat: b.style.fence,
      sag: 1.2,
      width: 2,
    });

    // Phase 3: Hollow sculpted tapering mushroom stem + satellite stem + glowing windows
    b.phase(3);
    for (let y = 2; y <= stemH; y++) {
      const taper = y <= 3 ? stemR + 0.4 : y >= stemH - 1 ? stemR - 0.3 : stemR;
      b.cylinder(0, y, 0, taper, 1, y % 3 === 0 ? b.style.wallAlt : b.style.wall, true, {
        role: 'wall',
        exteriorWall: true,
      });
    }
    b.doorway(0, 2, Math.round(stemR), 'south', true, true);
    b.set(-2, 4, Math.round(stemR), b.style.glass, { role: 'glass', exteriorWall: true });
    b.set(2, 4, Math.round(stemR), b.style.glass, { role: 'glass', exteriorWall: true });
    // Satellite stem
    b.cylinder(satX, 2, satZ, 2.0, capFloorY - 2, b.style.wall, true, { role: 'wall', exteriorWall: true });
    b.doorway(satX, 2, satZ + 2, 'south', false, false);

    // Phase 4: Sculpted domed giant mushroom cap with recessed gill chamber, organic spots & dormer!
    b.phase(4);
    const capH = 6;
    for (let dy = 0; dy <= capH; dy++) {
      const t = dy / capH;
      const r = capR * Math.cos(t * Math.PI * 0.46) + (dy === 0 ? 0.5 : 0);
      const rCeil = Math.ceil(r);
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        for (let dz = -rCeil; dz <= rCeil; dz++) {
          const dist = Math.sqrt(dx * dx + dz * dz);
          if (dist <= r + 0.35 && (dy === capH || dist >= r - 1.15)) {
            const isSpot = (Math.abs(dx * 3 + dz * 5 + dy * 7) % 11 === 0) && dy >= 1;
            b.set(dx, capFloorY + dy, dz, isSpot ? spotBlock : capBlock, {
              role: isSpot ? 'roofTrim' : 'roof',
              exteriorWall: true,
            });
          } else if (dy === 0 && dist < r - 1.15 && dist > stemR) {
            // Underside pale mushroom gills
            b.set(dx, capFloorY - 1, dz, 'bone_block', { role: 'wallAlt' });
          }
        }
      }
    }
    // Cut vaulted dormer window into front of giant mushroom cap!
    b.clear(-1, capFloorY + 1, capR - 2, 1, capFloorY + 3, capR + 1);
    b.fill(-1, capFloorY + 1, capR - 1, 1, capFloorY + 2, capR - 1, b.style.glass, { phase: 3, role: 'glass' });
    b.set(-2, capFloorY + 1, capR - 1, b.style.trim, { phase: 3 });
    b.set(2, capFloorY + 1, capR - 1, b.style.trim, { phase: 3 });
    b.fill(-2, capFloorY + 3, capR - 1, 2, capFloorY + 3, capR, b.style.roofSlab, { half: 'bottom' });

    // Satellite mushroom cap
    b.dome(satX, capFloorY - 1, satZ, 3.6, capBlock, true, { role: 'roof' });
    b.set(satX, capFloorY + 3, satZ, spotBlock, { role: 'roofTrim' });

    // Optional 3rd towering spire cap on Variant 2!
    if (tripleTier) {
      b.cylinder(0, capFloorY + capH, 0, 2.0, 4, b.style.wall, true, { phase: 3 });
      b.dome(0, capFloorY + capH + 3, 0, 4.2, capBlock, true, { phase: 4, role: 'roof' });
      b.set(0, capFloorY + capH + 8, 0, 'glowstone', { phase: 5 });
    }

    // Phase 5: Dangling glowing spore lanterns under gills, balcony railings & miniature baby shrooms
    b.phase(5);
    for (const [lx, lz] of [
      [capR - 1, 0],
      [-(capR - 1), 0],
      [0, capR - 1],
      [0, -(capR - 1)],
    ]) {
      b.set(lx, capFloorY - 2, lz, 'chain');
      b.set(lx, capFloorY - 3, lz, b.style.light, { role: 'light', half: 'top', tip: 'Dangling spore lantern' });
    }
    // Balcony guard fence
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const fx = Math.round(Math.cos(ang) * (capR - 0.5));
      const fz = Math.round(Math.sin(ang) * (capR - 0.5));
      b.setIfEmpty(fx, capFloorY + 1, fz, b.style.fence, { role: 'fence' });
    }
    // Cute baby toadstool beside entry
    b.set(-m * 5, 1, 4, 'mushroom_stem');
    b.set(-m * 5, 2, 4, 'mushroom_stem');
    b.fill(-m * 5 - 1, 3, 3, -m * 5 + 1, 3, 5, capBlock);
    b.set(-m * 5, 4, 4, spotBlock);
    b.set(m * 3, 1, 5, 'flower_red');
    b.set(-m * 3, 1, 5, 'flower_gold');

    // Phase 6: Stem ground parlor + upper vaulted cap bedroom & arcane loft
    b.furnishRoom(-2, 1, -2, 2, 2, rng, { bed: false, table: false });
    b.furnishRoom(-capR + 3, capFloorY, -capR + 3, capR - 3, capR - 3, rng, { kitchen: false });
    b.phase(6);
    b.set(satX, capFloorY - 1, satZ, 'enchanting_table');
    b.set(satX, 2, satZ, 'cauldron');
    return b;
  }

  // =========================================================================
  // 5. LAKESIDE STILT BOATHOUSE
  // Over-water timber house on stone piers, covered boat slipway, hoist crane & dock arch
  // =========================================================================
  if (arch === 'lakeside_stilt_boathouse') {
    const hw = Number(p.hw ?? 6);
    const hd = Number(p.hd ?? 6);
    const dualSlip = Boolean(p.dualSlip);
    const pagoda = Boolean(p.pagoda);
    const cupola = Boolean(p.cupola);

    // Phase 1: Deep open lake water basin + heavy stone foundation piers plunging underwater
    b.phase(1);
    b.fill(-hw - 4, -1, -hd - 3, hw + 5, -1, hd + 7, 'sand');
    b.fill(-hw - 4, 0, -hd - 3, hw + 5, 0, hd + 7, 'water');
    // Deep stone piers supporting the entire boathouse & dock
    const pierXs = [-hw, -2, 2, hw];
    const pierZs = [-hd, 0, hd, hd + 5];
    for (const px of pierXs) {
      for (const pz of pierZs) {
        if (pz === hd + 5 && Math.abs(px) > 3) continue;
        b.fill(px, -1, pz, px, 2, pz, b.style.foundation, { role: 'foundation' });
        b.set(px, 3, pz, b.style.pillar, { axis: 'y', role: 'pillar' });
      }
    }

    // Phase 2: Pier catwalks around covered boat slipway + upper living floor deck!
    b.phase(2);
    // Boat slipway runs along Z inside x in [-2..2] (or [-3..3] for dualSlip)
    const slipHalf = dualSlip ? 3 : 2;
    // Left & right dock walkways at y = 1 (just above waterline)
    b.fill(-hw, 1, -hd, -slipHalf - 1, 1, hd + 5, b.style.floor, { role: 'floor' });
    b.fill(slipHalf + 1, 1, -hd, hw, 1, hd + 5, b.style.floor, { role: 'floor' });
    b.fill(-hw, 1, -hd, hw, 1, -hd + 2, b.style.floor, { role: 'floor' }); // Back mooring quay
    // Upper boathouse living deck spanning directly over the covered slipway at y = 5!
    b.fill(-hw, 5, -hd, hw, 5, hd, b.style.floor, { role: 'floor' });
    // Exterior staircase climbing from dock to living floor
    for (let s = 0; s < 4; s++) {
      b.set(m * (hw - 1), 2 + s, hd + 4 - s, b.style.roofTrimStair || 'spruce_stairs', {
        facing: 'north',
        half: 'bottom',
        tip: 'Dock stair climbing to boathouse living deck',
      });
    }

    // Phase 3: Lower arched boat slipway walls + upper timber boathouse living quarters
    b.phase(3);
    // Lower side walls enclosing the covered boat tunnel
    b.fill(-hw, 2, -hd, -hw, 4, hd, b.style.wall, { role: 'wall', exteriorWall: true });
    b.fill(hw, 2, -hd, hw, 4, hd, b.style.wall, { role: 'wall', exteriorWall: true });
    b.fill(-hw, 2, -hd, hw, 4, -hd, b.style.wall, { role: 'wall', exteriorWall: true });
    // Arched slipway portal frame at south entrance (z = hd)
    for (let x = -slipHalf; x <= slipHalf; x++) {
      b.set(x, 4, hd, b.style.trim, { role: 'trim' });
    }
    b.set(-slipHalf, 3, hd, b.style.roofTrimStair || 'spruce_stairs', { facing: 'west', half: 'top' });
    b.set(slipHalf, 3, hd, b.style.roofTrimStair || 'spruce_stairs', { facing: 'east', half: 'top' });
    if (dualSlip) {
      // Center divider pier between dual boat bays
      b.fill(0, -1, -hd + 2, 0, 4, hd, b.style.pillar, { axis: 'y', role: 'pillar' });
    }

    // Upper living floor textured walls (y = 6..9)
    b.texturedWallBox(-hw, 6, -hd, hw, 9, hd, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.doorway(m * (hw - 2), 6, hd, 'south', true, false);
    b.recessedWindow(-2, 7, hd, 4, 2, 'x', 'south', { flowerBlock: 'flower_blue' });
    b.recessedWindow(-hw, 7, -1, 3, 2, 'z', 'west', { withPlanter: false });
    b.recessedWindow(hw, 7, -1, 3, 2, 'z', 'east', { withPlanter: false });

    // Phase 4: Steep Gabled / Pagoda Boathouse Roof + optional Beacon Cupola
    if (pagoda) {
      b.pagodaRoof(-hw, 10, -hd, hw, hd, 2);
    } else {
      b.gabledRoof(-hw, 10, -hd, hw, hd, 'z', 1, true);
    }
    if (cupola) {
      b.phase(4);
      b.hollowBox(-2, 14, -2, 2, 17, 2, b.style.glass, { role: 'glass' });
      b.pillars(-2, 14, -2, 2, 17, 2, b.style.pillar);
      b.hipRoof(-2, 18, -2, 2, 2, 1);
      b.set(0, 16, 0, 'sea_lantern', { phase: 5, role: 'light' });
    }

    // Phase 5: Projecting Hoist Crane Boom + Curved Dock Lantern Arch + Mooring Barrels & Lily Pads!
    b.phase(5);
    // Projecting timber hoist crane boom jutting out over the slipway entrance
    const craneX = -m * (slipHalf + 1);
    b.fill(craneX, 5, hd, craneX, 11, hd, b.style.pillar, { axis: 'y', role: 'pillar' });
    b.fill(craneX, 11, hd, craneX, 11, hd + 4, b.style.trim, { role: 'trim', tip: 'Hoist crane horizontal boom' });
    b.set(craneX, 10, hd + 1, b.style.fence);
    b.set(craneX, 10, hd + 4, 'chain', { tip: 'Hoist crane pulley chain' });
    b.set(craneX, 9, hd + 4, 'chain');
    b.set(craneX, 8, hd + 4, b.style.light, { role: 'light', half: 'top' });

    // Curved Dock Lantern Arch framing the pier entrance at z = hd + 5
    const archZ = hd + 5;
    b.fill(-slipHalf - 1, 2, archZ, -slipHalf - 1, 5, archZ, b.style.pillar, { axis: 'y' });
    b.fill(slipHalf + 1, 2, archZ, slipHalf + 1, 5, archZ, b.style.pillar, { axis: 'y' });
    b.fill(-slipHalf - 1, 6, archZ, slipHalf + 1, 6, archZ, b.style.trim);
    b.fill(-slipHalf, 7, archZ, slipHalf, 7, archZ, b.style.roofSlab, { half: 'bottom' });
    b.set(0, 5, archZ, b.style.light, { role: 'light', half: 'top', tip: 'Dock entrance arch lantern' });
    b.set(-slipHalf - 1, 7, archZ, b.style.light, { role: 'light', half: 'bottom' });
    b.set(slipHalf + 1, 7, archZ, b.style.light, { role: 'light', half: 'bottom' });

    // Pier barrels, tackle chests & floating lily pads
    b.set(-hw + 1, 2, hd + 2, 'barrel');
    b.set(-hw + 1, 2, hd + 3, 'barrel');
    b.set(hw - 1, 2, hd + 2, 'chest', { facing: 'west' });
    b.set(0, 1, hd + 3, 'lily_pad');
    b.set(1, 1, hd + 6, 'lily_pad');
    b.set(-2, 1, hd + 6, 'lily_pad');

    // Phase 6: Warm navigator's boathouse living interior + dock slip storage
    b.furnishRoom(-hw + 2, 5, -hd + 2, hw - 2, hd - 2, rng);
    b.phase(6);
    b.set(-hw + 1, 2, -hd + 1, 'barrel');
    b.set(hw - 1, 2, -hd + 1, 'crafting_table');
    return b;
  }

  // =========================================================================
  // 6. ELVEN TREETOP SPIRE
  // Graceful curved elven pavilion with sweeping upturned petal roofs, lattice balcony & crystals
  // =========================================================================
  if (arch === 'elven_treetop_spire') {
    const r = Number(p.radius ?? 6);
    const baseY = Number(p.baseY ?? 6);
    const tiers = Number(p.tiers ?? 2);

    b.groundPad(-r - 5, -r - 5, r + 5, r + 5, 0, b.style.ground);

    // Phase 1: Sweeping organic curving tree-bough / elven stone buttress arches rising to baseY!
    b.phase(1);
    b.circleFloor(0, 1, 0, r + 1.5, b.style.foundation, { role: 'foundation' });
    // Central slender trunk core
    b.cylinder(0, 1, 0, 2.2, baseY, b.style.pillar, true, { role: 'pillar' });
    // 4 Sweeping curved outer buttress arches flaring outward at base and curving gracefully up to platform rim
    const arms: [number, number][] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [ax, az] of arms) {
      for (let y = 1; y <= baseY; y++) {
        const frac = (y - 1) / Math.max(1, baseY - 1);
        const rad = Math.round(r + 2 - Math.sin(frac * Math.PI * 0.65) * 2.5);
        b.set(ax * rad, y, az * rad, b.style.pillar, { axis: 'y', role: 'pillar' });
        b.set(ax * (rad - 1), y, az * (rad - 1), b.style.trim, { role: 'trim' });
      }
    }

    // Phase 2: Circular elevated pavilion deck + outer open lattice balcony + spiral stair core
    b.phase(2);
    b.circleFloor(0, baseY, 0, r + 1.2, b.style.floor, { role: 'floor' });
    spiralStair(b, 0, 1, baseY + 5, 0, b.style.trimSlab || 'birch_slab');
    if (tiers >= 3) {
      b.circleFloor(0, baseY + 6, 0, r - 1.5, b.style.floor, { role: 'floor' });
    }

    // Phase 3: Pointed Elven Archways & Recessed Glazed Sanctum Walls
    b.phase(3);
    const wallR = r - 1.2;
    b.cylinder(0, baseY + 1, 0, wallR, 5, b.style.wall, true, { role: 'wall', exteriorWall: true });
    // Carve 4 pointed tall elven arched openings at N/S/E/W
    for (const [ax, az] of arms) {
      const px = Math.round(ax * wallR);
      const pz = Math.round(az * wallR);
      b.clear(px - (az !== 0 ? 1 : 0), baseY + 1, pz - (ax !== 0 ? 1 : 0), px + (az !== 0 ? 1 : 0), baseY + 4, pz + (ax !== 0 ? 1 : 0));
      b.set(px, baseY + 4, pz, b.style.glass, { role: 'glass' });
      b.set(px, baseY + 5, pz, b.style.trim, { role: 'trim' });
    }
    b.doorway(0, baseY + 1, Math.round(wallR), 'south', false, false);

    if (tiers >= 3) {
      b.cylinder(0, baseY + 7, 0, wallR - 1.5, 4, b.style.wallAlt, true, { role: 'wallAlt', exteriorWall: true });
      b.clear(0, baseY + 7, Math.round(wallR - 1.5), 0, baseY + 9, Math.round(wallR - 1.5));
    }

    // Phase 4: Sweeping Upturned Elven Petal Roofs + Soaring Crystal Needle Finial!
    b.phase(4);
    const roofBaseY = tiers >= 3 ? baseY + 11 : baseY + 6;
    // Lower sweeping flared petal eaves above main balcony
    const petalSpan = r + 3;
    for (const [ax, az] of arms) {
      for (let d = 1; d <= petalSpan; d++) {
        // Concave upturned curve: dips slightly then curls gracefully upward at the tips!
        const curl = d >= petalSpan - 1 ? 2 : d >= petalSpan - 2 ? 1 : 0;
        const y = baseY + 6 + Math.max(0, Math.round((petalSpan - d) * 0.45)) + curl;
        const px = ax * d;
        const pz = az * d;
        b.set(px, y, pz, b.style.roofTrim, { role: 'roofTrim', tip: 'Sweeping upturned elven petal rib' });
        if (d < petalSpan) {
          b.set(px + az, y, pz + ax, b.style.roofSlab, { role: 'roof', half: 'bottom' });
          b.set(px - az, y, pz - ax, b.style.roofSlab, { role: 'roof', half: 'bottom' });
        }
      }
    }
    // Conical sculpted elven spire dome rising to a soaring crystal needle!
    for (let dy = 0; dy <= 9; dy++) {
      const t = dy / 9;
      const rad = (r - 0.5) * Math.pow(1 - t, 1.35);
      if (rad < 0.7) {
        b.set(0, roofBaseY + dy, 0, b.style.accent, { role: 'accent' });
      } else {
        b.cylinder(0, roofBaseY + dy, 0, rad, 1, dy % 2 === 0 ? b.style.roof : b.style.roofTrim, true, {
          role: dy % 2 === 0 ? 'roof' : 'roofTrim',
        });
      }
    }
    // Glowing crystal finial needle
    b.set(0, roofBaseY + 10, 0, b.style.accent, { role: 'accent' });
    b.set(0, roofBaseY + 11, 0, b.style.light, { role: 'light', half: 'bottom' });

    // Phase 5: Wrap Lattice Balcony Railings, Hanging Crystal Lanterns & Embracing Elven Foliage!
    b.phase(5);
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      const bx = Math.round(Math.cos(ang) * (r + 1));
      const bz = Math.round(Math.sin(ang) * (r + 1));
      b.setIfEmpty(bx, baseY + 1, bz, a % 3 === 0 ? b.style.trim : b.style.fence, { role: 'fence' });
    }
    // Hanging crystal lanterns suspended beneath each upturned petal tip
    for (const [ax, az] of arms) {
      const tipX = ax * (petalSpan - 1);
      const tipZ = az * (petalSpan - 1);
      b.set(tipX, baseY + 6, tipZ, 'chain');
      b.set(tipX, baseY + 5, tipZ, b.style.light, { role: 'light', half: 'top', tip: 'Elven crystal pendant lantern' });
    }
    // Embracing garden trees & blooms around the base arches
    b.tree(-r - 2, 0, -r + 1, 6, b.style.foliage, variant === 1 ? 'cherry' : variant === 4 ? 'spruce' : 'oak');
    b.tree(r + 2, 0, r - 2, 5, b.style.foliage, variant === 1 ? 'cherry' : 'oak');
    b.set(2, 2, r, 'flower_blue');
    b.set(-2, 2, r, 'flower_gold');

    // Phase 6: Elven sanctum library, enchanting altar & circular seating
    b.furnishRoom(-3, baseY, -3, 3, 3, rng, { kitchen: false });
    b.phase(6);
    b.set(2, baseY + 1, -2, 'enchanting_table');
    b.set(-2, baseY + 1, -2, 'bookshelf');
    b.set(-2, baseY + 2, -2, 'bookshelf');
    if (tiers >= 3) {
      b.furnishRoom(-2, baseY + 6, -2, 2, 2, rng, { kitchen: false, table: false });
    }
    return b;
  }

  // =========================================================================
  // 7. TIMBER BAKERY SHOPFRONT
  // 2.5-story half-timbered artisan bakery with brick oven chimney, striped awning & cobble patio
  // =========================================================================
  if (arch === 'timber_bakery_shopfront') {
    const hw = Number(p.hw ?? 6);
    const hd = Number(p.hd ?? 5);
    const hasTurret = Boolean(p.hasTurret);
    const steppedGable = Boolean(p.steppedGable);
    const awningA = String(p.awningA || 'red_terracotta');
    const awningB = String(p.awningB || 'white_concrete');

    // Phase 1: Cobblestone café patio & heavy stone-and-brick bakery foundation
    b.groundPad(-hw - 3, -hd - 2, hw + 4, hd + 6, 0, b.style.ground);
    b.phase(1);
    b.fill(-hw, 1, -hd, hw, 1, hd, b.style.foundation, { role: 'foundation' });
    b.fill(-hw - 1, 0, hd + 1, hw + 1, 0, hd + 5, b.style.path, { role: 'path' });
    if (hasTurret) {
      b.circleFloor(m * (hw + 2), 1, hd - 1, 3.3, b.style.foundation, { role: 'foundation' });
    }

    // Phase 2: Bakery shop floor, jettied 2nd-story apartment floor & attic flour loft
    b.phase(2);
    b.fill(-hw + 1, 1, -hd + 1, hw - 1, 1, hd - 1, b.style.floor, { role: 'floor' });
    // Jettied 2nd floor overhangs +1 block over the street!
    b.fill(-hw - 1, 6, -hd - 1, hw + 1, 6, hd + 1, b.style.trim, { role: 'trim' });
    b.fill(-hw, 6, -hd, hw, 6, hd, b.style.floor, { role: 'floor' });
    // Attic flour loft floor at y = 11
    b.fill(-hw, 11, -hd, hw, 11, hd, b.style.floor, { role: 'floor' });
    spiralStair(b, -m * (hw - 2), 2, 11, -hd + 2, b.style.trimSlab || 'oak_slab');

    // Phase 3: Ground bakery shopfront with wide display counter + half-timbered 2nd story
    b.texturedWallBox(-hw, 2, -hd, hw, 5, hd, b.style.foundation, [b.style.accent, 'cobblestone'], b.style.pillar, rng);
    // Open wide bakery shop display counter along front street wall (z = hd)
    b.clear(-hw + 2, 3, hd, 1, 4, hd);
    b.fill(-hw + 2, 2, hd, 1, 2, hd, b.style.trim, { phase: 3, role: 'trim', tip: 'Bakery pastry display counter' });
    b.fill(-hw + 2, 3, hd, 1, 4, hd, 'glass_pane', { phase: 3, role: 'glass' });
    b.doorway(hw - 2, 2, hd, 'south', true, true);

    // Upside-down stair corbels under jettied 2nd floor
    b.phase(3);
    for (let x = -hw; x <= hw; x += 2) {
      b.set(x, 5, hd + 1, b.style.roofTrimStair || 'dark_oak_stairs', { facing: 'north', half: 'top', role: 'trim' });
    }
    // Jettied half-timbered 2nd story (y = 7..10)
    b.texturedWallBox(-hw - 1, 7, -hd - 1, hw + 1, 10, hd + 1, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    // Half-timber vertical & horizontal framing studs on front facade
    for (let x = -hw + 1; x <= hw - 1; x += 3) {
      b.fill(x, 7, hd + 1, x, 10, hd + 1, b.style.trim, { role: 'trim', exteriorWall: true });
    }
    b.recessedWindow(-hw + 2, 8, hd + 1, 3, 2, 'x', 'south', { flowerBlock: 'flower_red' });
    b.recessedWindow(2, 8, hd + 1, 3, 2, 'x', 'south', { flowerBlock: 'flower_gold' });

    if (hasTurret) {
      const tx = m * (hw + 2);
      const tz = hd - 1;
      b.cylinder(tx, 2, tz, 3.0, 11, b.style.wall, true, { phase: 3, role: 'wall', exteriorWall: true });
      b.circleFloor(tx, 6, tz, 2.3, b.style.floor, { phase: 2, role: 'floor' });
      b.dome(tx, 13, tz, 3.4, b.style.roof, true, { phase: 4, role: 'roof' });
      b.set(tx, 17, tz, b.style.light, { phase: 5, role: 'light', half: 'bottom' });
    }

    // Phase 4: Steep Cross-Gabled or Crow-Stepped Bakery Roof + Flour Hoist Dormer
    if (steppedGable) {
      b.steppedGableRoof(-hw - 1, 11, -hd - 1, hw + 1, hd + 1, 'z', b.style.wall, b.style.roofTrimSlab, true);
    } else {
      b.gabledRoof(-hw - 1, 11, -hd - 1, hw + 1, hd + 1, 'x', 1, true);
      // Front attic flour hoist cross-gable
      b.gabledRoof(-2, 11, 0, 2, hd + 2, 'z', 1, false);
      b.set(0, 14, hd + 3, b.style.fence, { phase: 5, tip: 'Attic flour sack hoist beam' });
      b.set(0, 13, hd + 3, 'chain', { phase: 5 });
    }

    // Phase 5: Striped Fabric Shopfront Awning, Massive Brick Oven Chimney & Outdoor Café Patio!
    b.phase(5);
    // Sloped striped bakery awning overhanging front counter (z = hd+1..hd+3)
    for (let x = -hw + 1; x <= 2; x++) {
      const stripe = (x + hw) % 2 === 0 ? awningA : awningB;
      b.set(x, 5, hd + 1, stripe, { tip: 'Striped bakery awning upper slope' });
      b.set(x, 4, hd + 2, stripe, { tip: 'Striped bakery awning mid slope' });
      b.set(x, 4, hd + 3, stripe, { tip: 'Striped bakery awning front valance' });
    }
    b.set(-hw + 1, 2, hd + 3, b.style.fence);
    b.set(-hw + 1, 3, hd + 3, b.style.fence);
    b.set(2, 2, hd + 3, b.style.fence);
    b.set(2, 3, hd + 3, b.style.fence);

    // Massive tapered Brick Oven Chimney on side/rear flank with roaring campfire smoke
    const ox = -m * (hw + 1);
    b.fill(ox - 1, 1, -2, ox + 1, 5, 1, 'bricks', { role: 'accent' });
    b.fill(ox, 6, -1, ox, 18, 0, 'bricks', { role: 'accent' });
    b.set(ox, 19, -1, 'campfire', { tip: 'Baking oven chimney smoke' });

    // Outdoor cobblestone café tables, chairs, wheat sacks & hanging sign lantern
    b.set(-3, 1, hd + 3, 'table');
    b.set(-4, 1, hd + 3, 'chair', { facing: 'east' });
    b.set(-2, 1, hd + 3, 'chair', { facing: 'west' });
    b.set(hw - 1, 1, hd + 2, 'hay_block');
    b.set(hw, 1, hd + 2, 'barrel');
    b.lanternPost(-hw - 1, 0, hd + 4, 3);
    b.lanternPost(hw + 1, 0, hd + 4, 3);
    b.bush(-hw - 1, 1, hd + 1, b.style.foliage);

    // Phase 6: Ground brick bakery ovens + 2nd-story living apartment + attic storage
    b.furnishRoom(-hw + 2, 1, -hd + 2, hw - 2, hd - 2, rng, { bed: false, library: false });
    b.phase(6);
    // Dedicated row of bakery stone ovens & flour barrels
    b.set(-m * (hw - 2), 2, -1, 'furnace', { facing: m > 0 ? 'east' : 'west' });
    b.set(-m * (hw - 2), 2, 0, 'blast_furnace', { facing: m > 0 ? 'east' : 'west' });
    b.set(-m * (hw - 2), 2, 1, 'furnace', { facing: m > 0 ? 'east' : 'west' });
    b.set(0, 2, -hd + 2, 'crafting_table');
    b.furnishRoom(-hw + 1, 6, -hd + 1, hw - 1, hd - 1, rng, { kitchen: false });
    b.furnishRoom(-3, 11, -3, 3, 3, rng, { bed: false, kitchen: false, table: false });
    return b;
  }

  // =========================================================================
  // 8. CLIFFSIDE LANTERN HERMITAGE
  // Vertical cliff-clinging timber hermitage braced by diagonal struts & waterfall cistern
  // =========================================================================
  if (arch === 'cliffside_lantern_hermitage') {
    const hw = Number(p.hw ?? 5);
    const tiers = Number(p.tiers ?? 2);
    const pagoda = Boolean(p.pagoda);
    const cliffMat = String(p.cliffMat || 'stone');
    const wfX = m * (hw + 3); // Waterfall cistern side

    // Phase 1: Sheer multi-layer sculpted cliff face + plunging waterfall cistern pool at base!
    b.groundPad(-hw - 6, -8, hw + 6, 8, 0, b.style.ground);
    b.phase(1);
    const cliffTop = tiers === 3 ? 23 : 18;
    // Sculpted layered cliff wall along rear (z = -8..-2)
    for (let x = -hw - 5; x <= hw + 5; x++) {
      const ridgeVar = Math.round(Math.sin(x * 0.45) * 1.5);
      for (let y = 1; y <= cliffTop + ridgeVar; y++) {
        const zFace = -2 - Math.floor(y / 6) + (Math.abs(x + y) % 5 === 0 ? 1 : 0);
        for (let z = -8; z <= zFace; z++) {
          const mat = y === cliffTop + ridgeVar ? b.style.ground : rng.chance(0.25) ? b.style.foundation : cliffMat;
          b.set(x, y, z, mat, { role: 'foundation' });
        }
      }
    }
    // Deep stone catch-basin cistern below the waterfall
    b.fill(wfX - 2, 0, -2, wfX + 2, 1, 5, b.style.foundation, { role: 'foundation' });
    b.fill(wfX - 1, 1, -1, wfX + 1, 1, 4, 'water', { phase: 5 });

    // Heavy DIAGONAL STONE & TIMBER BRACING STRUTS angling from lower cliff face up to deck!
    const deck1Y = 6;
    for (const sx of [-hw + 1, 0, hw - 1]) {
      for (let step = 0; step < 5; step++) {
        b.set(sx, deck1Y - 5 + step, -2 + step, step < 2 ? b.style.foundation : b.style.pillar, {
          phase: 1,
          role: 'pillar',
          tip: 'Diagonal cliff-bracing structural strut',
        });
        b.set(sx, deck1Y - 4 + step, -2 + step, b.style.trim, { phase: 1, role: 'trim' });
      }
    }

    // Phase 2: Multi-tier cantilevered timber hermitage decks + cliffside wooden stair/ladder
    b.phase(2);
    b.fill(-hw, deck1Y, -3, hw, deck1Y, 4, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, deck1Y + 5, -4, hw - 1, deck1Y + 5, 3, b.style.floor, { role: 'floor' });
    if (tiers === 3) {
      b.fill(-hw + 2, deck1Y + 10, -5, hw - 2, deck1Y + 10, 2, b.style.floor, { role: 'floor' });
    }
    // Zig-zag cantilevered wooden access stair hugging cliff face up to deck1Y
    for (let s = 1; s <= deck1Y; s++) {
      b.set(-m * (hw + 1), s, 4 - Math.floor(s / 2), b.style.trimSlab || 'spruce_slab', { half: 'bottom' });
      b.set(-m * (hw + 2), s + 1, 4 - Math.floor(s / 2), b.style.fence, { phase: 5 });
    }
    spiralStair(b, -m * (hw - 2), deck1Y + 1, deck1Y + (tiers === 3 ? 10 : 5), -2, b.style.trimSlab || 'spruce_slab');

    // Phase 3: Stacked cliff-clinging timber hermitage chambers with panoramic viewing windows
    b.texturedWallBox(-hw, deck1Y + 1, -3, hw, deck1Y + 4, 2, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.doorway(-m * (hw - 2), deck1Y + 1, 2, 'south', true, false);
    b.recessedWindow(-1, deck1Y + 2, 2, 3, 2, 'x', 'south', { flowerBlock: 'flower_blue' });

    b.texturedWallBox(-hw + 1, deck1Y + 6, -4, hw - 1, deck1Y + 9, 1, b.style.wallAlt, [b.style.wall], b.style.pillar, rng);
    b.recessedWindow(-2, deck1Y + 7, 1, 4, 2, 'x', 'south', { flowerBlock: 'flower_gold' });

    if (tiers === 3) {
      b.texturedWallBox(-hw + 2, deck1Y + 11, -5, hw - 2, deck1Y + 14, 0, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
      b.recessedWindow(-1, deck1Y + 12, 0, 2, 2, 'x', 'south', { withPlanter: false });
    }

    // Phase 4: Steep overhanging cliffside roofs tucked seamlessly against the crag!
    const topRoofY = tiers === 3 ? deck1Y + 15 : deck1Y + 10;
    if (pagoda) {
      b.pagodaRoof(-hw + 1, deck1Y + 5, -3, hw - 1, 2, 1);
      b.pagodaRoof(-hw + 1, topRoofY, -4, hw - 1, 1, 2);
    } else {
      b.gabledRoof(-hw + (tiers === 3 ? 2 : 1), topRoofY, -5, hw - (tiers === 3 ? 2 : 1), tiers === 3 ? 0 : 1, 'x', 1, true);
      // Lower cantilevered veranda eave awning
      b.fill(-hw - 1, deck1Y + 5, 3, hw + 1, deck1Y + 5, 4, b.style.roofSlab, { phase: 4, role: 'roof', half: 'bottom' });
    }

    // Phase 5: Plunging Waterfall Cistern Cascade, Dangling Chain Lanterns & Cliff-Crest Pine!
    b.phase(5);
    // Waterfall plunging straight down the cliff beside the hermitage into the cistern basin!
    for (let y = 1; y <= cliffTop - 2; y++) {
      b.set(wfX, y, -1, 'water', { tip: 'Cliff waterfall feeding cistern pool' });
      b.set(wfX, y, 0, 'water');
    }
    // Cantilevered deck railings & hanging chain lanterns glowing under the cliff eaves
    for (let x = -hw; x <= hw; x++) {
      b.setIfEmpty(x, deck1Y + 1, 4, b.style.fence, { role: 'fence' });
      b.setIfEmpty(x, deck1Y + 6, 3, b.style.fence, { role: 'fence' });
    }
    for (const lx of [-hw, 0, hw]) {
      b.set(lx, deck1Y - 1, 4, 'chain');
      b.set(lx, deck1Y - 2, 4, b.style.light, { role: 'light', half: 'top', tip: 'Under-deck hanging cliff lantern' });
      b.set(lx, deck1Y + 4, 4, b.style.light, { role: 'light', half: 'top' });
    }
    // Cliff-crest tree & mossy foliage
    b.tree(-m * (hw + 2), cliffTop, -5, 5, b.style.foliage, variant === 1 ? 'cherry' : 'spruce');
    b.bush(wfX + m * 2, 2, 3, b.style.foliage);

    // Phase 6: Meditative hermitage interiors across both levels
    b.furnishRoom(-hw + 2, deck1Y, -2, hw - 2, 1, rng, { bed: false });
    b.furnishRoom(-hw + 2, deck1Y + 5, -3, hw - 2, 0, rng, { kitchen: false });
    b.phase(6);
    b.set(0, deck1Y + 6, -2, 'enchanting_table');
    return b;
  }

  // =========================================================================
  // 9. STORYBOOK WINDMILL COTTAGE
  // Fairy-tale cottage fused with angled windmill tower, diagonal cloth sails & water wheel trough
  // =========================================================================
  if (arch === 'storybook_windmill_cottage') {
    const towerH = Number(p.towerH ?? 15);
    const sailLen = Number(p.sailLen ?? 7);
    const gambrel = Boolean(p.gambrel);
    const hayRoof = Boolean(p.hayRoof);

    const tx = m * 6; // Windmill tower center X
    const tz = -1;
    const cx1 = m > 0 ? -9 : -2;
    const cx2 = m > 0 ? 2 : 9;

    b.groundPad(-13, -9, 13, 10, 0, b.style.ground);

    // Phase 1: Stone cottage plinth + tapered stone windmill base + side millrace trough
    b.phase(1);
    b.fill(cx1, 1, -5, cx2, 2, 4, b.style.foundation, { role: 'foundation' });
    b.clear(cx1 + 1, 2, -4, cx2 - 1, 2, 3);
    b.circleFloor(tx, 1, tz, 4.4, b.style.foundation, { role: 'foundation' });

    // Phase 2: Cottage floors + stacked circular windmill grinding floors + spiral stair
    b.phase(2);
    b.fill(cx1 + 1, 1, -4, cx2 - 1, 1, 3, b.style.floor, { role: 'floor' });
    b.fill(cx1 + 1, 6, -4, cx2 - 1, 6, 3, b.style.floor, { role: 'floor' });
    b.circleFloor(tx, 1, tz, 3.6, b.style.floor, { role: 'floor' });
    b.circleFloor(tx, 6, tz, 3.2, b.style.floor, { role: 'floor' });
    b.circleFloor(tx, 11, tz, 2.8, b.style.floor, { role: 'floor' });
    spiralStair(b, tx, 2, 11, tz, b.style.trimSlab || 'oak_slab');

    // Phase 3: Cozy miller's cottage walls + tapered circular windmill tower!
    b.texturedWallBox(cx1, 2, -5, cx2, 5, 4, b.style.wall, [b.style.wallAlt], b.style.pillar, rng, {
      gradientBase: [b.style.foundation],
    });
    b.doorway(Math.round((cx1 + cx2) / 2), 2, 4, 'south', true, true);
    b.recessedWindow(cx1 + 2, 3, 4, 2, 2, 'x', 'south', { flowerBlock: 'flower_gold' });

    // Tapered circular windmill tower rising from y = 2 to towerH
    b.phase(3);
    for (let y = 2; y <= towerH; y++) {
      const taper = y < 5 ? 4.2 : y < 10 ? 3.7 : 3.2;
      const mat = y < 5 ? b.style.foundation : y % 3 === 0 ? b.style.wallAlt : b.style.wall;
      b.cylinder(tx, y, tz, taper, 1, mat, true, { role: y < 5 ? 'foundation' : 'wall', exteriorWall: true });
    }
    // Connecting doorway between cottage and windmill ground floor
    b.clear(m > 0 ? 2 : -2, 2, -1, tx - m * 2, 4, 1);
    b.set(tx, 8, tz + 3, b.style.glass, { role: 'glass', exteriorWall: true });

    // Phase 4: Cottage Roof (gambrel / hay thatch / steep gable) + Conical Windmill Cap!
    if (gambrel) {
      b.gambrelRoof(cx1, 6, -5, cx2, 4, 'x');
    } else if (hayRoof) {
      b.style.roof = 'hay_block';
      b.gabledRoof(cx1, 6, -5, cx2, 4, 'x', 1, true);
    } else {
      b.gabledRoof(cx1, 6, -5, cx2, 4, 'x', 1, true);
    }
    b.conicalSpire(tx, towerH + 1, tz, 3.8, 6);

    // Phase 5: 3D DIAGONAL CLOTH WINDMILL SAILS + Waterwheel Millrace Trough + Grain Farm Patch!
    const hubY = towerH - 2;
    buildDiagonalWindmillSails(b, tx, hubY, tz + 3, sailLen, 'white_concrete', b.style.fence, 'scaffolding');
    // Waterwheel mounted on the outer cottage flank
    buildWaterWheel(b, m > 0 ? cx1 - 1 : cx2 + 1, 3, -1, 3);

    b.phase(5);
    b.chimney(Math.round((cx1 + cx2) / 2) - m * 2, 2, 13, -4);
    // Wheat grain patch & flour barrels in front yard
    const farmX1 = m > 0 ? -9 : 3;
    const farmX2 = m > 0 ? -4 : 8;
    b.fill(farmX1, 0, 6, farmX2, 0, 8, 'farmland');
    b.fill(farmX1, 1, 6, farmX2, 1, 8, 'wheat');
    b.set(tx - m * 2, 2, 4, 'hay_block');
    b.set(tx - m * 1, 2, 4, 'barrel');
    b.lanternPost(Math.round((cx1 + cx2) / 2) + 2, 0, 6, 3);
    b.tree(-m * 11, 0, -6, 5, b.style.foliage, variant === 3 ? 'cherry' : 'oak');

    // Phase 6: Furnished miller cottage + grinding millstone & grain barrels inside tower
    b.furnishRoom(cx1 + 2, 1, -4, cx2 - 2, 2, rng, { bed: false });
    b.furnishRoom(cx1 + 2, 6, -4, cx2 - 2, 2, rng, { kitchen: false });
    b.phase(6);
    b.set(tx + m, 2, tz, 'barrel');
    b.set(tx + m, 2, tz + 1, 'hay_block');
    b.set(tx - m, 7, tz, 'chest', { facing: 'south' });
    b.set(tx, 12, tz, 'lantern', { role: 'light', half: 'bottom' });
    return b;
  }

  // =========================================================================
  // 10. MOSS RUIN OVERGROWN MANOR
  // Reclaimed mossy stone ruin rebuilt into a multi-gable botanical home with glass skylights
  // =========================================================================
  if (arch === 'moss_ruin_overgrown_manor') {
    const hw = Number(p.hw ?? 6);
    const hd = Number(p.hd ?? 5);
    const hasArchGate = Boolean(p.hasArchGate);
    const glassMat = String(p.glassMat || 'glass_block');

    b.groundPad(-hw - 4, -hd - 4, hw + 4, hd + 6, 0, b.style.ground);

    // Phase 1: Weathered mossy stone ruin base & crumbling perimeter garden wall
    b.phase(1);
    b.fill(-hw, 1, -hd, hw, 2, hd, b.style.foundation, { role: 'foundation' });
    b.clear(-hw + 1, 2, -hd + 1, hw - 1, 2, hd - 1);
    // Crumbling ruined wing / courtyard extension
    const rx1 = m > 0 ? hw : -hw - 4;
    const rx2 = m > 0 ? hw + 4 : -hw;
    b.fill(rx1, 1, -hd, rx2, 1, 2, b.style.foundation, { role: 'foundation' });

    // Phase 2: Warm reclaimed timber floors & second-story mezzanine overlooking skylight
    b.phase(2);
    b.fill(-hw + 1, 1, -hd + 1, hw - 1, 1, hd - 1, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, 6, -hd + 1, hw - 1, 6, 0, b.style.floor, { role: 'floor' }); // Open double-height atrium front!
    b.fill(-hw + 1, 6, 1, 0, 6, hd - 1, b.style.floor, { role: 'floor' });
    spiralStair(b, -m * (hw - 2), 2, 6, -hd + 2, b.style.trimSlab || 'oak_slab');

    // Phase 3: Cracked & Mossy Ancient Stone Ruin Walls reclaimed with warm timber & glass infills!
    b.texturedWallBox(
      -hw,
      2,
      -hd,
      hw,
      6,
      hd,
      b.style.wall,
      [b.style.wallAlt, 'mossy_cobblestone', 'cracked_stone_bricks'],
      b.style.foundation,
      rng,
    );
    // Upper reclaimed warm timber story (contrasting fresh carpentry against old mossy stone)
    b.texturedWallBox(-hw, 7, -hd, hw, 10, hd, b.style.trim, [b.style.wall, 'diorite'], b.style.pillar, rng);
    b.doorway(0, 2, hd, 'south', true, true);
    b.recessedWindow(-hw + 2, 3, hd, 3, 2, 'x', 'south', { glassBlock: glassMat, flowerBlock: 'flower_red' });
    b.recessedWindow(2, 3, hd, 2, 2, 'x', 'south', { glassBlock: glassMat, flowerBlock: 'flower_blue' });
    b.recessedWindow(-3, 7, hd, 6, 3, 'x', 'south', { glassBlock: glassMat, withShutters: false });

    // Jagged broken stone ruin remnant wall & arched buttresses on side courtyard!
    b.phase(3);
    for (let x = rx1; x <= rx2; x++) {
      const ruinH = 4 + ((Math.abs(x * 5 + variant) % 4));
      for (let y = 2; y <= ruinH; y++) {
        b.set(x, y, -hd, rng.chance(0.4) ? 'mossy_cobblestone' : b.style.wall, { role: 'wall' });
      }
    }
    for (let z = -hd; z <= 2; z++) {
      const ruinH = 3 + ((Math.abs(z * 3 + variant) % 5));
      for (let y = 2; y <= ruinH; y++) {
        b.set(m > 0 ? rx2 : rx1, y, z, rng.chance(0.35) ? 'cracked_stone_bricks' : b.style.wall, { role: 'wall' });
      }
    }

    // Phase 4: Multi-Gable Roof WITH SLICED PITCHED GLASS SKYLIGHTS!
    b.gabledRoof(-hw, 11, -hd, hw, hd, 'x', 1, true);
    // Cross-gable jutting south
    b.gabledRoof(-3, 11, 0, 3, hd + 1, 'z', 1, false);
    // Carve glowing glass skylight strips straight into both pitched roof slopes!
    b.phase(4);
    for (let x = -hw + 2; x <= hw - 2; x++) {
      if (Math.abs(x) <= 2) continue; // Keep cross-gable ridge clean
      b.set(x, 12, -hd + 1, glassMat, { role: 'glass', tip: 'Pitched glass roof skylight' });
      b.set(x, 13, -hd + 2, glassMat, { role: 'glass' });
      b.set(x, 12, hd - 1, glassMat, { role: 'glass' });
      b.set(x, 13, hd - 2, glassMat, { role: 'glass' });
    }
    // Overgrown mossy patches creeping onto roof eaves
    for (let x = -hw; x <= hw; x += 2) {
      b.set(x, 11, -hd, 'moss_block', { role: 'accent' });
    }

    // Phase 5: Cascading Leaf & Moss Drapery, Ruined Entry Archway, Wildflower Yard & Chimney
    b.chimney(-m * (hw - 1), 2, 17, -hd + 1);
    b.phase(5);
    // Draped vine-like leaf cascades tumbling off broken ruin walls & roof eaves
    for (let y = 3; y <= 9; y++) {
      b.set(m > 0 ? rx2 : rx1, y, -hd + 1, b.style.foliage);
      if (y <= 7) b.set(-m * (hw + 1), y, 0, b.style.foliage);
    }
    b.fill(rx1 + 1, 2, -hd + 1, rx2 - 1, 2, 1, 'moss_block');
    b.set(Math.round((rx1 + rx2) / 2), 3, -1, 'flower_red');
    b.set(Math.round((rx1 + rx2) / 2), 3, 0, 'flower_gold');

    if (hasArchGate) {
      // Cracked stone garden archway framing entry path
      b.fill(-2, 1, hd + 4, -2, 4, hd + 4, b.style.foundation);
      b.fill(2, 1, hd + 4, 2, 4, hd + 4, b.style.foundation);
      b.fill(-2, 5, hd + 4, 2, 5, hd + 4, 'mossy_cobblestone');
      b.set(-1, 4, hd + 4, 'stone_brick_stairs', { facing: 'west', half: 'top' });
      b.set(1, 4, hd + 4, 'stone_brick_stairs', { facing: 'east', half: 'top' });
      b.set(0, 4, hd + 4, b.style.light, { role: 'light', half: 'top' });
    }
    b.fill(-1, 0, hd + 1, 1, 0, hd + 5, b.style.path, { role: 'path' });
    b.tree(-m * (hw + 3), 0, hd + 2, 5, b.style.foliage, variant === 5 ? 'cherry' : 'oak');

    // Phase 6: Bright skylight-lit restored manor interiors
    b.furnishRoom(-hw + 2, 1, -hd + 2, hw - 2, hd - 2, rng, { bed: false });
    b.furnishRoom(-hw + 2, 6, -hd + 2, hw - 2, -1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 11. NORDIC TURF LONGHOUSE COTTAGE
  // Steep Viking/Nordic grass-roof timber hall with carved prow gables & central hearth smoke
  // =========================================================================
  if (arch === 'nordic_turf_longhouse_cottage') {
    const hw = Number(p.hw ?? 8);
    const hd = Number(p.hd ?? 5);
    const crossWing = Boolean(p.crossWing);
    const snowTop = Boolean(p.snowTop);
    const turfMat = snowTop ? 'snow_block' : b.style.roof;

    b.groundPad(-hw - 4, -hd - 4, hw + 4, hd + 5, 0, b.style.ground);

    // Phase 1: Heavy battered cobbled-deepslate / stone plinth supporting longhouse
    b.phase(1);
    b.fill(-hw, 1, -hd, hw, 2, hd, b.style.foundation, { role: 'foundation' });
    b.clear(-hw + 1, 2, -hd + 1, hw - 1, 2, hd - 1);
    if (crossWing) {
      b.fill(-4, 1, -hd - 3, 4, 2, hd + 3, b.style.foundation, { role: 'foundation' });
      b.clear(-3, 2, -hd - 2, 3, 2, hd + 2);
    }

    // Phase 2: Warm spruce mead-hall floor + sunken central stone firepit hearth!
    b.phase(2);
    b.fill(-hw + 1, 1, -hd + 1, hw - 1, 1, hd - 1, b.style.floor, { role: 'floor' });
    if (crossWing) {
      b.fill(-3, 1, -hd - 2, 3, 1, hd + 2, b.style.floor, { role: 'floor' });
    }
    // Central Viking hearth stone curb
    b.fill(-2, 1, -1, 2, 1, 1, b.style.foundation, { role: 'foundation' });
    // Sheltered front woodpile & entry deck
    b.fill(-2, 1, hd + 1, 2, 1, hd + 2, b.style.floor, { role: 'floor' });

    // Phase 3: Buttressed low Norse timber walls with bold log pilasters & arched entry porch
    b.texturedWallBox(-hw, 2, -hd, hw, 5, hd, b.style.wall, [b.style.wallAlt], b.style.pillar, rng, {
      gradientBase: [b.style.foundation],
    });
    // Heavy exterior rhythmic Norse log buttresses along N/S flanks
    b.phase(3);
    for (let x = -hw + 2; x <= hw - 2; x += 3) {
      b.fill(x, 1, -hd - 1, x, 4, -hd - 1, b.style.pillar, { axis: 'y', role: 'pillar' });
      b.fill(x, 1, hd + 1, x, 4, hd + 1, b.style.pillar, { axis: 'y', role: 'pillar' });
    }
    if (crossWing) {
      b.texturedWallBox(-4, 2, -hd - 3, 4, 5, hd + 3, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
      b.clear(-3, 2, -hd, 3, 4, hd);
    }
    b.doorway(0, 2, crossWing ? hd + 3 : hd, 'south', true, true);
    b.recessedWindow(-hw + 3, 3, hd, 2, 2, 'x', 'south', { withPlanter: false });
    b.recessedWindow(hw - 4, 3, hd, 2, 2, 'x', 'south', { withPlanter: false });

    // Phase 4: Steep Sweeping Viking Turf Roof + Carved Dragon-Prow Gables + Smoke Louver Clerestory!
    b.phase(4);
    const halfZ = hd + 1;
    for (let s = -1; s <= halfZ; s++) {
      const y = 5 + Math.max(0, s);
      const zA = -hd + s;
      const zB = hd - s;
      if (zA > zB) break;
      for (let x = -hw - 1; x <= hw + 1; x++) {
        const isTrim = x === -hw - 1 || x === hw + 1;
        const block = isTrim
          ? b.style.roofTrim
          : s === halfZ
          ? b.style.roofTrim
          : rng.chance(0.28)
          ? 'moss_block'
          : turfMat;
        const role: SemanticRole = isTrim ? 'roofTrim' : 'roof';

        if (zA === zB) {
          b.set(x, y, zA, b.style.roofTrim, { role: 'roofTrim' });
        } else {
          b.set(x, y, zA, block, { role, tip: isTrim ? 'Carved Nordic gable bargeboard' : 'Steep layered grass turf roof' });
          b.set(x, y, zB, block, { role });
          // Fill gable triangle on east & west wall ends
          if (s >= 0 && (x === -hw || x === hw)) {
            for (let g = zA + 1; g < zB; g++) {
              b.setIfEmpty(x, y, g, b.style.wall, { phase: 3, role: 'wall', exteriorWall: true });
            }
          }
        }
      }
    }

    // Carved soaring Viking DRAGON-PROW GABLE FINIALS at both East & West peaks!
    const peakY = 5 + halfZ;
    for (const endX of [-hw - 1, hw + 1]) {
      const dir = endX < 0 ? -1 : 1;
      b.set(endX, peakY + 1, 0, b.style.roofTrim, { role: 'roofTrim', tip: 'Carved Norse dragon-prow finial' });
      b.set(endX + dir, peakY + 2, 0, b.style.roofTrim, { role: 'roofTrim' });
      b.set(endX + dir * 2, peakY + 3, 0, b.style.roofTrimStair || 'dark_oak_stairs', {
        facing: dir > 0 ? 'west' : 'east',
        half: 'top',
      });
    }

    // Raised Central Hearth Smoke-Vent Clerestory along the ridge!
    b.clear(-2, peakY - 1, -1, 2, peakY + 1, 1);
    for (let x = -2; x <= 2; x++) {
      b.set(x, peakY + 2, 0, b.style.roofTrim, { role: 'roofTrim' });
      b.set(x, peakY + 1, -1, b.style.roofTrimSlab || 'spruce_slab', { half: 'top' });
      b.set(x, peakY + 1, 1, b.style.roofTrimSlab || 'spruce_slab', { half: 'top' });
    }
    if (crossWing) {
      b.gabledRoof(-4, 6, -hd - 3, 4, hd + 3, 'z', 1, false);
    }

    // Phase 5: Rising Central Hearth Smoke, Roof Wildflowers, Carved Runestones, Banners & Woodpile!
    b.phase(5);
    b.set(0, peakY + 1, 0, 'campfire', { tip: 'Smoke rising through ridge clerestory vent' });
    // Wildflowers & ferns sprouting directly out of the living turf roof!
    for (let x = -hw + 2; x <= hw - 2; x += 3) {
      if (!snowTop) {
        b.setIfEmpty(x, 8, -hd + 3, x % 2 === 0 ? 'flower_gold' : 'grass_tuft');
        b.setIfEmpty(x, 8, hd - 3, 'grass_tuft');
      }
    }
    // Stacked firewood log pile beside front porch
    b.fill(-hw + 1, 1, hd + 2, -hw + 3, 2, hd + 2, b.style.pillar, { axis: 'x' });
    // Hanging Nordic shields / banners flanking entrance
    b.set(-2, 4, crossWing ? hd + 4 : hd + 1, 'banner_red', { facing: 'south' });
    b.set(2, 4, crossWing ? hd + 4 : hd + 1, 'banner_gold', { facing: 'south' });
    b.lanternPost(-4, 0, hd + 4, 3);
    b.lanternPost(4, 0, hd + 4, 3);
    b.tree(-hw - 2, 0, -hd - 2, 6, b.style.foliage, 'spruce');
    b.tree(hw + 2, 0, -hd - 1, 5, b.style.foliage, 'spruce');

    // Phase 6: Roaring Viking central firepit hearth, long feast table, mead barrels & furs!
    b.furnishRoom(-hw + 2, 1, -hd + 2, -3, hd - 2, rng, { kitchen: false, table: false });
    b.furnishRoom(3, 1, -hd + 2, hw - 2, hd - 2, rng, { bed: false, table: false });
    b.phase(6);
    b.set(-1, 2, 0, 'campfire');
    b.set(0, 2, 0, 'campfire');
    b.set(1, 2, 0, 'campfire');
    // Long mead hall feast tables flanking the hearth
    b.fill(-2, 2, -hd + 2, 2, 2, -hd + 2, 'table');
    b.set(-2, 2, -hd + 3, 'chair', { facing: 'north' });
    b.set(0, 2, -hd + 3, 'chair', { facing: 'north' });
    b.set(2, 2, -hd + 3, 'chair', { facing: 'north' });
    return b;
  }

  // =========================================================================
  // 12. CHERRY TEAHOUSE COTTAGE
  // Curved-eave sakura cottage with sunken koi pond, stepping stones & arched lacquer moon-bridge
  // =========================================================================
  if (arch === 'cherry_teahouse_cottage') {
    const hw = Number(p.hw ?? 6);
    const hd = Number(p.hd ?? 5);
    const twoTier = Boolean(p.twoTier);
    const steamingPond = Boolean(p.steamingPond);

    b.groundPad(-hw - 4, -hd - 3, hw + 4, hd + 8, 0, b.style.ground);

    // Phase 1: Sunken Koi Pond encircling front & flanks + stone plinth island!
    b.phase(1);
    b.fill(-hw - 2, -1, -hd, hw + 2, -1, hd + 6, 'gravel');
    b.fill(-hw - 2, 0, -hd + 2, hw + 2, 0, hd + 5, 'water');
    // Stone bank curbs
    b.fill(-hw - 3, 0, -hd - 2, hw + 3, 0, -hd + 1, b.style.ground);
    b.fill(-hw - 3, 0, hd + 6, hw + 3, 0, hd + 7, b.style.ground);
    // Elevated stone pavilion island sitting cleanly inside the sunken koi basin
    b.fill(-hw + 1, 0, -hd + 1, hw - 1, 1, hd - 1, b.style.foundation, { role: 'foundation' });

    // Phase 2: Wrap-around timber Engawa veranda, tatami floors, stepping stones & arched moon-bridge!
    b.phase(2);
    b.fill(-hw, 1, -hd, hw, 1, hd, b.style.trim, { role: 'trim' }); // Engawa veranda rim
    b.fill(-hw + 2, 1, -hd + 2, hw - 2, 1, hd - 2, b.style.floor, { role: 'floor' }); // Tatami interior
    if (twoTier) {
      b.fill(-hw + 2, 6, -hd + 2, hw - 2, 6, hd - 2, b.style.floor, { role: 'floor' });
      spiralStair(b, -m * (hw - 3), 2, 6, -hd + 3, b.style.trimSlab || 'cherry_slab');
    }
    // Stone stepping stones winding across west flank of the koi pond
    for (let z = hd; z <= hd + 5; z += 2) {
      const sx = -m * (hw - 1) + (z % 4 === 0 ? 1 : 0);
      b.set(sx, 0, z, 'stone_bricks', { role: 'path', tip: 'Koi pond stepping stone' });
    }
    // Arched Lacquer Moon-Bridge crossing front koi pond straight to teahouse entry!
    buildMoonBridgeZ(
      b,
      0,
      hd,
      hd + 6,
      1,
      b.style.trimSlab || 'crimson_slab',
      b.style.fence,
      b.style.accent,
    );

    // Phase 3: Shoji Paper-Glass Screens & Dark-Timber Post-and-Beam Walls
    b.texturedWallBox(-hw + 1, 2, -hd + 1, hw - 1, 5, hd - 1, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.fill(-hw + 3, 2, hd - 1, hw - 3, 4, hd - 1, b.style.glass, { phase: 3, role: 'glass', exteriorWall: true });
    b.fill(-hw + 1, 2, -1, -hw + 1, 4, 1, b.style.glass, { phase: 3, role: 'glass', exteriorWall: true });
    b.fill(hw - 1, 2, -1, hw - 1, 4, 1, b.style.glass, { phase: 3, role: 'glass', exteriorWall: true });
    b.doorway(0, 2, hd - 1, 'south', false, false);

    if (twoTier) {
      b.texturedWallBox(-hw + 2, 7, -hd + 2, hw - 2, 9, hd - 2, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
      b.fill(-2, 7, hd - 2, 2, 8, hd - 2, b.style.glass, { phase: 3, role: 'glass', exteriorWall: true });
    }

    // Phase 4: Sweeping Curved-Eave Pagoda / Irimoya Sakura Roofs!
    b.pagodaRoof(-hw + 1, 6, -hd + 1, hw - 1, hd - 1, 2);
    if (twoTier) {
      b.pagodaRoof(-hw + 2, 10, -hd + 2, hw - 2, hd - 2, 2);
    }

    // Phase 5: Overhanging Sakura Cherry Trees, Lily Pads, Stone Toro Lanterns & Optional Hot-Spring Steam!
    b.phase(5);
    b.tree(-hw - 2, 0, hd + 6, 5, b.style.foliage, 'cherry');
    b.tree(hw + 2, 0, -hd, 6, b.style.foliage, 'cherry');
    // Lily pads & glowing underwater sea-lantern accent in koi basin
    b.set(-3, 1, hd + 2, 'lily_pad');
    b.set(4, 1, hd + 3, 'lily_pad');
    b.set(-4, 1, hd + 4, 'lily_pad');
    b.set(3, -1, hd + 2, 'sea_lantern');
    b.set(-3, -1, hd + 3, 'sea_lantern');
    if (steamingPond) {
      // Steaming winter onsen hot-spring vents
      b.set(3, 0, hd + 2, 'campfire', { tip: 'Steaming hot-spring koi pond effect' });
      b.set(-3, 0, hd + 3, 'campfire');
    }
    // Traditional Japanese stone garden toro lanterns
    for (const lx of [-hw - 1, hw + 1]) {
      b.set(lx, 1, hd + 6, 'stone_wall');
      b.set(lx, 2, hd + 6, b.style.light, { role: 'light', half: 'bottom' });
      b.set(lx, 3, hd + 6, 'stone_brick_slab', { half: 'bottom' });
    }
    // Engawa railings & dangling eave lanterns
    b.set(-hw, 5, hd, b.style.light, { role: 'light', half: 'top' });
    b.set(hw, 5, hd, b.style.light, { role: 'light', half: 'top' });

    // Phase 6: Serene Tatami Tea-Ceremony Interior
    b.furnishRoom(-hw + 3, 1, -hd + 3, hw - 3, hd - 3, rng, { bed: !twoTier, kitchen: false });
    b.phase(6);
    b.set(0, 2, 0, 'table');
    b.set(-1, 2, 0, 'carpet_cream');
    b.set(1, 2, 0, 'carpet_cream');
    b.set(0, 2, -hd + 2, 'cauldron', { tip: 'Tea-kettle ceremonial basin' });
    if (twoTier) {
      b.furnishRoom(-hw + 3, 6, -hd + 3, hw - 3, hd - 3, rng, { kitchen: false });
    }
    return b;
  }

  // =========================================================================
  // 13. TWIN GABLE RIVER COTTAGE (CONTIGUOUS COMPOUND)
  // Two miniature riverside cottages united by an inhabited covered stone-arch footbridge
  // =========================================================================
  const riverHalfW = Number(p.riverHalfW ?? 3);
  const houseW = Number(p.houseW ?? 6);
  const bridgeRoof = (p.bridgeRoof === 'pagoda' ? 'pagoda' : 'gabled') as 'gabled' | 'pagoda';
  const steppedEnd = Boolean(p.steppedEnd);

  const westX2 = -riverHalfW - 1;
  const westX1 = westX2 - houseW;
  const eastX1 = riverHalfW + 1;
  const eastX2 = eastX1 + houseW;
  const hd = 5;

  // Phase 1: Winding clear river brook carved down the center + twin mossy stone riverbanks!
  b.groundPad(westX1 - 3, -hd - 3, eastX2 + 3, hd + 5, 0, b.style.ground);
  b.phase(1);
  // Flowing river channel meandering gently through X in [-riverHalfW..riverHalfW]
  for (let z = -hd - 3; z <= hd + 5; z++) {
    const bend = Math.round(Math.sin(z * 0.28) * 0.8);
    b.fill(-riverHalfW + bend, -1, z, riverHalfW + bend, -1, z, 'gravel');
    b.fill(-riverHalfW + bend, 0, z, riverHalfW + bend, 0, z, 'water');
  }
  // Reinforced stone embankment quays & foundations for BOTH twin cottages
  b.fill(westX1, 0, -hd, westX2, 1, hd, b.style.foundation, { role: 'foundation' });
  b.fill(eastX1, 0, -hd, eastX2, 1, hd, b.style.foundation, { role: 'foundation' });

  // Phase 2: Floors for both twin cottages + upper floor decks linked by covered stone-arch bridge!
  b.phase(2);
  // West Cottage (2 stories)
  b.fill(westX1 + 1, 1, -hd + 1, westX2 - 1, 1, hd - 1, b.style.floor, { role: 'floor' });
  b.fill(westX1 + 1, 5, -hd + 1, westX2 - 1, 5, hd - 1, b.style.floor, { role: 'floor' });
  // East Cottage (2 stories, slightly staggered depth for organic charm!)
  b.fill(eastX1 + 1, 1, -hd + 1, eastX2 - 1, 1, hd, b.style.floor, { role: 'floor' });
  b.fill(eastX1 + 1, 5, -hd + 1, eastX2 - 1, 5, hd, b.style.floor, { role: 'floor' });
  spiralStair(b, westX1 + 2, 2, 5, -hd + 2, b.style.trimSlab || 'oak_slab');
  spiralStair(b, eastX2 - 2, 2, 5, -hd + 2, b.style.trimSlab || 'oak_slab');

  // Phase 3: Textured Walls for West Living Cottage & East Workshop Cottage!
  b.texturedWallBox(westX1, 2, -hd, westX2, 9, hd, b.style.wall, [b.style.wallAlt], b.style.pillar, rng, {
    gradientBase: [b.style.foundation],
  });
  b.texturedWallBox(eastX1, 2, -hd, eastX2, 9, hd + 1, b.style.wallAlt, [b.style.wall], b.style.pillar, rng, {
    gradientBase: [b.style.foundation],
  });

  // Front entries & shuttered flower windows on both cottages
  b.doorway(Math.round((westX1 + westX2) / 2), 2, hd, 'south', true, true);
  b.doorway(Math.round((eastX1 + eastX2) / 2), 2, hd + 1, 'south', true, true);
  b.recessedWindow(westX1 + 2, 6, hd, 2, 2, 'x', 'south', { flowerBlock: 'flower_red' });
  b.recessedWindow(eastX1 + 2, 6, hd + 1, 2, 2, 'x', 'south', { flowerBlock: 'flower_gold' });
  // Riverside viewing windows facing the brook
  b.recessedWindow(westX2, 2, 2, 2, 2, 'z', 'east', { withPlanter: false });
  b.recessedWindow(eastX1, 2, 2, 2, 2, 'z', 'west', { withPlanter: false });

  // INHABITED COVERED STONE-ARCH FOOTBRIDGE uniting West & East cottages at yDeck = 5!
  b.archBridge(westX2, eastX1, 5, -1, 2, 4, {
    stoneMat: b.style.foundation,
    deckMat: b.style.floor,
    wallMat: b.style.wall,
    covered: true,
    roofStyle: bridgeRoof,
    withLanterns: true,
  });
  // Cut open walk-through portals from bridge gallery into BOTH cottages!
  b.clear(westX2, 6, -2, westX2, 8, 0);
  b.clear(eastX1, 6, -2, eastX1, 8, 0);

  // Phase 4: Distinct Twin Gable Roofs (varied orientation/height + optional stepped gable!)
  if (steppedEnd) {
    b.steppedGableRoof(westX1, 10, -hd, westX2, hd, 'z', b.style.wall, b.style.roofTrimSlab, true);
    b.gabledRoof(eastX1, 10, -hd, eastX2, hd + 1, 'x', 1, true);
  } else if (bridgeRoof === 'pagoda') {
    b.pagodaRoof(westX1, 10, -hd, westX2, hd, 2);
    b.pagodaRoof(eastX1, 10, -hd, eastX2, hd + 1, 2);
  } else {
    b.gabledRoof(westX1, 10, -hd, westX2, hd, m > 0 ? 'z' : 'x', 1, true);
    b.gabledRoof(eastX1, 10, -hd, eastX2, hd + 1, m > 0 ? 'x' : 'z', 1, true);
  }

  // Phase 5: Chimneys, Riverside Mini Boat Dock, Stepping Stones, Lily Pads & Bankside Trees!
  b.chimney(westX1 + 1, 2, 16, -hd + 1);
  b.chimney(eastX2 - 1, 2, 16, hd - 1);
  b.phase(5);
  // Small timber pier jutting into the brook from East bank
  b.fill(eastX1 - 2, 1, 3, eastX1 - 1, 1, 4, b.style.trimSlab || 'oak_slab', { half: 'top' });
  b.set(eastX1 - 2, 2, 4, b.style.fence);
  b.set(eastX1 - 2, 3, 4, b.style.light, { role: 'light', half: 'bottom' });
  // Lily pads & stepping pebbles in the brook
  b.set(0, 1, 3, 'lily_pad');
  b.set(-1, 1, -4, 'lily_pad');
  b.set(1, 1, 5, 'lily_pad');
  b.lanternPost(westX2, 0, hd + 2, 3);
  b.lanternPost(eastX1, 0, hd + 3, 3);
  b.tree(westX1 - 2, 0, -hd - 1, 5, b.style.foliage, variant === 2 ? 'cherry' : variant === 1 ? 'spruce' : 'oak');
  b.tree(eastX2 + 2, 0, hd + 2, 5, b.style.foliage, variant === 2 ? 'cherry' : 'oak');

  // Phase 6: Full Furnished Interiors in BOTH Twin Cottages + Bridge Gallery Rug!
  b.furnishRoom(westX1 + 2, 1, -hd + 2, westX2 - 2, hd - 2, rng, { bed: false });
  b.furnishRoom(westX1 + 2, 5, -hd + 2, westX2 - 2, hd - 2, rng, { kitchen: false });
  b.furnishRoom(eastX1 + 2, 1, -hd + 2, eastX2 - 2, hd - 1, rng, { bed: false, library: false });
  b.furnishRoom(eastX1 + 2, 5, -hd + 2, eastX2 - 2, hd - 1, rng, { kitchen: false });
  b.phase(6);
  // Bridge gallery carpet runner & cozy viewing bench
  for (let x = westX2; x <= eastX1; x++) {
    b.setIfEmpty(x, 6, -1, b.style.carpet);
  }
  b.set(0, 6, -2, 'chair', { facing: 'south' });
  b.set(0, 6, 0, 'bookshelf');
  return b;
}
