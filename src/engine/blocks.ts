import { BlockDef, VoxelBlock } from './types';

export const BLOCK_CATALOG: Record<string, BlockDef> = {
  // === WOODS & PLANKS ===
  oak_planks: { id: 'oak_planks', name: 'Oak Planks', shortCode: 'OP', category: 'Wood', shape: 'full', color: '#B08955', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  spruce_planks: { id: 'spruce_planks', name: 'Spruce Planks', shortCode: 'SP', category: 'Wood', shape: 'full', color: '#6E4E2E', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  birch_planks: { id: 'birch_planks', name: 'Birch Planks', shortCode: 'BP', category: 'Wood', shape: 'full', color: '#CBB882', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  dark_oak_planks: { id: 'dark_oak_planks', name: 'Dark Oak Planks', shortCode: 'DP', category: 'Wood', shape: 'full', color: '#452C18', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  cherry_planks: { id: 'cherry_planks', name: 'Cherry Planks', shortCode: 'CP', category: 'Wood', shape: 'full', color: '#D8A2AD', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  acacia_planks: { id: 'acacia_planks', name: 'Acacia Planks', shortCode: 'AP', category: 'Wood', shape: 'full', color: '#A95C34', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  bamboo_planks: { id: 'bamboo_planks', name: 'Bamboo Planks', shortCode: 'MP', category: 'Wood', shape: 'full', color: '#C4A74E', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  crimson_planks: { id: 'crimson_planks', name: 'Crimson Planks', shortCode: 'RP', category: 'Wood', shape: 'full', color: '#6F3648', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  warped_planks: { id: 'warped_planks', name: 'Warped Planks', shortCode: 'WP', category: 'Wood', shape: 'full', color: '#2F6E6D', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  mangrove_planks: { id: 'mangrove_planks', name: 'Mangrove Planks', shortCode: 'NP', category: 'Wood', shape: 'full', color: '#783834', stackSize: 64, tool: 'Axe', textureKind: 'planks' },

  // === LOGS / PILLARS ===
  oak_log: { id: 'oak_log', name: 'Oak Log', shortCode: 'OL', category: 'Wood', shape: 'log', color: '#6A5335', topColor: '#B59460', stackSize: 64, tool: 'Axe', textureKind: 'log' },
  stripped_oak_log: { id: 'stripped_oak_log', name: 'Stripped Oak Log', shortCode: 'SO', category: 'Wood', shape: 'log', color: '#B58F57', topColor: '#B58F57', stackSize: 64, tool: 'Axe', textureKind: 'stripped_log' },
  spruce_log: { id: 'spruce_log', name: 'Spruce Log', shortCode: 'SL', category: 'Wood', shape: 'log', color: '#3E2B19', topColor: '#7A5B39', stackSize: 64, tool: 'Axe', textureKind: 'log' },
  stripped_spruce_log: { id: 'stripped_spruce_log', name: 'Stripped Spruce Log', shortCode: 'SS', category: 'Wood', shape: 'log', color: '#735334', topColor: '#8B6845', stackSize: 64, tool: 'Axe', textureKind: 'stripped_log' },
  dark_oak_log: { id: 'dark_oak_log', name: 'Dark Oak Log', shortCode: 'DL', category: 'Wood', shape: 'log', color: '#382B1B', topColor: '#543C25', stackSize: 64, tool: 'Axe', textureKind: 'log' },
  birch_log: { id: 'birch_log', name: 'Birch Log', shortCode: 'BL', category: 'Wood', shape: 'log', color: '#DCD8CE', topColor: '#C5B07F', stackSize: 64, tool: 'Axe', textureKind: 'birch_log' },
  cherry_log: { id: 'cherry_log', name: 'Cherry Log', shortCode: 'CL', category: 'Wood', shape: 'log', color: '#3C272E', topColor: '#D9A7AE', stackSize: 64, tool: 'Axe', textureKind: 'log' },
  bamboo_block: { id: 'bamboo_block', name: 'Block of Bamboo', shortCode: 'BB', category: 'Wood', shape: 'log', color: '#808E3A', topColor: '#C7B458', stackSize: 64, tool: 'Axe', textureKind: 'stripped_log' },
  crimson_stem: { id: 'crimson_stem', name: 'Crimson Stem', shortCode: 'CS', category: 'Wood', shape: 'log', color: '#5A2232', topColor: '#8A3E53', stackSize: 64, tool: 'Axe', textureKind: 'log' },
  quartz_pillar: { id: 'quartz_pillar', name: 'Quartz Pillar', shortCode: 'QP', category: 'Stone', shape: 'log', color: '#EAE6DF', topColor: '#E1DDD5', stackSize: 64, tool: 'Pickaxe', textureKind: 'pillar' },
  basalt_pillar: { id: 'basalt_pillar', name: 'Polished Basalt', shortCode: 'PB', category: 'Stone', shape: 'log', color: '#525257', topColor: '#66666C', stackSize: 64, tool: 'Pickaxe', textureKind: 'pillar' },

  // === STONES, BRICKS, CONCRETE & QUARTZ ===
  cobblestone: { id: 'cobblestone', name: 'Cobblestone', shortCode: 'CB', category: 'Stone', shape: 'full', color: '#7D7D7D', stackSize: 64, tool: 'Pickaxe', textureKind: 'cobble' },
  mossy_cobblestone: { id: 'mossy_cobblestone', name: 'Mossy Cobblestone', shortCode: 'MC', category: 'Stone', shape: 'full', color: '#6E7B63', stackSize: 64, tool: 'Pickaxe', textureKind: 'mossy_cobble' },
  stone: { id: 'stone', name: 'Stone', shortCode: 'ST', category: 'Stone', shape: 'full', color: '#828282', stackSize: 64, tool: 'Pickaxe', textureKind: 'stone' },
  stone_bricks: { id: 'stone_bricks', name: 'Stone Bricks', shortCode: 'SB', category: 'Stone', shape: 'full', color: '#7A7A7A', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  cracked_stone_bricks: { id: 'cracked_stone_bricks', name: 'Cracked Stone Bricks', shortCode: 'CK', category: 'Stone', shape: 'full', color: '#727272', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  deepslate_bricks: { id: 'deepslate_bricks', name: 'Deepslate Bricks', shortCode: 'DB', category: 'Stone', shape: 'full', color: '#454549', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  deepslate_tiles: { id: 'deepslate_tiles', name: 'Deepslate Tiles', shortCode: 'DT', category: 'Stone', shape: 'full', color: '#37373B', stackSize: 64, tool: 'Pickaxe', textureKind: 'tiles' },
  cobbled_deepslate: { id: 'cobbled_deepslate', name: 'Cobbled Deepslate', shortCode: 'CD', category: 'Stone', shape: 'full', color: '#4D4D52', stackSize: 64, tool: 'Pickaxe', textureKind: 'cobble' },
  blackstone_bricks: { id: 'blackstone_bricks', name: 'Polished Blackstone Bricks', shortCode: 'BK', category: 'Stone', shape: 'full', color: '#302B33', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  andesite: { id: 'andesite', name: 'Polished Andesite', shortCode: 'AN', category: 'Stone', shape: 'full', color: '#8A8E8E', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  granite: { id: 'granite', name: 'Polished Granite', shortCode: 'GN', category: 'Stone', shape: 'full', color: '#996A57', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  diorite: { id: 'diorite', name: 'Calcite', shortCode: 'CA', category: 'Stone', shape: 'full', color: '#E2E0DA', stackSize: 64, tool: 'Pickaxe', textureKind: 'stone' },
  quartz_block: { id: 'quartz_block', name: 'Smooth Quartz Block', shortCode: 'QB', category: 'Stone', shape: 'full', color: '#EDE9E2', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  white_concrete: { id: 'white_concrete', name: 'White Concrete', shortCode: 'WC', category: 'Stone', shape: 'full', color: '#D7DCDF', stackSize: 64, tool: 'Pickaxe', textureKind: 'concrete' },
  light_gray_concrete: { id: 'light_gray_concrete', name: 'Light Gray Concrete', shortCode: 'GC', category: 'Stone', shape: 'full', color: '#8B8E8E', stackSize: 64, tool: 'Pickaxe', textureKind: 'concrete' },
  gray_concrete: { id: 'gray_concrete', name: 'Gray Concrete', shortCode: 'DC', category: 'Stone', shape: 'full', color: '#41474C', stackSize: 64, tool: 'Pickaxe', textureKind: 'concrete' },
  cyan_terracotta: { id: 'cyan_terracotta', name: 'Cyan Terracotta', shortCode: 'CT', category: 'Stone', shape: 'full', color: '#575C5C', stackSize: 64, tool: 'Pickaxe', textureKind: 'concrete' },
  terracotta: { id: 'terracotta', name: 'Terracotta', shortCode: 'TC', category: 'Stone', shape: 'full', color: '#9A6046', stackSize: 64, tool: 'Pickaxe', textureKind: 'concrete' },
  white_terracotta: { id: 'white_terracotta', name: 'White Terracotta', shortCode: 'WT', category: 'Stone', shape: 'full', color: '#D1B2A1', stackSize: 64, tool: 'Pickaxe', textureKind: 'concrete' },
  red_terracotta: { id: 'red_terracotta', name: 'Red Terracotta', shortCode: 'RT', category: 'Stone', shape: 'full', color: '#8D3D2F', stackSize: 64, tool: 'Pickaxe', textureKind: 'concrete' },
  mud_bricks: { id: 'mud_bricks', name: 'Mud Bricks', shortCode: 'MB', category: 'Stone', shape: 'full', color: '#89674E', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  bricks: { id: 'bricks', name: 'Bricks', shortCode: 'BR', category: 'Stone', shape: 'full', color: '#965A48', stackSize: 64, tool: 'Pickaxe', textureKind: 'clay_bricks' },
  sandstone: { id: 'sandstone', name: 'Smooth Sandstone', shortCode: 'SD', category: 'Stone', shape: 'full', color: '#DECFA0', stackSize: 64, tool: 'Pickaxe', textureKind: 'sandstone' },
  cut_sandstone: { id: 'cut_sandstone', name: 'Cut Sandstone', shortCode: 'SC', category: 'Stone', shape: 'full', color: '#D6C592', stackSize: 64, tool: 'Pickaxe', textureKind: 'tiles' },
  red_sandstone: { id: 'red_sandstone', name: 'Red Sandstone', shortCode: 'RS', category: 'Stone', shape: 'full', color: '#B46121', stackSize: 64, tool: 'Pickaxe', textureKind: 'sandstone' },
  prismarine_bricks: { id: 'prismarine_bricks', name: 'Prismarine Bricks', shortCode: 'PR', category: 'Stone', shape: 'full', color: '#5DA699', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  copper_block: { id: 'copper_block', name: 'Oxidized Cut Copper', shortCode: 'CU', category: 'Stone', shape: 'full', color: '#4F9E84', stackSize: 64, tool: 'Pickaxe', textureKind: 'tiles' },
  copper_warm: { id: 'copper_warm', name: 'Waxed Cut Copper', shortCode: 'CW', category: 'Stone', shape: 'full', color: '#BE6B4C', stackSize: 64, tool: 'Pickaxe', textureKind: 'tiles' },
  iron_block: { id: 'iron_block', name: 'Block of Iron', shortCode: 'IR', category: 'Stone', shape: 'full', color: '#D9DCE0', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  gold_block: { id: 'gold_block', name: 'Block of Gold', shortCode: 'GD', category: 'Stone', shape: 'full', color: '#E8B838', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  amethyst_block: { id: 'amethyst_block', name: 'Block of Amethyst', shortCode: 'AM', category: 'Stone', shape: 'full', color: '#8A5DC4', emissive: '#5B21B6', emissiveIntensity: 0.25, stackSize: 64, tool: 'Pickaxe', textureKind: 'amethyst' },
  mushroom_red: { id: 'mushroom_red', name: 'Red Mushroom Block', shortCode: 'MR', category: 'Nature', shape: 'mushroom', color: '#C62B2B', accentColor: '#EFE7D8', stackSize: 64, tool: 'Axe', textureKind: 'mushroom_red' },
  mushroom_brown: { id: 'mushroom_brown', name: 'Brown Mushroom Block', shortCode: 'MN', category: 'Nature', shape: 'mushroom', color: '#946E4E', accentColor: '#7B593E', stackSize: 64, tool: 'Axe', textureKind: 'mushroom_brown' },
  mushroom_stem: { id: 'mushroom_stem', name: 'Mushroom Stem', shortCode: 'MS', category: 'Nature', shape: 'full', color: '#D2CBBF', stackSize: 64, tool: 'Axe', textureKind: 'stone' },
  obsidian: { id: 'obsidian', name: 'Crying Obsidian', shortCode: 'OB', category: 'Stone', shape: 'full', color: '#241838', emissive: '#6D28D9', emissiveIntensity: 0.35, stackSize: 64, tool: 'Pickaxe', textureKind: 'obsidian' },
  nether_bricks: { id: 'nether_bricks', name: 'Red Nether Bricks', shortCode: 'NB', category: 'Stone', shape: 'full', color: '#4B1218', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  bone_block: { id: 'bone_block', name: 'Bone Block', shortCode: 'BN', category: 'Stone', shape: 'full', color: '#DFDCCE', stackSize: 64, tool: 'Pickaxe', textureKind: 'concrete' },
  hay_block: { id: 'hay_block', name: 'Hay Bale', shortCode: 'HB', category: 'Nature', shape: 'full', color: '#CFA632', accentColor: '#9E3228', stackSize: 64, tool: 'Hand', textureKind: 'hay' },
  tuff_bricks: { id: 'tuff_bricks', name: 'Tuff Bricks', shortCode: 'TB', category: 'Stone', shape: 'full', color: '#646A63', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },

  // === STAIRS ===
  oak_stairs: { id: 'oak_stairs', name: 'Oak Stairs', shortCode: 'OS', category: 'Roofing', shape: 'stair', color: '#B08955', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  spruce_stairs: { id: 'spruce_stairs', name: 'Spruce Stairs', shortCode: 'SR', category: 'Roofing', shape: 'stair', color: '#6E4E2E', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  dark_oak_stairs: { id: 'dark_oak_stairs', name: 'Dark Oak Stairs', shortCode: 'DR', category: 'Roofing', shape: 'stair', color: '#452C18', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  birch_stairs: { id: 'birch_stairs', name: 'Birch Stairs', shortCode: 'BR', category: 'Roofing', shape: 'stair', color: '#CBB882', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  cherry_stairs: { id: 'cherry_stairs', name: 'Cherry Stairs', shortCode: 'CR', category: 'Roofing', shape: 'stair', color: '#D8A2AD', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  crimson_stairs: { id: 'crimson_stairs', name: 'Crimson Stairs', shortCode: 'KR', category: 'Roofing', shape: 'stair', color: '#6F3648', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  warped_stairs: { id: 'warped_stairs', name: 'Warped Stairs', shortCode: 'WR', category: 'Roofing', shape: 'stair', color: '#2F6E6D', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  bamboo_stairs: { id: 'bamboo_stairs', name: 'Bamboo Stairs', shortCode: 'MR', category: 'Roofing', shape: 'stair', color: '#C4A74E', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  cobble_stairs: { id: 'cobble_stairs', name: 'Cobblestone Stairs', shortCode: 'CS', category: 'Roofing', shape: 'stair', color: '#7D7D7D', stackSize: 64, tool: 'Pickaxe', textureKind: 'cobble' },
  stone_brick_stairs: { id: 'stone_brick_stairs', name: 'Stone Brick Stairs', shortCode: 'BS', category: 'Roofing', shape: 'stair', color: '#7A7A7A', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  deepslate_stairs: { id: 'deepslate_stairs', name: 'Deepslate Tile Stairs', shortCode: 'DS', category: 'Roofing', shape: 'stair', color: '#37373B', stackSize: 64, tool: 'Pickaxe', textureKind: 'tiles' },
  blackstone_stairs: { id: 'blackstone_stairs', name: 'Blackstone Brick Stairs', shortCode: 'KS', category: 'Roofing', shape: 'stair', color: '#302B33', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  quartz_stairs: { id: 'quartz_stairs', name: 'Quartz Stairs', shortCode: 'QS', category: 'Roofing', shape: 'stair', color: '#EDE9E2', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  sandstone_stairs: { id: 'sandstone_stairs', name: 'Sandstone Stairs', shortCode: 'SS', category: 'Roofing', shape: 'stair', color: '#DECFA0', stackSize: 64, tool: 'Pickaxe', textureKind: 'sandstone' },
  brick_stairs: { id: 'brick_stairs', name: 'Brick Stairs', shortCode: 'RS', category: 'Roofing', shape: 'stair', color: '#965A48', stackSize: 64, tool: 'Pickaxe', textureKind: 'clay_bricks' },
  copper_stairs: { id: 'copper_stairs', name: 'Oxidized Copper Stairs', shortCode: 'US', category: 'Roofing', shape: 'stair', color: '#4F9E84', stackSize: 64, tool: 'Pickaxe', textureKind: 'tiles' },
  mud_brick_stairs: { id: 'mud_brick_stairs', name: 'Mud Brick Stairs', shortCode: 'MS', category: 'Roofing', shape: 'stair', color: '#89674E', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  red_nether_stairs: { id: 'red_nether_stairs', name: 'Red Nether Brick Stairs', shortCode: 'NS', category: 'Roofing', shape: 'stair', color: '#4B1218', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },

  // === SLABS ===
  oak_slab: { id: 'oak_slab', name: 'Oak Slab', shortCode: 'OA', category: 'Roofing', shape: 'slab', color: '#B08955', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  spruce_slab: { id: 'spruce_slab', name: 'Spruce Slab', shortCode: 'SA', category: 'Roofing', shape: 'slab', color: '#6E4E2E', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  dark_oak_slab: { id: 'dark_oak_slab', name: 'Dark Oak Slab', shortCode: 'DA', category: 'Roofing', shape: 'slab', color: '#452C18', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  birch_slab: { id: 'birch_slab', name: 'Birch Slab', shortCode: 'BA', category: 'Roofing', shape: 'slab', color: '#CBB882', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  cherry_slab: { id: 'cherry_slab', name: 'Cherry Slab', shortCode: 'CA', category: 'Roofing', shape: 'slab', color: '#D8A2AD', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  crimson_slab: { id: 'crimson_slab', name: 'Crimson Slab', shortCode: 'KA', category: 'Roofing', shape: 'slab', color: '#6F3648', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  bamboo_slab: { id: 'bamboo_slab', name: 'Bamboo Slab', shortCode: 'MA', category: 'Roofing', shape: 'slab', color: '#C4A74E', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  stone_brick_slab: { id: 'stone_brick_slab', name: 'Stone Brick Slab', shortCode: 'SB', category: 'Roofing', shape: 'slab', color: '#7A7A7A', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  cobble_slab: { id: 'cobble_slab', name: 'Cobblestone Slab', shortCode: 'CB', category: 'Roofing', shape: 'slab', color: '#7D7D7D', stackSize: 64, tool: 'Pickaxe', textureKind: 'cobble' },
  deepslate_slab: { id: 'deepslate_slab', name: 'Deepslate Tile Slab', shortCode: 'DL', category: 'Roofing', shape: 'slab', color: '#37373B', stackSize: 64, tool: 'Pickaxe', textureKind: 'tiles' },
  blackstone_slab: { id: 'blackstone_slab', name: 'Blackstone Slab', shortCode: 'KL', category: 'Roofing', shape: 'slab', color: '#302B33', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  quartz_slab: { id: 'quartz_slab', name: 'Quartz Slab', shortCode: 'QA', category: 'Roofing', shape: 'slab', color: '#EDE9E2', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  sandstone_slab: { id: 'sandstone_slab', name: 'Sandstone Slab', shortCode: 'SN', category: 'Roofing', shape: 'slab', color: '#DECFA0', stackSize: 64, tool: 'Pickaxe', textureKind: 'sandstone' },
  copper_slab: { id: 'copper_slab', name: 'Oxidized Copper Slab', shortCode: 'UA', category: 'Roofing', shape: 'slab', color: '#4F9E84', stackSize: 64, tool: 'Pickaxe', textureKind: 'tiles' },

  // === NATURE & GROUND ===
  grass_block: { id: 'grass_block', name: 'Grass Block', shortCode: 'GR', category: 'Nature', shape: 'full', color: '#6E9A48', topColor: '#5D9B3F', sideColor: '#7B593E', stackSize: 64, tool: 'Shovel', textureKind: 'grass' },
  moss_block: { id: 'moss_block', name: 'Moss Block', shortCode: 'MO', category: 'Nature', shape: 'full', color: '#5A7B35', stackSize: 64, tool: 'Shovel', textureKind: 'moss' },
  dirt: { id: 'dirt', name: 'Coarse Dirt', shortCode: 'DI', category: 'Nature', shape: 'full', color: '#7D583B', stackSize: 64, tool: 'Shovel', textureKind: 'dirt' },
  farmland: { id: 'farmland', name: 'Farmland', shortCode: 'FM', category: 'Nature', shape: 'full', color: '#533822', stackSize: 64, tool: 'Shovel', textureKind: 'farmland' },
  gravel: { id: 'gravel', name: 'Gravel', shortCode: 'GV', category: 'Nature', shape: 'full', color: '#837F7D', stackSize: 64, tool: 'Shovel', textureKind: 'cobble' },
  sand: { id: 'sand', name: 'Sand', shortCode: 'SA', category: 'Nature', shape: 'full', color: '#DCD29E', stackSize: 64, tool: 'Shovel', textureKind: 'sandstone' },
  oak_leaves: { id: 'oak_leaves', name: 'Oak Leaves', shortCode: 'LV', category: 'Nature', shape: 'leaf', color: '#4B7F2C', transparent: true, opacity: 0.92, stackSize: 64, tool: 'Shears', textureKind: 'leaves' },
  spruce_leaves: { id: 'spruce_leaves', name: 'Spruce Leaves', shortCode: 'SL', category: 'Nature', shape: 'leaf', color: '#395A3A', transparent: true, opacity: 0.92, stackSize: 64, tool: 'Shears', textureKind: 'leaves' },
  cherry_leaves: { id: 'cherry_leaves', name: 'Cherry Leaves', shortCode: 'KL', category: 'Nature', shape: 'leaf', color: '#E8A7BE', transparent: true, opacity: 0.92, stackSize: 64, tool: 'Shears', textureKind: 'leaves' },
  azalea_leaves: { id: 'azalea_leaves', name: 'Flowering Azalea Leaves', shortCode: 'AL', category: 'Nature', shape: 'leaf', color: '#5D8E3E', accentColor: '#D670B4', transparent: true, opacity: 0.92, stackSize: 64, tool: 'Shears', textureKind: 'azalea_leaves' },
  snow_block: { id: 'snow_block', name: 'Snow Block', shortCode: 'SW', category: 'Nature', shape: 'full', color: '#E8F0F4', stackSize: 64, tool: 'Shovel', textureKind: 'concrete' },
  wheat: { id: 'wheat', name: 'Wheat Crops', shortCode: 'WH', category: 'Nature', shape: 'crop', color: '#C8A534', stackSize: 64, tool: 'Hand', textureKind: 'crop' },
  carrot_crop: { id: 'carrot_crop', name: 'Carrot / Potato Crops', shortCode: 'CR', category: 'Nature', shape: 'crop', color: '#4E8F36', accentColor: '#E57A25', stackSize: 64, tool: 'Hand', textureKind: 'crop' },
  sugar_cane: { id: 'sugar_cane', name: 'Sugar Cane', shortCode: 'SG', category: 'Nature', shape: 'crop', color: '#78AD52', stackSize: 64, tool: 'Hand', textureKind: 'crop' },
  flower_red: { id: 'flower_red', name: 'Poppy / Rose Bush', shortCode: 'FR', category: 'Nature', shape: 'flower', color: '#D63E3E', stackSize: 64, tool: 'Hand', textureKind: 'flower' },
  flower_gold: { id: 'flower_gold', name: 'Dandelion / Sunflower', shortCode: 'FG', category: 'Nature', shape: 'flower', color: '#EAB308', stackSize: 64, tool: 'Hand', textureKind: 'flower' },
  flower_blue: { id: 'flower_blue', name: 'Cornflower / Orchid', shortCode: 'FB', category: 'Nature', shape: 'flower', color: '#3B82F6', stackSize: 64, tool: 'Hand', textureKind: 'flower' },
  lily_pad: { id: 'lily_pad', name: 'Lily Pad', shortCode: 'LP', category: 'Nature', shape: 'lilypad', color: '#3D7D35', stackSize: 64, tool: 'Hand', textureKind: 'moss' },
  grass_tuft: { id: 'grass_tuft', name: 'Fern / Tall Grass', shortCode: 'GT', category: 'Nature', shape: 'grass_tuft', color: '#5A943B', stackSize: 64, tool: 'Shears', textureKind: 'grass' },

  // === GLASS & FLUIDS ===
  glass_pane: { id: 'glass_pane', name: 'Glass Pane', shortCode: 'GP', category: 'Glass', shape: 'pane', color: '#9BD5E8', transparent: true, opacity: 0.42, stackSize: 64, tool: 'Hand', textureKind: 'glass' },
  tinted_glass: { id: 'tinted_glass', name: 'Tinted Glass', shortCode: 'TG', category: 'Glass', shape: 'glass_block', color: '#334155', transparent: true, opacity: 0.55, stackSize: 64, tool: 'Hand', textureKind: 'glass' },
  glass_block: { id: 'glass_block', name: 'Glass Block', shortCode: 'GL', category: 'Glass', shape: 'glass_block', color: '#8ED1EC', transparent: true, opacity: 0.36, stackSize: 64, tool: 'Hand', textureKind: 'glass' },
  cyan_glass: { id: 'cyan_glass', name: 'Cyan Stained Glass', shortCode: 'YG', category: 'Glass', shape: 'glass_block', color: '#38BDF8', transparent: true, opacity: 0.38, stackSize: 64, tool: 'Hand', textureKind: 'glass' },
  amber_glass: { id: 'amber_glass', name: 'Amber Stained Glass', shortCode: 'AG', category: 'Glass', shape: 'glass_block', color: '#F59E0B', transparent: true, opacity: 0.42, stackSize: 64, tool: 'Hand', textureKind: 'glass' },
  water: { id: 'water', name: 'Water', shortCode: 'WT', category: 'Fluid', shape: 'water', color: '#2E78D4', transparent: true, opacity: 0.68, stackSize: 1, tool: 'Hand', textureKind: 'water' },
  lava: { id: 'lava', name: 'Lava', shortCode: 'LV', category: 'Fluid', shape: 'lava', color: '#F97316', emissive: '#EA580C', emissiveIntensity: 0.9, stackSize: 1, tool: 'Hand', textureKind: 'lava' },

  // === DOORS, FENCES & TRIM ===
  oak_fence: { id: 'oak_fence', name: 'Oak Fence', shortCode: 'OF', category: 'Decor', shape: 'fence', color: '#B08955', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  spruce_fence: { id: 'spruce_fence', name: 'Spruce Fence', shortCode: 'SF', category: 'Decor', shape: 'fence', color: '#6E4E2E', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  dark_oak_fence: { id: 'dark_oak_fence', name: 'Dark Oak Fence', shortCode: 'DF', category: 'Decor', shape: 'fence', color: '#452C18', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  cherry_fence: { id: 'cherry_fence', name: 'Cherry Fence', shortCode: 'CF', category: 'Decor', shape: 'fence', color: '#D8A2AD', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  birch_fence: { id: 'birch_fence', name: 'Birch Fence', shortCode: 'BF', category: 'Decor', shape: 'fence', color: '#CBB882', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  crimson_fence: { id: 'crimson_fence', name: 'Crimson Fence', shortCode: 'KF', category: 'Decor', shape: 'fence', color: '#6F3648', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  bamboo_fence: { id: 'bamboo_fence', name: 'Bamboo Fence', shortCode: 'MF', category: 'Decor', shape: 'fence', color: '#C4A74E', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  stone_wall: { id: 'stone_wall', name: 'Stone Brick Wall', shortCode: 'SW', category: 'Decor', shape: 'fence', color: '#7A7A7A', stackSize: 64, tool: 'Pickaxe', textureKind: 'bricks' },
  iron_bars: { id: 'iron_bars', name: 'Iron Bars', shortCode: 'IB', category: 'Decor', shape: 'fence', color: '#8F969C', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  wooden_door: { id: 'wooden_door', name: 'Spruce Door', shortCode: 'DR', category: 'Decor', shape: 'door', color: '#6E4E2E', accentColor: '#2B1F14', stackSize: 64, tool: 'Axe', textureKind: 'door' },
  iron_door: { id: 'iron_door', name: 'Iron Door', shortCode: 'ID', category: 'Functional', shape: 'door', color: '#CFD4D9', accentColor: '#64748B', stackSize: 64, tool: 'Pickaxe', textureKind: 'door' },
  trapdoor: { id: 'trapdoor', name: 'Spruce Trapdoor', shortCode: 'TD', category: 'Decor', shape: 'trapdoor', color: '#6E4E2E', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  ladder: { id: 'ladder', name: 'Ladder', shortCode: 'LD', category: 'Decor', shape: 'ladder', color: '#9C7A4C', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  chain: { id: 'chain', name: 'Chain', shortCode: 'CH', category: 'Decor', shape: 'chain', color: '#3B424D', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  scaffolding: { id: 'scaffolding', name: 'Scaffolding', shortCode: 'SC', category: 'Decor', shape: 'scaffolding', color: '#C5A25A', stackSize: 64, tool: 'Hand', textureKind: 'planks' },

  // === LIGHTING ===
  lantern: { id: 'lantern', name: 'Lantern', shortCode: 'LN', category: 'Decor', shape: 'lantern', color: '#FBBF24', emissive: '#F59E0B', emissiveIntensity: 1.4, stackSize: 64, tool: 'Pickaxe', textureKind: 'lantern' },
  soul_lantern: { id: 'soul_lantern', name: 'Soul Lantern', shortCode: 'SN', category: 'Decor', shape: 'lantern', color: '#38BDF8', emissive: '#0EA5E9', emissiveIntensity: 1.35, stackSize: 64, tool: 'Pickaxe', textureKind: 'lantern' },
  torch: { id: 'torch', name: 'Torch', shortCode: 'TR', category: 'Decor', shape: 'torch', color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 1.1, stackSize: 64, tool: 'Hand', textureKind: 'lantern' },
  sea_lantern: { id: 'sea_lantern', name: 'Sea Lantern', shortCode: 'SE', category: 'Decor', shape: 'full', color: '#BCE4DD', emissive: '#7DD3FC', emissiveIntensity: 0.9, stackSize: 64, tool: 'Pickaxe', textureKind: 'sea_lantern' },
  glowstone: { id: 'glowstone', name: 'Shroomlight', shortCode: 'SH', category: 'Decor', shape: 'full', color: '#F29A49', emissive: '#EA580C', emissiveIntensity: 0.85, stackSize: 64, tool: 'Hand', textureKind: 'glowstone' },
  campfire: { id: 'campfire', name: 'Campfire', shortCode: 'CF', category: 'Decor', shape: 'campfire', color: '#F97316', emissive: '#EA580C', emissiveIntensity: 1.2, stackSize: 64, tool: 'Axe', textureKind: 'planks' },

  // === INTERIOR & FUNCTIONAL ===
  bed_red: { id: 'bed_red', name: 'Red Bed', shortCode: 'BD', category: 'Decor', shape: 'bed', color: '#C53030', accentColor: '#E8E4DA', stackSize: 1, tool: 'Axe', textureKind: 'carpet' },
  bed_emerald: { id: 'bed_emerald', name: 'Green Bed', shortCode: 'BG', category: 'Decor', shape: 'bed', color: '#10B981', accentColor: '#E8E4DA', stackSize: 1, tool: 'Axe', textureKind: 'carpet' },
  chest: { id: 'chest', name: 'Chest', shortCode: 'CH', category: 'Functional', shape: 'chest', color: '#A16C2E', accentColor: '#29221A', stackSize: 64, tool: 'Axe', textureKind: 'chest' },
  barrel: { id: 'barrel', name: 'Barrel', shortCode: 'BA', category: 'Functional', shape: 'barrel', color: '#7D5B36', accentColor: '#4B3926', stackSize: 64, tool: 'Axe', textureKind: 'barrel' },
  furnace: { id: 'furnace', name: 'Furnace', shortCode: 'FN', category: 'Functional', shape: 'furnace', color: '#767676', accentColor: '#3B3B3B', stackSize: 64, tool: 'Pickaxe', textureKind: 'furnace' },
  blast_furnace: { id: 'blast_furnace', name: 'Blast Furnace', shortCode: 'BF', category: 'Functional', shape: 'furnace', color: '#58585E', accentColor: '#252529', stackSize: 64, tool: 'Pickaxe', textureKind: 'furnace' },
  crafting_table: { id: 'crafting_table', name: 'Crafting Table', shortCode: 'CT', category: 'Functional', shape: 'crafting', color: '#9D6E3E', accentColor: '#5B3D20', stackSize: 64, tool: 'Axe', textureKind: 'crafting' },
  bookshelf: { id: 'bookshelf', name: 'Bookshelf', shortCode: 'BK', category: 'Functional', shape: 'bookshelf', color: '#A8824E', accentColor: '#991B1B', stackSize: 64, tool: 'Axe', textureKind: 'bookshelf' },
  enchanting_table: { id: 'enchanting_table', name: 'Enchanting Table', shortCode: 'ET', category: 'Functional', shape: 'enchanting', color: '#2E1E40', accentColor: '#10B981', stackSize: 64, tool: 'Pickaxe', textureKind: 'obsidian' },
  anvil: { id: 'anvil', name: 'Anvil', shortCode: 'AV', category: 'Functional', shape: 'anvil', color: '#3F4348', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  cauldron: { id: 'cauldron', name: 'Cauldron', shortCode: 'CD', category: 'Functional', shape: 'cauldron', color: '#45484E', accentColor: '#2E78D4', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  table: { id: 'table', name: 'Oak Table', shortCode: 'TB', category: 'Decor', shape: 'table', color: '#9E7645', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  chair: { id: 'chair', name: 'Wood Chair', shortCode: 'CC', category: 'Decor', shape: 'chair', color: '#7D5732', stackSize: 64, tool: 'Axe', textureKind: 'planks' },
  carpet_emerald: { id: 'carpet_emerald', name: 'Emerald Carpet', shortCode: 'CE', category: 'Decor', shape: 'carpet', color: '#10B981', stackSize: 64, tool: 'Hand', textureKind: 'carpet' },
  carpet_red: { id: 'carpet_red', name: 'Red Carpet', shortCode: 'CR', category: 'Decor', shape: 'carpet', color: '#B91C1C', stackSize: 64, tool: 'Hand', textureKind: 'carpet' },
  carpet_gold: { id: 'carpet_gold', name: 'Gold Carpet', shortCode: 'CG', category: 'Decor', shape: 'carpet', color: '#D97706', stackSize: 64, tool: 'Hand', textureKind: 'carpet' },
  carpet_cream: { id: 'carpet_cream', name: 'White Carpet', shortCode: 'CW', category: 'Decor', shape: 'carpet', color: '#E2E8F0', stackSize: 64, tool: 'Hand', textureKind: 'carpet' },
  carpet_blue: { id: 'carpet_blue', name: 'Blue Carpet', shortCode: 'CB', category: 'Decor', shape: 'carpet', color: '#1D4ED8', stackSize: 64, tool: 'Hand', textureKind: 'carpet' },
  painting: { id: 'painting', name: 'Painting', shortCode: 'PT', category: 'Decor', shape: 'painting', color: '#B45309', accentColor: '#38BDF8', stackSize: 64, tool: 'Hand', textureKind: 'painting' },
  banner_gold: { id: 'banner_gold', name: 'Gold Banner', shortCode: 'BN', category: 'Decor', shape: 'banner', color: '#D97706', stackSize: 16, tool: 'Axe', textureKind: 'carpet' },
  banner_red: { id: 'banner_red', name: 'Crimson Banner', shortCode: 'BR', category: 'Decor', shape: 'banner', color: '#991B1B', stackSize: 16, tool: 'Axe', textureKind: 'carpet' },

  // === REDSTONE & MECHANISMS ===
  redstone_dust: { id: 'redstone_dust', name: 'Redstone Dust', shortCode: 'RD', category: 'Redstone', shape: 'redstone', color: '#DC2626', emissive: '#B91C1C', emissiveIntensity: 0.7, stackSize: 64, tool: 'Hand', textureKind: 'concrete' },
  piston: { id: 'piston', name: 'Sticky Piston', shortCode: 'PI', category: 'Redstone', shape: 'piston', color: '#7D7D7D', accentColor: '#6BA455', stackSize: 64, tool: 'Pickaxe', textureKind: 'cobble' },
  repeater: { id: 'repeater', name: 'Redstone Repeater', shortCode: 'RP', category: 'Redstone', shape: 'repeater', color: '#8A8E8E', accentColor: '#DC2626', stackSize: 64, tool: 'Hand', textureKind: 'stone' },
  hopper: { id: 'hopper', name: 'Hopper', shortCode: 'HP', category: 'Redstone', shape: 'hopper', color: '#4B5056', stackSize: 64, tool: 'Pickaxe', textureKind: 'polished' },
  observer: { id: 'observer', name: 'Observer', shortCode: 'OV', category: 'Redstone', shape: 'full', color: '#5A5C60', accentColor: '#DC2626', stackSize: 64, tool: 'Pickaxe', textureKind: 'furnace' },
  redstone_lamp: { id: 'redstone_lamp', name: 'Redstone Lamp', shortCode: 'RL', category: 'Redstone', shape: 'full', color: '#F5B041', emissive: '#D97706', emissiveIntensity: 0.9, stackSize: 64, tool: 'Hand', textureKind: 'glowstone' },
};

export function getBlockDef(id: string): BlockDef {
  return BLOCK_CATALOG[id] || BLOCK_CATALOG.cobblestone;
}

export function formatStacks(count: number, stackSize: 64 | 16 | 1 = 64): string {
  if (stackSize === 1) return `${count} items`;
  const stacks = Math.floor(count / stackSize);
  const rem = count % stackSize;
  if (stacks === 0) return `${rem} blocks`;
  if (rem === 0) return `${stacks} ${stacks === 1 ? 'Stack' : 'Stacks'}`;
  return `${stacks} ${stacks === 1 ? 'Stack' : 'Stacks'} + ${rem}`;
}

export function formatStacksCompact(count: number, stackSize: 64 | 16 | 1 = 64): string {
  if (stackSize === 1) return `${count}×`;
  const stacks = Math.floor(count / stackSize);
  const rem = count % stackSize;
  if (stacks === 0) return `${rem}`;
  if (rem === 0) return `${stacks}s`;
  return `${stacks}s + ${rem}`;
}

export function getOrientationTip(block: VoxelBlock): string {
  const def = getBlockDef(block.blockId);
  const facingLabel: Record<string, string> = {
    north: 'North (-Z)',
    south: 'South (+Z)',
    east: 'East (+X)',
    west: 'West (-X)',
  };

  if (block.tip) return block.tip;

  switch (def.shape) {
    case 'stair': {
      const half = block.half === 'top' ? 'Upside-Down' : 'Upright';
      const dir = facingLabel[block.facing || 'south'];
      return `Place ${half} facing ${dir}`;
    }
    case 'slab':
      return block.half === 'top' ? 'Top-half slab (click upper block face)' : 'Bottom-half slab';
    case 'log': {
      const axis = block.axis || 'y';
      if (axis === 'x') return 'Aligned East–West (click side face)';
      if (axis === 'z') return 'Aligned North–South (click side face)';
      return 'Standing Vertical pillar';
    }
    case 'door':
      return `Place on lower block facing ${facingLabel[block.facing || 'south']}`;
    case 'bed':
      return `Head facing ${facingLabel[block.facing || 'north']} (requires 2 floor tiles)`;
    case 'chest':
    case 'furnace':
      return `Front facing ${facingLabel[block.facing || 'south']}`;
    case 'lantern':
      return block.half === 'top' ? 'Hang from ceiling / chain above' : 'Place upright on solid block';
    case 'trapdoor':
      return `Place flush on ${block.half === 'top' ? 'upper' : 'lower'} hinge edge`;
    case 'piston':
      return `Piston head facing ${facingLabel[block.facing || 'north']}`;
    case 'repeater':
      return `Signal arrows pointing ${facingLabel[block.facing || 'north']} (1–4 tick delay)`;
    case 'hopper':
      return `Funnel output into storage below / ${facingLabel[block.facing || 'south']}`;
    case 'fence':
      return 'Auto-connects to adjacent fences & solid walls';
    case 'pane':
      return 'Center inside window frame (connects to side blocks)';
    case 'carpet':
      return 'Lay flat on top of floor block';
    case 'campfire':
      return 'Extinguish with shovel for decorative smoke-free beam';
    case 'painting':
      return `Hang flat on wall facing ${facingLabel[block.facing || 'south']}`;
    default:
      return 'Place flush on grid coordinate';
  }
}
